-- =====================================================================================================
-- 01_delete_round_guard.sql                                              Bad Golf v2263 — item #34
-- "Restrict the server delete function to players in the round or an admin."
--
-- WHAT IS LIVE TODAY (read from the database 2026-12-12 — NOT what the repo file says)
--   public.bg_round_delete_everywhere(p_code) — the function the app calls from deleteRecentGame():
--     * round row exists           -> allowed for: the round's creator (owner_uid), an admin, or — when the
--                                     round has no owner on record — an account listed in its participants.
--     * round row does NOT exist   -> allowed for ANY signed-in account. The function then scrubs that round
--                                     code out of every player's list, history, stats and badges.
--   The repo copy (supabase/bg_delete_everywhere_rpcs_v1677.sql) still shows the older "owner_uid is null
--   OR ..." rule. That rule is no longer live; the no-row branch is the hole that is left.
--
-- WHY THE NO-ROW BRANCH CANNOT SIMPLY BE CLOSED
--   The app deletes the round row FIRST (a direct delete, allowed only for the creator or an admin), THEN
--   calls this function to clean every other player's copies. So on every normal "delete for everyone" the
--   row is already gone when the function runs. Every build in the field works this way.
--
-- WHAT THIS MIGRATION DOES
--   1. Adds a small table, bg_round_delete_log, and an AFTER DELETE trigger on games that notes who a
--      deleted round belonged to (creator, participants) and who deleted it. Kept 30 days.
--   2. Replaces bg_round_delete_everywhere:
--        row exists        -> creator, admin, or (no creator on record AND caller is a player in the round:
--                             in participants, or a uid on the round's player list).          [same as today
--                             plus the player-list uid match]
--        row already gone  -> a) the delete log says the caller deleted it / created it / (no creator) played
--                                in it, or the caller is an admin                             -> clean up
--                             b) no log entry, but the code is in the caller's OWN saved history / list
--                                (hand-entered past rounds, "manual-...", have no round row)  -> clean up
--                             c) no log entry and the code is not stored anywhere on the server
--                                (a round that never left the phone)   -> answer ok, change nothing
--                             d) anything else                                               -> "not allowed"
--   Nothing else changes: same name, same argument, same return shape, same grants.
--
-- WHO IS AFFECTED (counted read-only on 2026-12-12)
--   574 rounds. 496 have a creator on record: no change (creator or admin, as today).
--   78 rounds have no creator on record: 74 have participants (36 with one, 38 with several) — those players
--     can still delete, as today; 4 have no participants and no account on the player list — admin only, as today.
--   0 rounds have a uid on the player list that is missing from participants, so the extra player-list
--     match changes nothing today; it is there so a round can never be stranded.
--   28 round codes (29 history records, 9 accounts) exist only in players' histories with no round row:
--     22 are hand-entered past rounds ("manual-...", one account each) -> their owner can still delete (rule b);
--     today ANY signed-in account that knows one of those codes can wipe them. After: only an account that
--     has that round in its own history, or an admin.
--   Guests: a guest has no account, never calls this function (the app only calls it when signed in, and
--     anon has no execute right). Guest rounds live on the phone only. No change.
--   Non-host players of a round that HAS a host: still "Removed from your rounds — only the host can delete
--     it for everyone", exactly as today. This migration does not widen that.
--   Old app builds: unchanged behaviour — they call the same function with the same argument.
--
-- RISK: low-medium. It replaces a function on the delete path and adds one AFTER DELETE trigger on games.
--   The trigger body is wrapped so an error inside it can never block a delete. If the new function
--   misbehaves the worst case is "delete for everyone cleans less than it should" (the row itself is
--   deleted by the app before this function runs) — run 01_delete_round_guard_ROLLBACK.sql.
-- TESTED: on a throw-away local Postgres 16 with a copy of the live function and a mock of the tables
--   (tests/sql/test_01_delete_round_guard.sql — 14 checks). NOT run against the live database.
-- =====================================================================================================

begin;

-- 1. who a deleted round belonged to ------------------------------------------------------------------
create table if not exists public.bg_round_delete_log (
  code         text primary key,
  owner_uid    uuid,
  participants uuid[] not null default '{}',
  deleted_by   uuid,
  deleted_at   timestamptz not null default now()
);
alter table public.bg_round_delete_log enable row level security;   -- no policies: only the functions below touch it
revoke all on table public.bg_round_delete_log from public, anon, authenticated;
comment on table public.bg_round_delete_log is
  'v2263 #34: owner / participants of a round row at the moment it was deleted, so bg_round_delete_everywhere can tell who may ask for the clean-up after the row is gone. Rows older than 30 days are removed by the trigger.';

create or replace function public.bg_trg_round_delete_log()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_players uuid[];
begin
  begin
    if old.code is null or position(':' in old.code) > 0 or old.code like 't2chat-%' then return old; end if;
    select coalesce(array_agg(distinct (p->>'uid')::uuid), '{}'::uuid[]) into v_players
      from jsonb_array_elements(case when jsonb_typeof(old.data) = 'object' and jsonb_typeof(old.data->'players') = 'array'
                                     then old.data->'players' else '[]'::jsonb end) p
     where coalesce(p->>'uid', '') ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';
    insert into public.bg_round_delete_log(code, owner_uid, participants, deleted_by, deleted_at)
    values (old.code, old.owner_uid,
            (select coalesce(array_agg(distinct x), '{}'::uuid[]) from unnest(coalesce(old.participants, '{}'::uuid[]) || v_players) x),
            auth.uid(), now())
    on conflict (code) do update
      set owner_uid = excluded.owner_uid, participants = excluded.participants,
          deleted_by = excluded.deleted_by, deleted_at = excluded.deleted_at;
    delete from public.bg_round_delete_log where deleted_at < now() - interval '30 days';
  exception when others then
    null;   -- house rule: bookkeeping never blocks a delete
  end;
  return old;
end $$;
revoke all on function public.bg_trg_round_delete_log() from public, anon, authenticated;

drop trigger if exists trg_bg_round_delete_log on public.games;
create trigger trg_bg_round_delete_log after delete on public.games
  for each row when (old.type = 'game') execute function public.bg_trg_round_delete_log();

-- 2. the guarded delete -----------------------------------------------------------------------------
create or replace function public.bg_round_delete_everywhere(p_code text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  g record; l record; n integer;
  me uuid := auth.uid();
  v_ok boolean := false;
  v_needle text;
begin
  if p_code is null or p_code = '' or position(':' in p_code) > 0 then raise exception 'bad code'; end if;
  if me is null then raise exception 'not signed in' using errcode = '42501'; end if;

  select owner_uid, participants, data into g from public.games where code = p_code;
  if found then
    -- the round is still there: its creator, an admin, or (no creator on record) a player in it
    v_ok := (g.owner_uid = me)
         or public.is_admin()
         or (g.owner_uid is null and (
                me = any(coalesce(g.participants, '{}'::uuid[]))
             or exists (select 1
                          from jsonb_array_elements(case when jsonb_typeof(g.data) = 'object' and jsonb_typeof(g.data->'players') = 'array'
                                                         then g.data->'players' else '[]'::jsonb end) p
                         where p->>'uid' = me::text)));
  else
    -- the app deletes the row first, then calls this to clean every other copy
    select owner_uid, participants, deleted_by into l from public.bg_round_delete_log where code = p_code;
    if found then
      v_ok := (l.deleted_by = me)
           or (l.owner_uid = me)
           or public.is_admin()
           or (l.owner_uid is null and me = any(coalesce(l.participants, '{}'::uuid[])));
    elsif public.is_admin() then
      v_ok := true;
    else
      v_needle := '"' || p_code || '"';
      -- a round with no row (hand-entered past rounds): the caller must have it in their OWN history or list
      v_ok := exists (select 1 from public.player_stats s where s.user_id = me and position(v_needle in s.stats::text) > 0)
           or exists (select 1 from public.games r where r.code in ('roster:' || me::text, 'recent:' || me::text)
                                                     and position(v_needle in r.data::text) > 0);
      if not v_ok then
        -- stored nowhere on the server (it never left the phone): nothing to clean, nothing to refuse
        if not exists (select 1 from public.player_stats s where position(v_needle in s.stats::text) > 0)
           and not exists (select 1 from public.games r
                            where (r.code like 'roster:%' or r.code like 'recent:%' or r.code = 'shared:recent-games' or r.code like 'badges:%')
                              and position(v_needle in r.data::text) > 0) then
          return jsonb_build_object('ok', true, 'deleted_rows', 0, 'noop', true);
        end if;
      end if;
    end if;
  end if;

  if not coalesce(v_ok, false) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  n := public.bg__purge_round_codes(array[p_code]);
  return jsonb_build_object('ok', true, 'deleted_rows', n);
end $function$;

revoke all on function public.bg_round_delete_everywhere(text) from public, anon;
grant execute on function public.bg_round_delete_everywhere(text) to authenticated, service_role;

commit;

-- =====================================================================================================
-- VERIFY AFTER APPLYING (read-only unless noted)
--   a) the new function is in place:
--        select pg_get_functiondef('public.bg_round_delete_everywhere(text)'::regprocedure) like '%bg_round_delete_log%';   -- true
--   b) the trigger is there and enabled:
--        select tgname, tgenabled from pg_trigger where tgname = 'trg_bg_round_delete_log';                                 -- 1 row, 'O'
--   c) a stranger is refused for a hand-entered round that is not theirs, and nothing changes. Runs inside a
--      transaction that is rolled back. The first two statements pick the round and the stranger BEFORE
--      switching to the stranger's rights:
--        begin;
--          select set_config('bg.t_code', (select e->>'gameCode' from public.player_stats s, jsonb_array_elements(s.stats) e
--                                           where e->>'gameCode' like 'manual-%' limit 1), true);
--          select set_config('request.jwt.claims', json_build_object('sub', (
--                   select p.id from public.profiles p where p.role is distinct from 'admin'
--                      and not exists (select 1 from public.player_stats s where s.user_id = p.id and s.stats::text like '%"manual-%')
--                      and not exists (select 1 from public.games r where r.code = 'roster:' || p.id::text and r.data::text like '%"manual-%') limit 1
--                 )::text, 'role', 'authenticated')::text, true);
--          set local role authenticated;
--          select public.bg_round_delete_everywhere(current_setting('bg.t_code'));        -- expect: ERROR  not allowed
--        rollback;
--   d) in the app, on a test account: start a round, delete it -> gone from the other test phone's Rounds list
--      within a minute (unchanged behaviour); then:  select * from public.bg_round_delete_log order by deleted_at desc limit 3;
--      shows the code with deleted_by = that account.
-- =====================================================================================================
