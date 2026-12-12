-- v2263 (Tyler 12/12): "for cross bets we should open this up to all."
-- NOT APPLIED. For the lead to review and apply to project ojclesuwxhtzvrymqrwg. Rollback: 01_crossbets_open_to_all_ROLLBACK.sql
--
-- What is live today (read from pg_proc / pg_policies on 2026-12-12, read-only):
--   * tournaments UPDATE policy = tourney_is_commissioner(id) (commissioner or settings.admins) or app admin.
--     A player cannot write tournaments.settings himself; his only write path is the two SECURITY DEFINER functions.
--   * bg_t2_crossbets_add    : a non-manager's bet is skipped with reason 'not_in_bet' unless he is one of its players.
--   * bg_t2_crossbets_remove : a non-manager may only remove a bet he SET (byUid), and only until his round is finished.
--   * there is no way to change a bet.
-- After this migration (Tyler's answers 12/12):
--   * ADD    : any signed-in player on the event's roster may add a bet between ANY players of the event.
--   * REMOVE : the players in that bet (matched by roster name -> user) or a manager. Whoever set it but is not in it
--              may NOT (ask a player in it, or the organizer). The "until my round is finished" rule stays for players.
--   * CHANGE : new bg_t2_crossbets_change -- same people as REMOVE; the bet keeps its id, players, `by` and savedAt;
--              only the game and its terms move. changedAt / changedBy record it.
-- Nothing else moves: storage is still tournaments.settings.crossBets[day][id], every write locks the row
-- (select ... for update) and touches only that one key, so two phones saving at once both land.

-- 1. ADD: drop the "only a bet he is in" test (exact-text, exactly-once, in place -- the v2068 / v2098 / v2099b style)
do $mig$
declare v_def text; v_old text; v_n int;
begin
  select pg_get_functiondef(p.oid) into v_def from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'bg_t2_crossbets_add';
  if v_def is null then raise exception 'bg_t2_crossbets_add not found'; end if;
  v_old := 'if not v_mgr and not (v_keys && v_mine) then v_skip := v_skip || jsonb_build_object(''i'', v_i, ''reason'', ''not_in_bet''); continue; end if;';
  v_n := (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old);
  if v_n <> 1 then raise exception 'expected exactly one not_in_bet test, found %', v_n; end if;
  v_def := replace(v_def, v_old, '-- v2263: any player on the roster may set a bet between any players (was: only a bet he is in)');
  execute v_def;
end
$mig$;

-- 2. REMOVE: the players in the bet (or a manager)
create or replace function public.bg_t2_crossbets_remove(p_tid uuid, p_day int, p_id text)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_mgr boolean; v_settings jsonb; v_bet jsonb; v_code text; v_fin text; v_in boolean;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'reason', 'not_signed_in'); end if;
  if p_tid is null or p_day is null or p_id is null or length(p_id) > 40 then return jsonb_build_object('ok', false, 'reason', 'bad_input'); end if;
  v_mgr := public.tourney_is_commissioner(p_tid) or public.bg_is_app_admin();
  if not (v_mgr or public.tourney_is_member(p_tid)) then return jsonb_build_object('ok', false, 'reason', 'not_allowed'); end if;
  select coalesce(t.settings, '{}'::jsonb) into v_settings from public.tournaments t where t.id = p_tid for update;
  if v_settings is null then return jsonb_build_object('ok', false, 'reason', 'no_event'); end if;
  v_bet := v_settings->'crossBets'->(p_day::text)->p_id;
  if v_bet is null or jsonb_typeof(v_bet) <> 'object' then return jsonb_build_object('ok', false, 'reason', 'no_bet'); end if;
  if coalesce((v_bet->>'off')::boolean, false) then return jsonb_build_object('ok', true, 'already', true); end if;
  if not v_mgr then
    -- v2263: a player IN the bet (one of my roster names is one of its names)
    select exists (
      select 1 from public.tournament_players tp
       where tp.tournament_id = p_tid and tp.user_id = v_uid
         and public._bg_xb_name_key(tp.display_name) in (
           select public._bg_xb_name_key(x) from jsonb_array_elements_text(case when jsonb_typeof(v_bet->'names') = 'array' then v_bet->'names' else '[]'::jsonb end) x)
    ) into v_in;
    if not coalesce(v_in, false) then return jsonb_build_object('ok', false, 'reason', 'not_yours'); end if;
    -- my group's round that day must not be finished
    select g.game_code into v_code
      from public.tournament_days d join public.tournament_groups g on g.day_id = d.id
      join public.tournament_group_members m on m.group_id = g.id
      join public.tournament_players tp on tp.id = m.tournament_player_id
     where d.tournament_id = p_tid and d.day_number = p_day and tp.user_id = v_uid limit 1;
    if v_code is not null then
      select gm.data->>'finishedAt' into v_fin from public.games gm where gm.code = v_code;
      if coalesce(v_fin, '') not in ('', 'null') then return jsonb_build_object('ok', false, 'reason', 'round_finished'); end if;
    end if;
  end if;
  v_settings := jsonb_set(v_settings, array['crossBets', p_day::text, p_id],
                          v_bet || jsonb_build_object('off', true, 'offAt', (extract(epoch from now()) * 1000)::bigint, 'offBy', v_uid), true);
  update public.tournaments t set settings = v_settings where t.id = p_tid;
  return jsonb_build_object('ok', true);
end $$;

-- 3. CHANGE: same people; the bet keeps its id, players, by / byUid and savedAt
create or replace function public.bg_t2_crossbets_change(p_tid uuid, p_day int, p_id text, p_bet jsonb)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_mgr boolean; v_settings jsonb; v_bag jsonb; v_bet jsonb; v_new jsonb; v_code text; v_fin text; v_in boolean;
  v_kind text; v_n int; v_val numeric; v_fmt text; v_seg text; v_keys text[]; v_by text; v_dup text;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'reason', 'not_signed_in'); end if;
  if p_tid is null or p_day is null or p_day < 1 or p_day > 14 or p_id is null or length(p_id) > 40
     or p_bet is null or jsonb_typeof(p_bet) <> 'object' then
    return jsonb_build_object('ok', false, 'reason', 'bad_input');
  end if;
  v_mgr := public.tourney_is_commissioner(p_tid) or public.bg_is_app_admin();
  if not (v_mgr or public.tourney_is_member(p_tid)) then return jsonb_build_object('ok', false, 'reason', 'not_allowed'); end if;
  select coalesce(t.settings, '{}'::jsonb) into v_settings from public.tournaments t where t.id = p_tid for update;
  if v_settings is null then return jsonb_build_object('ok', false, 'reason', 'no_event'); end if;
  v_bag := coalesce(v_settings->'crossBets'->(p_day::text), '{}'::jsonb);
  if jsonb_typeof(v_bag) <> 'object' then v_bag := '{}'::jsonb; end if;
  v_bet := v_bag->p_id;
  if v_bet is null or jsonb_typeof(v_bet) <> 'object' or coalesce((v_bet->>'off')::boolean, false) or jsonb_typeof(v_bet->'names') <> 'array' then
    return jsonb_build_object('ok', false, 'reason', 'no_bet');
  end if;
  select array_agg(distinct public._bg_xb_name_key(x) order by public._bg_xb_name_key(x)) into v_keys from jsonb_array_elements_text(v_bet->'names') x;
  v_n := coalesce(array_length(v_keys, 1), 0);
  if not v_mgr then
    select exists (select 1 from public.tournament_players tp
                    where tp.tournament_id = p_tid and tp.user_id = v_uid and public._bg_xb_name_key(tp.display_name) = any(v_keys)) into v_in;
    if not coalesce(v_in, false) then return jsonb_build_object('ok', false, 'reason', 'not_in_bet'); end if;
    select g.game_code into v_code
      from public.tournament_days d join public.tournament_groups g on g.day_id = d.id
      join public.tournament_group_members m on m.group_id = g.id
      join public.tournament_players tp on tp.id = m.tournament_player_id
     where d.tournament_id = p_tid and d.day_number = p_day and tp.user_id = v_uid limit 1;
    if v_code is not null then
      select gm.data->>'finishedAt' into v_fin from public.games gm where gm.code = v_code;
      if coalesce(v_fin, '') not in ('', 'null') then return jsonb_build_object('ok', false, 'reason', 'round_finished'); end if;
    end if;
  end if;
  -- the same rules bg_t2_crossbets_add applies to a new bet
  v_kind := p_bet->>'kind';
  if v_kind is null or v_kind not in ('match', 'nassau', 'stroke', 'quota') then return jsonb_build_object('ok', false, 'reason', 'bad_kind'); end if;
  if v_n < 2 or (v_kind = 'match' and v_n <> 2) or v_n > (case when v_kind = 'nassau' then 5 when v_kind = 'match' then 2 else 8 end) then
    return jsonb_build_object('ok', false, 'reason', 'bad_names');
  end if;
  v_val := case when jsonb_typeof(p_bet->'value') = 'number' then (p_bet->>'value')::numeric else null end;
  if v_val is null or v_val < 0 or v_val > 100000 then return jsonb_build_object('ok', false, 'reason', 'bad_value'); end if;
  v_fmt := case when v_kind = 'match' then 'match' when v_kind = 'nassau' and v_n = 2 and p_bet->>'format' = 'match' then 'match' else 'stroke' end;
  v_seg := case when v_kind = 'nassau' then (case when p_bet->>'segments' = 'fb' then 'fb' else 'fbo' end) else 'o' end;
  -- another live bet of that game between the same people that day -> refused
  select k into v_dup from jsonb_each(v_bag) e(k, v)
   where k <> p_id and coalesce((v->>'off')::boolean, false) = false and v->>'kind' = v_kind
     and (select array_agg(distinct public._bg_xb_name_key(x) order by public._bg_xb_name_key(x)) from jsonb_array_elements_text(case when jsonb_typeof(v->'names') = 'array' then v->'names' else '[]'::jsonb end) x) = v_keys
   limit 1;
  if v_dup is not null then return jsonb_build_object('ok', false, 'reason', 'already_set', 'id', v_dup); end if;
  select coalesce(tp.display_name, '') into v_by from public.tournament_players tp
   where tp.tournament_id = p_tid and tp.user_id = v_uid order by tp.created_at limit 1;
  if v_by is null or v_by = '' then
    select coalesce(pr.my_player, pr.display_name, '') into v_by from public.profiles pr where pr.id = v_uid;
  end if;
  v_new := (v_bet - 'carry') || jsonb_build_object(
      'kind', v_kind, 'value', v_val,
      'net', case when v_kind = 'quota' then true else coalesce((p_bet->>'net')::boolean, true) end,
      'per', case when v_kind in ('stroke', 'quota') and v_n = 2 then coalesce((p_bet->>'per')::boolean, false) else false end,
      'format', v_fmt, 'segments', v_seg,
      'changedAt', (extract(epoch from now()) * 1000)::bigint, 'changedBy', left(coalesce(v_by, ''), 80), 'changedByUid', v_uid)
    || (case when v_kind = 'nassau' then jsonb_build_object('carry', coalesce((p_bet->>'carry')::boolean, false)) else '{}'::jsonb end);
  v_settings := jsonb_set(v_settings, array['crossBets', p_day::text, p_id], v_new, true);
  update public.tournaments t set settings = v_settings where t.id = p_tid;
  return jsonb_build_object('ok', true, 'bet', v_new);
end $$;

revoke all on function public.bg_t2_crossbets_change(uuid, int, text, jsonb) from public;
revoke all on function public.bg_t2_crossbets_change(uuid, int, text, jsonb) from anon;
grant execute on function public.bg_t2_crossbets_change(uuid, int, text, jsonb) to authenticated, service_role;
