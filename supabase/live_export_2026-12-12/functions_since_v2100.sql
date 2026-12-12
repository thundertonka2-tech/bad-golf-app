-- Bad Golf — server code applied AFTER the repo's newest server file (v2099b, 2026-11-28).
-- Source: supabase_migrations.schema_migrations (what was applied, and when) + pg_get_functiondef()
-- (what is live now). Exported read-only 2026-12-12 from project ojclesuwxhtzvrymqrwg.
-- REFERENCE ONLY — do not run; all of it is already live. None of it is in /supabase in the repo.
--
-- Migrations recorded since 2026-11-28 21:23 UTC (crossbets_add_stores_nassau_carry, in the repo as v2099b):
--   20261204003542  v2208_roster_slim_trigger          (below, section 1)
--   20261204003641  v2208_roster_slim_history_only     (below, section 1 — the live function body)
--   20261206165051  pin_search_path_nine_helpers       (below, section 2)
--   20261206170804  bg_friend_round_read               (below, section 3)
--   20261207165410  course_requests_details            (below, section 4)
--   20261212011416  bg_round_finish_push               (below, section 5)

-- =====================================================================================
-- 1. v2208 — player lists keep each OTHER player's newest 20 rounds (the owner's own entry is never trimmed)
-- =====================================================================================
CREATE OR REPLACE FUNCTION public.bg_roster_slim(p_code text, p_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
declare v_owner uuid; v_me text;
begin
  if p_code is null or p_code not like 'roster:%' or p_data is null or jsonb_typeof(p_data) <> 'array' then return p_data; end if;
  begin v_owner := substring(p_code from 8)::uuid; exception when others then return p_data; end;
  select lower(regexp_replace(coalesce(nullif(my_player,''), display_name, ''), '[^a-zA-Z0-9]', '', 'g')) into v_me from profiles where id = v_owner;
  v_me := coalesce(v_me, '');
  return (select coalesce(jsonb_agg(
      case
        when jsonb_typeof(e) <> 'object' then e
        when (e->>'uid') = v_owner::text
          or (v_me <> '' and coalesce(e->>'uid','') = '' and lower(regexp_replace(coalesce(e->>'name',''), '[^a-zA-Z0-9]', '', 'g')) = v_me) then e
        when jsonb_typeof(e->'scoreHistory') = 'array' and jsonb_array_length(e->'scoreHistory') > 20 then
          e || jsonb_build_object('scoreHistory', (select jsonb_agg(s order by o) from (
                 select s, o from jsonb_array_elements(e->'scoreHistory') with ordinality t(s, o)
                 order by coalesce(case when jsonb_typeof(s->'date') = 'number' then (s->>'date')::numeric end, 0) desc limit 20) x))
        else e
      end order by i), '[]'::jsonb)
    from jsonb_array_elements(p_data) with ordinality q(e, i));
end $function$
;
-- live grants on bg_roster_slim(text, jsonb): public, anon, authenticated, service_role

-- v2208 (Tyler 12/3): slim every player list on write. Keeps the owner's own entry whole; drops avatar copies of
-- account holders whose profile already has a picture; keeps each other player's newest 20 rounds.
create or replace function public.bg_trg_roster_slim() returns trigger language plpgsql set search_path = public as $$
begin
  if new.code like 'roster:%' and new.data is not null and jsonb_typeof(new.data) = 'array' then
    new.data := public.bg_roster_slim(new.code, new.data);
  end if;
  return new;
end $$;
drop trigger if exists bg_a3_roster_slim on public.games;
create trigger bg_a3_roster_slim before insert or update of data on public.games
  for each row when (new.code like 'roster:%') execute function public.bg_trg_roster_slim();
grant execute on function public.bg_roster_slim(text, jsonb) to authenticated, service_role;

-- =====================================================================================
-- 2. 2026-12-06 — pin_search_path_nine_helpers
-- =====================================================================================
-- v2238 follow-up (Tyler 12/06): Supabase advisor "function_search_path_mutable". Pin each helper to the database's
-- current default path so it behaves exactly as before but can't be redirected by a caller's search_path.
alter function public._bg_jsonb_rename(jsonb,text,text,integer) set search_path = public, extensions, pg_temp;
alter function public._bg_lev(text,text) set search_path = public, extensions, pg_temp;
alter function public._bg_name_key(text) set search_path = public, extensions, pg_temp;
alter function public._bg_xb_name_key(text) set search_path = public, extensions, pg_temp;
alter function public._t2_first_name_same(text,text) set search_path = public, extensions, pg_temp;
alter function public._t2_name_close(text,text) set search_path = public, extensions, pg_temp;
alter function public.bg_clean_course_names(jsonb) set search_path = public, extensions, pg_temp;
alter function public.bg_guard_live_round_scores() set search_path = public, extensions, pg_temp;
alter function public.bg_strip_uid_emails(jsonb) set search_path = public, extensions, pg_temp;

-- =====================================================================================
-- 3. v2241 — a friend's FINISHED, non-private round can be read (chat / shots / photos / emails / phones removed)
-- =====================================================================================
CREATE OR REPLACE FUNCTION public.bg_friend_round(p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare g record; me uuid := auth.uid(); ok boolean;
begin
  if me is null or p_code is null then return null; end if;
  select code, data, owner_uid, participants into g from public.games where code = upper(trim(p_code)) and type = 'game';
  if g.code is null then return null; end if;
  if (g.data->>'finishedAt') is null then return null; end if;
  if coalesce(g.data->>'private', '') = 'true' then return null; end if;
  select exists (
    select 1 from public.friendships f
     where f.status = 'accepted'
       and ((f.requester = me and f.addressee in (select u from (
               select g.owner_uid as u
               union select unnest(coalesce(g.participants, '{}'::uuid[]))
               union select nullif(p->>'uid', '')::uuid from jsonb_array_elements(case when jsonb_typeof(g.data->'players') = 'array' then g.data->'players' else '[]'::jsonb end) p
                 where coalesce(p->>'uid', '') ~ '^[0-9a-fA-F-]{36}$') s where u is not null))
         or (f.addressee = me and f.requester in (select u from (
               select g.owner_uid as u
               union select unnest(coalesce(g.participants, '{}'::uuid[]))
               union select nullif(p->>'uid', '')::uuid from jsonb_array_elements(case when jsonb_typeof(g.data->'players') = 'array' then g.data->'players' else '[]'::jsonb end) p
                 where coalesce(p->>'uid', '') ~ '^[0-9a-fA-F-]{36}$') s where u is not null)))
  ) into ok;
  if not ok then return null; end if;
  return (g.data - 'chat' - 'messages' - 'shots' - 'shotTrack' - 'photos' - 'feed' - 'gpsTrack' - 'lbKey')
    || jsonb_build_object('players', coalesce((
         select jsonb_agg(p - 'email' - 'phone')
           from jsonb_array_elements(case when jsonb_typeof(g.data->'players') = 'array' then g.data->'players' else '[]'::jsonb end) p), '[]'::jsonb));
end $function$
;
-- live grants on bg_friend_round(text): authenticated, service_role

-- =====================================================================================
-- 4. v2249 — course_requests.details
-- =====================================================================================
alter table public.course_requests add column if not exists details jsonb;
comment on column public.course_requests.details is 'v2249: structured payload for a request -- for type si (hole handicap fix): courseId, courseName, tee, holes, from[], to[], changed[], round';

-- =====================================================================================
-- 5. v2259 — a finished round is announced to every other player's phone, once
-- =====================================================================================
-- Table (live shape): public.bg_finish_push_log
--   code text not null primary key, finished_at bigint, recipients integer, at timestamptz not null
--   RLS on. 555 rows on 2026-12-12 (estimate).
-- Trigger (live):
--   CREATE TRIGGER trg_bg_round_finish_push AFTER INSERT OR UPDATE OF data ON public.games FOR EACH ROW
--     WHEN (((new.type = 'game'::text) AND ((new.data ->> 'finishedAt'::text) IS NOT NULL)))
--     EXECUTE FUNCTION bg_trg_round_finish_push();
CREATE OR REPLACE FUNCTION public.bg_trg_round_finish_push()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_fin bigint;
  v_fp jsonb;
  v_by uuid;
  v_ids uuid[];
  v_title text;
  v_body text;
  v_lines text;
  v_course text;
  v_maxholes int;
  v_ins text;
begin
  if new.type is distinct from 'game' or position(':' in new.code) > 0 then return new; end if;
  if (new.data->>'finishedAt') is null then return new; end if;
  if tg_op = 'UPDATE' and (old.data->>'finishedAt') is not null then return new; end if;
  if coalesce(new.data->>'autoFinished','') = 'true' then return new; end if;
  begin v_fin := (new.data->>'finishedAt')::numeric::bigint; exception when others then return new; end;
  v_fp := case when jsonb_typeof(new.data->'finishPush') = 'object' then new.data->'finishPush' else null end;

  -- most holes any one player has scored
  select coalesce(max((select count(*) from jsonb_array_elements(case when jsonb_typeof(new.data->'scores'->(p->>'id'))='array' then new.data->'scores'->(p->>'id') else '[]'::jsonb end) s where s <> 'null'::jsonb)),0)
    into v_maxholes
    from jsonb_array_elements(case when jsonb_typeof(new.data->'players')='array' then new.data->'players' else '[]'::jsonb end) p;

  if v_fp is null then
    -- an older app: only a fresh finish of a real round (never the 6h abandoned sweep)
    if v_maxholes < 9 then return new; end if;
    if v_fin < (extract(epoch from now()) * 1000)::bigint - 3 * 3600 * 1000 then return new; end if;
  else
    if v_maxholes < 1 then return new; end if;
    if v_fin < (extract(epoch from now()) * 1000)::bigint - 24 * 3600 * 1000 then return new; end if;
    begin v_by := nullif(v_fp->>'byUid','')::uuid; exception when others then v_by := null; end;
  end if;

  v_ids := array(select x from unnest(coalesce(new.participants, '{}'::uuid[])) x where v_by is null or x <> v_by);
  if array_length(v_ids, 1) is null then return new; end if;

  insert into public.bg_finish_push_log(code, finished_at, recipients)
    values (new.code, v_fin, array_length(v_ids, 1))
    on conflict (code) do nothing
    returning code into v_ins;
  if v_ins is null then return new; end if;   -- already announced once

  v_course := coalesce(nullif(new.data->>'course',''), 'the course');
  if v_fp is not null and coalesce(v_fp->>'by','') <> '' then
    v_title := left('🏁 ' || (v_fp->>'by') || ' finished the round', 80);
  else
    v_title := left('🏁 ' || v_course || ' — final', 80);
  end if;
  if v_fp is not null and coalesce(v_fp->>'body','') <> '' then
    v_lines := v_fp->>'body';
  else
    select string_agg(rn || '. ' || nm || ' ' || gross, E'\n' order by rn) into v_lines from (
      select row_number() over (order by gross) rn, nm, gross from (
        select split_part(coalesce(nullif(p->>'name',''),'Player'),' ',1) nm,
               (select sum((s)::text::numeric) from jsonb_array_elements(case when jsonb_typeof(new.data->'scores'->(p->>'id'))='array' then new.data->'scores'->(p->>'id') else '[]'::jsonb end) s where jsonb_typeof(s)='number')::int gross
          from jsonb_array_elements(new.data->'players') p
      ) q where gross is not null and gross > 0
    ) r;
  end if;
  v_body := left(coalesce(v_lines || E'\n', '') || 'Tap for the results.', 600);

  perform public._league_push(v_ids, v_title, v_body,
    jsonb_build_object('type','round_summary','round_code', new.code),
    'sum:' || new.code);
  return new;
exception when others then
  return new;   -- house rule: a push problem never breaks a round write
end $function$
;
