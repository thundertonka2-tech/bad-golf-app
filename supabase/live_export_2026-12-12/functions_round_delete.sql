-- Bad Golf — live definitions of everything on the "delete a round" path.
-- Exported read-only 2026-12-12 with pg_get_functiondef() from project ojclesuwxhtzvrymqrwg.
-- (Windows line endings in two of the live bodies were normalised to plain newlines here; nothing else changed.)
-- REFERENCE ONLY — do not run. This is what is live TODAY, before migrations/01_delete_round_guard.sql.
--
-- IMPORTANT: the repo copy (supabase/bg_delete_everywhere_rpcs_v1677.sql) is OUT OF DATE for
-- bg_round_delete_everywhere. The repo says "owner_uid is null OR owner OR admin"; the live function
-- below is already tighter (a no-owner round needs the caller to be in the round's participants).
-- Execute rights (live): bg_round_delete_everywhere -> authenticated, service_role (not anon, not public)
--                        bg__purge_round_codes      -> service_role only (reached only through the two delete functions)

CREATE OR REPLACE FUNCTION public.bg_round_delete_everywhere(p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare g record; n integer;
begin
  if p_code is null or p_code = '' or position(':' in p_code) > 0 then raise exception 'bad code'; end if;
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  select owner_uid, participants into g from public.games where code = p_code;
  if found and not (
       g.owner_uid = auth.uid()
    or public.is_admin()
    or (g.owner_uid is null and g.participants is not null and auth.uid() = any(g.participants))
  ) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  n := public.bg__purge_round_codes(array[p_code]);
  return jsonb_build_object('ok', true, 'deleted_rows', n);
end $function$
;

CREATE OR REPLACE FUNCTION public.bg__purge_round_codes(codes text[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  n_games integer := 0;
  r record;
  arr jsonb;
  newarr jsonb;
  codeset jsonb := to_jsonb(codes);
  tids text[];
begin
  if codes is null or array_length(codes, 1) is null then return 0; end if;

  -- 0. (v1968) which tournaments these rounds belonged to, read BEFORE the rows go
  select coalesce(array_agg(distinct t), '{}'::text[]) into tids
    from (select bg__jsonb_norm(data)->'t2'->>'tournamentId' t from public.games where code = any(codes)) s
   where t is not null and t <> '';

  delete from public.games where code = any(codes);
  get diagnostics n_games = row_count;

  select bg__jsonb_norm(data) into arr from public.games where code = 'shared:roster-tombstones';
  if arr is null or jsonb_typeof(arr) <> 'object' then arr := '{}'::jsonb; end if;
  select coalesce(jsonb_agg(distinct x), '[]'::jsonb) into newarr
    from (select jsonb_array_elements_text(coalesce(arr->'rounds','[]'::jsonb)) x
          union select unnest(codes)) u;
  arr := jsonb_set(arr, '{rounds}', newarr, true);
  if exists (select 1 from public.games where code = 'shared:roster-tombstones') then
    update public.games set data = arr, updated_at = now() where code = 'shared:roster-tombstones';
  else
    insert into public.games(code, type, data, updated_at) values ('shared:roster-tombstones', 'shared', arr, now());
  end if;

  for r in select code, bg__jsonb_norm(data) d from public.games
            where code = 'shared:recent-games' or code like 'recent:%' loop
    if r.d is null or jsonb_typeof(r.d) <> 'array' then continue; end if;
    select coalesce(jsonb_agg(e), '[]'::jsonb) into newarr
      from jsonb_array_elements(r.d) e
      where not (codeset ? coalesce(e->>'code', ''));
    if jsonb_array_length(newarr) <> jsonb_array_length(r.d) then
      update public.games set data = newarr, updated_at = now() where code = r.code;
    end if;
  end loop;

  for r in select code, bg__jsonb_norm(data) d from public.games where code like 'roster:%' loop
    if r.d is null or jsonb_typeof(r.d) <> 'array' then continue; end if;
    if not exists (select 1 from unnest(codes) c where r.d::text like '%"' || c || '"%') then continue; end if;
    select coalesce(jsonb_agg(
             case when jsonb_typeof(p->'scoreHistory') = 'array'
                  then jsonb_set(p, '{scoreHistory}',
                         (select coalesce(jsonb_agg(h), '[]'::jsonb) from jsonb_array_elements(p->'scoreHistory') h
                           where not (codeset ? coalesce(h->>'gameCode', ''))))
                  else p end), '[]'::jsonb)
      into newarr from jsonb_array_elements(r.d) p;
    update public.games set data = newarr, updated_at = now() where code = r.code;
  end loop;

  for r in select user_id, stats from public.player_stats
            where jsonb_typeof(stats) = 'array' and exists (select 1 from unnest(codes) c where stats::text like '%"' || c || '"%') loop
    select coalesce(jsonb_agg(h), '[]'::jsonb) into newarr from jsonb_array_elements(r.stats) h
      where not (codeset ? coalesce(h->>'gameCode', ''));
    update public.player_stats set stats = newarr, updated_at = now() where user_id = r.user_id;
  end loop;

  for r in select code, bg__jsonb_norm(data) d from public.games
            where code like 'badges:%' and exists (select 1 from unnest(codes) c where data::text like '%"' || c || '"%') loop
    newarr := public.bg__purge_badge_state(r.d, codeset);
    if jsonb_typeof(newarr->'scanned') = 'array' then
      newarr := jsonb_set(newarr, '{scanned}', (select coalesce(jsonb_agg(c), '[]'::jsonb) from jsonb_array_elements(newarr->'scanned') c where not (codeset ? coalesce(c #>> '{}', ''))), true);
    end if;
    newarr := jsonb_set(newarr, '{rebuildHist}', 'true'::jsonb, true);
    update public.games set data = newarr, updated_at = now() where code = r.code;
  end loop;

  if array_length(tids, 1) is not null then
    for r in select code, bg__jsonb_norm(data) d from public.games
              where code = any(select 't2chat-' || t from unnest(tids) t) loop
      if r.d is null or jsonb_typeof(r.d) <> 'array' then continue; end if;
      select coalesce(jsonb_agg(e), '[]'::jsonb) into newarr
        from jsonb_array_elements(r.d) e
        where not (codeset ? coalesce(e->>'code', ''))
          and not exists (select 1 from unnest(codes) c where coalesce(e->>'id','') like 'bird:' || c || '|%' or coalesce(e->>'id','') like 'lp:' || c || '|%' or coalesce(e->>'id','') like 'ld:' || c || '|%' or coalesce(e->>'id','') like 'fin:' || c || '|%');
      if jsonb_array_length(newarr) <> jsonb_array_length(r.d) then
        update public.games set data = newarr, updated_at = now() where code = r.code;
      end if;
    end loop;
  end if;

  delete from public.reactions where split_part(target_key, '|', 1) = any(codes);

  update public.game_invites set status = 'expired' where game_code = any(codes) and status in ('pending','seen');
  return n_games;
end $function$
;

-- The three admin tests. is_admin() = profile role 'admin'. bg_is_admin() also accepts 'commissioner'.
CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$function$
;

CREATE OR REPLACE FUNCTION public.bg_is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.profiles p
                 where p.id = auth.uid() and p.role in ('admin','commissioner'));
$function$
;

CREATE OR REPLACE FUNCTION public.bg_is_app_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  -- Alias of is_admin(). Kept as a separate name only because 8 policies reference it.
  select public.is_admin();
$function$
;

-- BEFORE DELETE OR UPDATE on games (trigger bg_aa_round_lock): a hand-locked round cannot be changed or deleted by a client.
CREATE OR REPLACE FUNCTION public.bg_locked_codes()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select coalesce(array_agg(code), '{}') from public.bg_round_locks $function$
;

CREATE OR REPLACE FUNCTION public.bg_round_lock_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_codes text[];
  v_txt   text;
  v_hit   boolean := false;
  c       text;
begin
  if auth.uid() is null or public.is_admin() then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  v_codes := public.bg_locked_codes();
  if coalesce(array_length(v_codes, 1), 0) = 0 then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'DELETE' then
    if old.code = any(v_codes) then return null; end if;
    return old;
  end if;
  if new.code = any(v_codes) then
    new.data := old.data;
    new.updated_at := old.updated_at;
    return new;
  end if;
  if (new.code like 'roster:%' or new.code like 'recent:%') and jsonb_typeof(new.data) = 'array' then
    v_txt := new.data::text;
    foreach c in array v_codes loop
      if position('"' || c || '"' in v_txt) > 0 then v_hit := true; exit; end if;
    end loop;
    if not v_hit then return new; end if;
    if new.code like 'recent:%' then
      new.data := public.bg_lock_keep_entries(new.data, old.data, v_codes, 'code');
    else
      select jsonb_agg(
               case when jsonb_typeof(x->'scoreHistory') = 'array'
                    then jsonb_set(x, '{scoreHistory}',
                           public.bg_lock_keep_entries(x->'scoreHistory',
                             (select ox->'scoreHistory' from jsonb_array_elements(coalesce(old.data,'[]'::jsonb)) ox
                               where lower(btrim(ox->>'name')) = lower(btrim(x->>'name')) limit 1),
                             v_codes, 'gameCode'))
                    else x end
               order by ord)
        into new.data
        from jsonb_array_elements(new.data) with ordinality t(x, ord);
    end if;
  end if;
  return new;
end $function$
;

-- BEFORE DELETE on games (trigger trg_league_protect_card_round): a round posted to a league week cannot be deleted by a non-admin.
CREATE OR REPLACE FUNCTION public.league_block_delete_of_card_round()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_info text; v_sid uuid; v_admin boolean;
begin
  -- Every kv, shard and shared row carries a colon. Rounds do not. Skipping
  -- them here keeps this off the hot path for the deletes that actually happen.
  if old.code is null or old.code like '%:%' then return old; end if;

  select w.season_id, 'week ' || w.week_number || ' of ' || s.name
    into v_sid, v_info
    from public.league_cards c
    join public.league_matchups mu on mu.id = c.matchup_id
    join public.league_weeks    w  on w.id  = mu.week_id
    join public.league_seasons  s  on s.id  = w.season_id
   where c.game_code = old.code
   limit 1;

  if v_info is null then return old; end if;

  begin v_admin := public.is_admin(); exception when others then v_admin := false; end;

  if not coalesce(v_admin, false) then
    raise exception 'LEAGUE_ROUND_IS_CARD_OF_RECORD: this round is posted to % — take it off the league first, then it is yours to delete', v_info;
  end if;

  -- An admin keeps the escape hatch, but it leaves a trace. Support being
  -- blocked is a worse failure than support being audited.
  insert into public.league_audit (season_id, actor_id, action, target_type, target_id, before)
  values (v_sid, auth.uid(), 'card_round_deleted_by_admin', 'game', null,
          jsonb_build_object('game_code', old.code, 'attached_to', v_info));
  return old;
end
$function$
;
