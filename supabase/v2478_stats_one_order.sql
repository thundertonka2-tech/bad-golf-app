-- v2478 (12/30/2026): saving stats takes its locks in one order, so two phones can't block each other, and a round saved while a tourney settles is not dropped. APPLIED LIVE 12/30/2026.
-- Two phones finishing the same round no longer wait on each other (deadlock), and a round saved
-- while a tourney settles can no longer drop out of a player's history. Same results, only the order and a row lock change.
CREATE OR REPLACE FUNCTION public.bg_publish_round_stats(p_code text, p_records jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me       uuid := auth.uid();
  v_game     record;
  v_item     jsonb;
  v_uid      uuid;
  v_rec      jsonb;
  v_name     text;
  v_new_at   bigint;
  v_written  int := 0;
  v_skipped  int := 0;
begin
  if v_me is null then
    raise exception 'bg_publish_round_stats: not signed in' using errcode = '42501';
  end if;
  if p_code is null or p_records is null or jsonb_typeof(p_records) <> 'array' then
    raise exception 'bg_publish_round_stats: p_code and a p_records array are required' using errcode = '22023';
  end if;

  select code, owner_uid, participants, data into v_game
  from public.games where code = p_code and type = 'game';
  if not found then
    raise exception 'bg_publish_round_stats: no such round' using errcode = '22023';
  end if;
  -- only a finished round, and only from someone on it (or an admin)
  if nullif(v_game.data->>'finishedAt', '') is null then
    return jsonb_build_object('ok', false, 'why', 'live');
  end if;
  if not (v_game.owner_uid = v_me or v_me = any(coalesce(v_game.participants, '{}'::uuid[]))
          or exists (select 1 from jsonb_array_elements(coalesce(v_game.data->'players', '[]'::jsonb)) pl where pl->>'uid' = v_me::text)
          or public.bg_is_app_admin()) then
    raise exception 'bg_publish_round_stats: not on this round' using errcode = '42501';
  end if;

  for v_item in select x.value from jsonb_array_elements(p_records) x order by x.value->>'uid' loop   -- v2477: one fixed order everywhere
    begin
      v_uid := nullif(v_item->>'uid', '')::uuid;
      v_rec := v_item->'record';
    exception when others then
      v_skipped := v_skipped + 1; continue;
    end;
    if v_uid is null or v_rec is null or jsonb_typeof(v_rec) <> 'object' then v_skipped := v_skipped + 1; continue; end if;
    if v_uid = v_me then v_skipped := v_skipped + 1; continue; end if;          -- my own row is mine to sync
    if coalesce(v_rec->>'gameCode', '') <> p_code then v_skipped := v_skipped + 1; continue; end if;
    -- the target must really be a player on this round
    if not exists (select 1 from jsonb_array_elements(coalesce(v_game.data->'players', '[]'::jsonb)) pl where pl->>'uid' = v_uid::text) then
      v_skipped := v_skipped + 1; continue;
    end if;
    if not exists (select 1 from auth.users u where u.id = v_uid) then v_skipped := v_skipped + 1; continue; end if;

    v_name := null;
    select nullif(btrim(coalesce(pl->>'name', '')), '') into v_name
      from jsonb_array_elements(coalesce(v_game.data->'players', '[]'::jsonb)) pl where pl->>'uid' = v_uid::text limit 1;
    v_new_at := coalesce(nullif(v_rec->>'moneyAt', '')::bigint, nullif(v_game.data->>'finishedAt', '')::bigint, 0);

    insert into public.player_stats (user_id, player_name, stats, visibility, updated_at)
    values (v_uid, v_name, jsonb_build_array(v_rec), 'friends', now())
    on conflict (user_id) do update
      set stats = case
        when jsonb_typeof(player_stats.stats) <> 'array' then jsonb_build_array(v_rec)
        when not exists (select 1 from jsonb_array_elements(player_stats.stats) e where e->>'gameCode' = p_code)
          then player_stats.stats || jsonb_build_array(v_rec)
        else (
          -- same round already there: replace only if that entry is not a settled figure,
          -- or this is a NEWER settlement (reopen-and-finish). A hand correction always wins.
          select coalesce(jsonb_agg(case
                   when e->>'gameCode' = p_code
                        and coalesce(e->>'moneySource', '') <> 'manual'
                        and (coalesce(e->>'moneyFinal', 'false') <> 'true'
                             or v_new_at > coalesce(nullif(e->>'moneyAt', '')::bigint, 0))
                     then v_rec else e end), '[]'::jsonb)
          from jsonb_array_elements(player_stats.stats) e)
        end,
        player_name = coalesce(player_stats.player_name, v_name),
        updated_at = now();
    v_written := v_written + 1;
  end loop;

  return jsonb_build_object('ok', true, 'code', p_code, 'written', v_written, 'skipped', v_skipped);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.bg_settled_round_to_stats(p_code text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_game   record;
  v_d      jsonb;
  v_pl     jsonb;
  v_uid    uuid;
  v_pid    text;
  v_money  numeric;
  v_at     bigint;
  v_scores jsonb;
  v_holes  int;
  v_exp    int;
  v_gross  int;
  v_tee    jsonb;
  v_rec    jsonb;
  v_name   text;
  v_tomb   jsonb;
  v_n      int := 0;
begin
  select code, data, owner_uid, participants into v_game from public.games where code = p_code and type = 'game';
  if not found then return 0; end if;
  v_d := v_game.data;
  if nullif(v_d->>'finishedAt','') is null then return 0; end if;
  if jsonb_typeof(v_d->'settledMoney'->'net') <> 'object' then return 0; end if;
  if nullif(v_d->'t2'->>'tournamentId','') is not null then
    -- v2044: tournament round -> refresh the players' EXISTING records from the final event map
    return coalesce(jsonb_array_length(public.bg_t2_settled_round_to_stats(p_code, false)), 0);
  end if;
  if coalesce(v_d->>'sim','false') = 'true' then return 0; end if;
  select data into v_tomb from public.games where code = 'shared:roster-tombstones';
  if v_tomb is not null and jsonb_typeof(v_tomb->'rounds') = 'array' and (v_tomb->'rounds') ? p_code then return 0; end if;

  v_at := coalesce(nullif(v_d->'settledMoney'->>'at','')::bigint, nullif(v_d->>'finishedAt','')::bigint, 0);
  v_exp := case when coalesce(v_d->>'nineMode','') in ('front9','back9')
                     or (jsonb_typeof(v_d->'pars') = 'array' and jsonb_array_length(v_d->'pars') < 18) then 9 else 18 end;   -- v2002c (live test)

  for v_pl in select x.value from jsonb_array_elements(coalesce(v_d->'players','[]'::jsonb)) x order by x.value->>'uid' loop   -- v2477: one fixed order everywhere
    begin v_uid := nullif(v_pl->>'uid','')::uuid; exception when others then v_uid := null; end;
    if v_uid is null then continue; end if;
    v_pid := v_pl->>'id';
    if v_pid is null or not (v_d->'settledMoney'->'net' ? v_pid) then continue; end if;
    if not exists (select 1 from auth.users u where u.id = v_uid) then continue; end if;
    if exists (select 1 from public.games t where t.code = 'mytomb:' || v_uid::text and jsonb_typeof(t.data) = 'array' and t.data ? p_code) then continue; end if;

    -- v2357: a new record is written only for someone known to the people on the round
    if v_uid is distinct from v_game.owner_uid
       and not exists (select 1 from public.player_stats ps where ps.user_id = v_uid and ps.stats @> jsonb_build_array(jsonb_build_object('gameCode', p_code)))
       and not public._bg_known_on_round(v_uid, p_code, v_game.owner_uid, v_game.participants, v_d) then continue; end if;

    v_money := (v_d->'settledMoney'->'net'->>v_pid)::numeric;
    v_scores := coalesce(v_d->'scores'->v_pid, '[]'::jsonb);
    select count(*) into v_holes from jsonb_array_elements(v_scores) s where jsonb_typeof(s) = 'number';
    v_gross := null;
    if v_holes >= v_exp then
      select sum((s)::text::numeric)::int into v_gross from jsonb_array_elements(v_scores) s where jsonb_typeof(s) = 'number';
    end if;
    v_tee := null;
    select t into v_tee from jsonb_array_elements(coalesce(v_d->'tees','[]'::jsonb)) t where t->>'label' = v_pl->>'teeLabel' limit 1;
    v_name := nullif(btrim(coalesce(v_pl->>'name','')),'');

    v_rec := jsonb_build_object(
      'gameCode', p_code,
      'date', coalesce(nullif(v_d->>'createdAt','')::bigint, v_at),
      'course', v_d->>'course',
      'courseId', v_d->>'courseId',
      'teeLabel', v_pl->>'teeLabel',
      'rating', case when v_tee is null then null else (v_tee->'rating') end,
      'slope', case when v_tee is null then null else (v_tee->'slope') end,
      'pars', v_d->'pars',
      'holeScores', v_scores,
      'holesScored', v_holes,
      'complete', (v_holes >= v_exp),
      'gross', v_gross,
      'differential', null,
      'money', v_money,
      'moneyAt', v_at,
      'moneyFinal', true,
      'moneySource', 'settled',
      't2Id', null,
      'lgSid', null,
      'serverPublished', true
    );
    -- v2437: played without course handicaps -> never counts toward a handicap
    if coalesce(v_d->'hcpRules'->>'noCourse','false') = 'true' and coalesce(v_d->'hcpRules'->>'noHandicaps','false') <> 'true' then
      v_rec := v_rec || jsonb_build_object('hcpOff', true, 'hcpOffWhy', 'nocourse', 'hcpSetAt', v_at);
    end if;

    insert into public.player_stats (user_id, player_name, stats, visibility, updated_at)
    values (v_uid, v_name, jsonb_build_array(v_rec), 'friends', now())
    on conflict (user_id) do update
      set stats = case
        when jsonb_typeof(player_stats.stats) <> 'array' then jsonb_build_array(v_rec)
        when not exists (select 1 from jsonb_array_elements(player_stats.stats) e where e->>'gameCode' = p_code)
          then player_stats.stats || jsonb_build_array(v_rec)
        else (
          select coalesce(jsonb_agg(case
                   when e->>'gameCode' = p_code
                        and coalesce(e->>'moneySource','') <> 'manual'
                        and (coalesce(e->>'moneyFinal','false') <> 'true' or v_at > coalesce(nullif(e->>'moneyAt','')::bigint, 0))
                     then e || jsonb_build_object('money', v_money, 'moneyAt', v_at, 'moneyFinal', true, 'moneySource', 'settled')
                   else e end), '[]'::jsonb)
          from jsonb_array_elements(player_stats.stats) e)
        end,
        player_name = coalesce(player_stats.player_name, v_name),
        updated_at = now();
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.bg_t2_settled_round_to_stats(p_code text, p_dry boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_d      jsonb;
  v_sm     jsonb;
  v_pl     jsonb;
  v_uid    uuid;
  v_pid    text;
  v_money  numeric;
  v_fin    bigint;
  v_corr   boolean;
  v_corrat bigint;
  v_newsrc text;
  v_tomb   jsonb;
  v_stats  jsonb;
  v_new    jsonb;
  v_e      jsonb;
  v_src    text;
  v_patch  jsonb;
  v_out    jsonb := '[]'::jsonb;
  v_hit    boolean;
  v_take   boolean;
begin
  select data into v_d from public.games where code = p_code and type = 'game';
  if v_d is null then return v_out; end if;
  if nullif(v_d->'t2'->>'tournamentId','') is null then return v_out; end if;
  v_fin := nullif(v_d->>'finishedAt','')::bigint;
  if v_fin is null then return v_out; end if;
  v_sm := v_d->'settledMoney';
  if v_sm is null or jsonb_typeof(v_sm->'net') <> 'object' then return v_out; end if;
  v_corr := coalesce(v_sm->>'corrected','false') = 'true';
  if not (v_corr or coalesce(v_sm->>'final','false') = 'true') then return v_out; end if;   -- only a map published with every group in
  if coalesce(v_d->>'sim','false') = 'true' then return v_out; end if;
  select data into v_tomb from public.games where code = 'shared:roster-tombstones';
  if v_tomb is not null and jsonb_typeof(v_tomb->'rounds') = 'array' and (v_tomb->'rounds') ? p_code then return v_out; end if;
  v_corrat := case when v_corr then coalesce(nullif(v_sm->>'correctedAt','')::bigint, 0) else 0 end;
  v_newsrc := case when v_corr then 'manual' else 'settled' end;

  for v_pl in select x.value from jsonb_array_elements(coalesce(v_d->'players','[]'::jsonb)) x order by x.value->>'uid' loop   -- v2477: one fixed order everywhere
    begin v_uid := nullif(v_pl->>'uid','')::uuid; exception when others then v_uid := null; end;
    if v_uid is null then continue; end if;
    v_pid := v_pl->>'id';
    if v_pid is null or not (v_sm->'net' ? v_pid) then continue; end if;
    begin v_money := (v_sm->'net'->>v_pid)::numeric; exception when others then continue; end;
    if exists (select 1 from public.games t where t.code = 'mytomb:' || v_uid::text and jsonb_typeof(t.data) = 'array' and t.data ? p_code) then continue; end if;

    select stats into v_stats from public.player_stats where user_id = v_uid for update;   -- v2477: hold the row while it is rewritten
    if v_stats is null or jsonb_typeof(v_stats) <> 'array' then continue; end if;

    v_patch := jsonb_build_object('money', v_money, 'moneyAt', v_fin, 'moneyFinal', true,
                                  'moneySource', v_newsrc, 'serverPublished', true);
    if v_corr and v_corrat > 0 then v_patch := v_patch || jsonb_build_object('moneyCorrAt', v_corrat); end if;

    v_hit := false;
    v_new := '[]'::jsonb;
    for v_e in select e from jsonb_array_elements(v_stats) with ordinality as x(e, ord) order by ord loop
      v_take := false;
      if v_e->>'gameCode' = p_code then
        v_src := coalesce(v_e->>'moneySource','');
        if v_corr then
          v_take := not (v_src = 'manual' and v_corrat <= coalesce(nullif(v_e->>'moneyCorrAt','')::bigint, 0));
        else
          v_take := v_src <> 'manual'
                    and not (v_src = 'settled' and v_fin <= coalesce(nullif(v_e->>'moneyAt','')::bigint, 0));
        end if;
        -- already this figure from this source: nothing to do
        if v_take and v_src = v_newsrc
           and jsonb_typeof(v_e->'money') = 'number' and (v_e->>'money')::numeric = v_money then
          v_take := false;
        end if;
      end if;
      if v_take then
        v_hit := true;
        v_out := v_out || jsonb_build_array(jsonb_build_object(
          'code', p_code, 'player', v_pl->>'name',
          'old_money', v_e->'money', 'old_source', v_e->'moneySource',
          'new_money', v_money, 'new_source', v_newsrc));
        v_new := v_new || jsonb_build_array(v_e || v_patch);
      else
        v_new := v_new || jsonb_build_array(v_e);
      end if;
    end loop;

    if v_hit and not p_dry then
      update public.player_stats set stats = v_new, updated_at = now() where user_id = v_uid;
    end if;
  end loop;
  return v_out;
end;
$function$
;
