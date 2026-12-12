-- =====================================================================================================
-- 04_prune_stamps_and_t2chat.sql                                   Bad Golf — approved by Tyler 2026-12-12
--   A) the nightly message-board job also clears DELETE STAMPS older than 90 days
--   B) tournament chat gets the message board's rule: messages older than 5 days are removed
-- Safe to run more than once. Nothing here runs a clean-up by itself: it (re)defines two functions and
-- one schedule. The first real clean-up is the next 09:50 / 09:55 UTC run (3:50 / 3:55 am Central, winter).
-- Undo: 04_prune_stamps_and_t2chat_ROLLBACK.sql
--
-- ---------------------------------------------------------------------------------------------------
-- A) DELETE STAMPS            row 'shared:crew-board' = { "msgs": [thread...], "deleted": { "<id>": <ms> } }
--   Every message or reply somebody deletes leaves a stamp  "<its id>": <when, in ms>  in "deleted".
--   The app trims that map to the newest 500, and the server guard (bg_games_guard_check: "deletions can
--   only be added") refuses any phone save that drops a stamp — so at 500 stamps the board would stop
--   accepting posts. Read-only check 2026-12-12: 62 stamps, every one a number, 40 of them older than
--   90 days (oldest 120 days), 0 threads on the board.
--
--   bg_board_prune(p_days, p_dry_run) — SAME name, SAME arguments, the nightly job is not touched —
--   now also drops a stamp when ALL of these hold:
--        its value is a usable time (a number, or digits in a string, greater than 0)
--        that time is more than 90 days ago
--        no thread or reply with that id is still on the board after tonight's thread clean-up
--   A stamp with no usable time (null, text, 0, negative) is KEPT and counted as stamps_no_time — never
--   delete on a guess. (None exist today.)
--   Why 90 days is safe: a stamp only matters while some phone could still upload the deleted message.
--   Every build since v952 drops a thread from its own copy once the thread's last activity is 30 days
--   old (5 days since v2204), so no phone can still be holding a message that was deleted 90 days ago.
--   If one somehow did upload it, the guard lets it in (it only blocks removals), every current build
--   hides it (older than 5 days) and the same job removes it the next night.
--   A phone whose saved copy still lists a dropped stamp simply adds it back on its next save (adding is
--   always allowed); the next night drops it again. Nothing is refused either way.
--   The guard and the job: bg_trg_games_write_guard only checks writes made by a signed-in phone
--   (current_user = 'authenticated' with an auth.uid()). The job runs as the database owner with no
--   auth.uid(), so its update is not checked. Proven on the local copy with the live guard installed.
--   Returns the 02 fields plus stamps_removed, stamps_kept, stamps_no_time, stamp_cutoff_ms.
--
-- B) TOURNAMENT CHAT          rows 't2chat-<event id>' = [ message, ... ]
--   message = { id, ts (ms), kind: 'chat' | 'system', body, author, authorId, director,
--               event: birdie | ctp | lead | longputt | longdrive, code (the round), who, day, leader }
--   Read-only check 2026-12-12: 55 rows, 472 messages, 470 of them automatic posts (birdie 296, long putt
--   68, first place 39, closest to the pin 29, untagged older ones 38) and 2 typed by a person.
--   36 rows belong to a tournament that still exists, 19 to tournaments that were deleted, 0 to a league.
--   The automatic posts are also the "already announced" record: a phone that announces the same birdie
--   again is ignored because a post with that id (bird:<round>|<hole>|<player>, lp:…, ctp:…, lead:<day>:…)
--   is already in the row, and the next first-place alert is worked out from the last one for that day.
--
--   bg_t2chat_prune(p_days default 5, p_dry_run default false), for every 't2chat-…' row:
--     1. LEAGUE chat is skipped. League chat uses the same rows keyed by the season id; whether a season's
--        chat should also clear after 5 days is Tyler's call (question in the report). None exist today.
--     2. A chat that is still LIVE is left exactly as it is (not one message removed), so nothing a round in
--        progress relies on can disappear. Live means any one of:
--          - a message in it is newer than p_days
--          - a round of the event was saved in the last p_days
--          - a round of the event is still open (not finished) and was saved in the last 30 days
--        (rounds = the event's groups in tournament_groups plus any round a message names in "code")
--     3. Otherwise every message whose own time (ts) is older than p_days is removed. A message with no
--        usable time is kept. The row itself stays (as an empty list) — rows are never deleted.
--   In the app the chat shows the last 5 days whatever the server still holds, so players see one rule.
--   The row's updated_at always moves forward, so a phone that read the row just before the clean-up
--   fails its compare-and-swap, re-reads and cannot write the old messages back.
--   p_dry_run => true reports and writes nothing.
--   Returns {ok, dry_run, cutoff_ms, events_checked, events_pruned, messages_removed, events_live,
--            messages_old_in_live_events, messages_no_time, league_chats_skipped, messages_kept}.
--
--   Schedule: its own job 't2chat-prune-nightly' at 09:55 UTC, five minutes after 'board-prune-nightly'
--   (which is left exactly as it is). Two jobs so one failing can never stop the other.
--
-- RISK: low. Each night: at most one update of the board row and one update per quiet tournament chat
--   that still has old messages (52 rows the first night, then normally 0–2).
-- TESTED: tests/sql/run_sql_tests_04.sh on a throw-away Postgres 16 with the live guard functions:
--   apply -> verify -> rollback -> verify -> apply twice.
-- =====================================================================================================

begin;

-- ---------------------------------------------------------------------------------------------- A ----
create or replace function public.bg_board_prune(p_days integer default 5, p_dry_run boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  c_stamp_days constant integer := 90;      -- a delete stamp is dropped once it is this old
  v_data jsonb;
  v_keep jsonb;
  v_del  jsonb;
  v_del_keep jsonb;
  v_new  jsonb;
  v_now  bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_cut  bigint;
  v_scut bigint;
  n_gone integer := 0;
  n_msgs integer := 0;
  n_keep integer := 0;
  n_sgone integer := 0;
  n_skeep integer := 0;
  n_snot  integer := 0;
begin
  if p_days is null or p_days < 1 then raise exception 'p_days must be 1 or more'; end if;
  -- the nightly job and the SQL editor have no auth.uid(); a signed-in caller must be an admin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  v_cut  := v_now - p_days::bigint * 86400000;
  v_scut := v_now - c_stamp_days::bigint * 86400000;

  if p_dry_run then
    select data into v_data from public.games where code = 'shared:crew-board';
  else
    select data into v_data from public.games where code = 'shared:crew-board' for update;
  end if;
  if v_data is null or jsonb_typeof(v_data) <> 'object' or jsonb_typeof(v_data->'msgs') <> 'array' then
    return jsonb_build_object('ok', true, 'dry_run', p_dry_run, 'threads_removed', 0, 'messages_removed', 0,
                              'threads_kept', 0, 'cutoff_ms', v_cut, 'stamps_removed', 0, 'stamps_kept', 0,
                              'stamps_no_time', 0, 'stamp_cutoff_ms', v_scut, 'note', 'no board row / no msgs list');
  end if;

  -- threads: unchanged from 02 (last activity older than p_days; no timestamp = keep)
  with t as (
    select e, ord,
           case when jsonb_typeof(e) = 'object' then
             greatest(
               case when jsonb_typeof(e->'at') = 'number' then (e->>'at')::numeric
                    when jsonb_typeof(e->'at') = 'string' and (e->>'at') ~ '^[0-9]+(\.[0-9]+)?$' then (e->>'at')::numeric
                    else 0 end,
               coalesce((select max(case when jsonb_typeof(r->'at') = 'number' then (r->>'at')::numeric
                                         when jsonb_typeof(r->'at') = 'string' and (r->>'at') ~ '^[0-9]+(\.[0-9]+)?$' then (r->>'at')::numeric
                                         else 0 end)
                           from jsonb_array_elements(case when jsonb_typeof(e->'replies') = 'array' then e->'replies' else '[]'::jsonb end) r), 0))
           end as last_at,
           1 + case when jsonb_typeof(e) = 'object' and jsonb_typeof(e->'replies') = 'array' then jsonb_array_length(e->'replies') else 0 end as n
      from jsonb_array_elements(v_data->'msgs') with ordinality q(e, ord)
  ), k as (
    select e, ord, n, (last_at is not null and last_at > 0 and last_at < v_cut) as gone from t
  )
  select coalesce(jsonb_agg(e order by ord) filter (where not gone), '[]'::jsonb),
         count(*) filter (where gone), coalesce(sum(n) filter (where gone), 0), count(*) filter (where not gone)
    into v_keep, n_gone, n_msgs, n_keep
    from k;

  -- delete stamps: drop the ones with a usable time older than 90 days whose message is not on the board
  if jsonb_typeof(v_data->'deleted') = 'object' then
    v_del := v_data->'deleted';
    with live_ids as (
      select e->>'id' as id from jsonb_array_elements(v_keep) e where jsonb_typeof(e) = 'object' and e ? 'id'
      union
      select r->>'id' from jsonb_array_elements(v_keep) e,
             jsonb_array_elements(case when jsonb_typeof(e) = 'object' and jsonb_typeof(e->'replies') = 'array' then e->'replies' else '[]'::jsonb end) r
       where jsonb_typeof(r) = 'object' and r ? 'id'
    ), s as (
      select d.key, d.value,
             case when jsonb_typeof(d.value) = 'number' then (d.value #>> '{}')::numeric
                  when jsonb_typeof(d.value) = 'string' and (d.value #>> '{}') ~ '^[0-9]+(\.[0-9]+)?$' then (d.value #>> '{}')::numeric
             end as at
        from jsonb_each(v_del) d
    ), k as (
      select key, value, (at is not null and at > 0) as timed,
             (at is not null and at > 0 and at < v_scut and not exists (select 1 from live_ids l where l.id = s.key)) as gone
        from s
    )
    select coalesce(jsonb_object_agg(key, value) filter (where not gone), '{}'::jsonb),
           count(*) filter (where gone), count(*) filter (where not gone), count(*) filter (where not timed)
      into v_del_keep, n_sgone, n_skeep, n_snot
      from k;
  end if;

  if (n_gone > 0 or n_sgone > 0) and not p_dry_run then
    v_new := v_data;
    if n_gone  > 0 then v_new := jsonb_set(v_new, '{msgs}', v_keep, false); end if;
    if n_sgone > 0 then v_new := jsonb_set(v_new, '{deleted}', v_del_keep, false); end if;
    update public.games
       set data = v_new, updated_at = now()
     where code = 'shared:crew-board';
  end if;

  return jsonb_build_object('ok', true, 'dry_run', p_dry_run, 'threads_removed', n_gone, 'messages_removed', n_msgs,
                            'threads_kept', n_keep, 'cutoff_ms', v_cut, 'stamps_removed', n_sgone, 'stamps_kept', n_skeep,
                            'stamps_no_time', n_snot, 'stamp_cutoff_ms', v_scut);
end $function$;

revoke all on function public.bg_board_prune(integer, boolean) from public, anon, authenticated;
grant execute on function public.bg_board_prune(integer, boolean) to service_role;

-- ---------------------------------------------------------------------------------------------- B ----
create or replace function public.bg_t2chat_prune(p_days integer default 5, p_dry_run boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  c_open_days constant integer := 30;       -- an unfinished round keeps its event's chat live this long
  r record;
  v_data jsonb;
  v_keep jsonb;
  v_tid  uuid;
  v_upd  timestamptz;
  v_now  bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_cut  bigint;
  v_cut_ts  timestamptz;
  v_open_ts timestamptz;
  n_old integer; n_new integer; n_not integer; n_all integer;
  v_live boolean;
  t_checked integer := 0; t_pruned integer := 0; t_removed integer := 0; t_live integer := 0;
  t_held integer := 0; t_notime integer := 0; t_league integer := 0; t_kept integer := 0;
begin
  if p_days is null or p_days < 1 then raise exception 'p_days must be 1 or more'; end if;
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  v_cut     := v_now - p_days::bigint * 86400000;
  v_cut_ts  := to_timestamp(v_cut / 1000.0);
  v_open_ts := to_timestamp((v_now - c_open_days::bigint * 86400000) / 1000.0);

  for r in select g.code from public.games g where g.code like 't2chat-%' order by g.code loop
    if p_dry_run then
      select data, updated_at into v_data, v_upd from public.games where code = r.code;
    else
      select data, updated_at into v_data, v_upd from public.games where code = r.code for update;
    end if;
    continue when v_data is null or jsonb_typeof(v_data) <> 'array';

    v_tid := case when substring(r.code from 8) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                  then substring(r.code from 8)::uuid end;
    -- 1. league chat (same rows, keyed by the season id): not covered by this rule
    if v_tid is not null and exists (select 1 from public.league_seasons s where s.id = v_tid) then
      t_league := t_league + 1;
      continue;
    end if;
    t_checked := t_checked + 1;

    with m as (
      select case when jsonb_typeof(e) = 'object' and jsonb_typeof(e->'ts') = 'number' then (e->>'ts')::numeric
                  when jsonb_typeof(e) = 'object' and jsonb_typeof(e->'ts') = 'string' and (e->>'ts') ~ '^[0-9]+(\.[0-9]+)?$' then (e->>'ts')::numeric
             end as ts
        from jsonb_array_elements(v_data) e
    )
    select count(*) filter (where ts is not null and ts > 0 and ts < v_cut),
           count(*) filter (where ts is not null and ts >= v_cut),
           count(*) filter (where ts is null or ts <= 0),
           count(*)
      into n_old, n_new, n_not, n_all
      from m;
    t_notime := t_notime + n_not;

    if n_old = 0 then
      t_kept := t_kept + n_all;
      if n_new > 0 then t_live := t_live + 1; end if;
      continue;
    end if;

    -- 2. still live? then the whole chat is left alone
    v_live := n_new > 0;
    if not v_live then
      v_live := exists (
        select 1
          from public.games og
         where og.code in (
                 select tg.game_code
                   from public.tournament_days td
                   join public.tournament_groups tg on tg.day_id = td.id
                  where v_tid is not null and td.tournament_id = v_tid and tg.game_code is not null
                 union
                 select e->>'code'
                   from jsonb_array_elements(v_data) e
                  where jsonb_typeof(e) = 'object' and coalesce(e->>'code', '') <> '')
           and position(':' in og.code) = 0
           and og.code not like 't2chat-%'
           and (   og.updated_at >= v_cut_ts
                or (    og.updated_at >= v_open_ts
                    and jsonb_typeof(og.data) = 'object'
                    and nullif(og.data->>'finishedAt', '') is null)));
    end if;
    if v_live then
      t_live := t_live + 1;
      t_held := t_held + n_old;
      t_kept := t_kept + n_all;
      continue;
    end if;

    -- 3. quiet: remove every message older than the cut-off (its own time); no usable time = keep
    select coalesce(jsonb_agg(e order by ord), '[]'::jsonb)
      into v_keep
      from (select e, ord,
                   case when jsonb_typeof(e) = 'object' and jsonb_typeof(e->'ts') = 'number' then (e->>'ts')::numeric
                        when jsonb_typeof(e) = 'object' and jsonb_typeof(e->'ts') = 'string' and (e->>'ts') ~ '^[0-9]+(\.[0-9]+)?$' then (e->>'ts')::numeric
                   end as ts
              from jsonb_array_elements(v_data) with ordinality q(e, ord)) x
     where ts is null or ts <= 0 or ts >= v_cut;
    -- belt and braces: the list written must be exactly "everything minus the old ones"
    if jsonb_array_length(v_keep) <> n_all - n_old then
      raise exception 'bg_t2chat_prune: count mismatch on % (% kept, expected %)', r.code, jsonb_array_length(v_keep), n_all - n_old;
    end if;
    t_pruned  := t_pruned + 1;
    t_removed := t_removed + n_old;
    t_kept    := t_kept + (n_all - n_old);
    if not p_dry_run then
      -- updated_at must move FORWARD: it is the token the app's compare-and-swap checks
      update public.games
         set data = v_keep,
             updated_at = greatest(now(), coalesce(v_upd, now()) + interval '1 millisecond')
       where code = r.code;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'dry_run', p_dry_run, 'cutoff_ms', v_cut,
                            'events_checked', t_checked, 'events_pruned', t_pruned, 'messages_removed', t_removed,
                            'events_live', t_live, 'messages_old_in_live_events', t_held,
                            'messages_no_time', t_notime, 'league_chats_skipped', t_league, 'messages_kept', t_kept);
end $function$;

revoke all on function public.bg_t2chat_prune(integer, boolean) from public, anon, authenticated;
grant execute on function public.bg_t2chat_prune(integer, boolean) to service_role;

commit;

-- The schedule (outside the transaction so a pg_cron problem cannot undo the functions).
-- cron.schedule with an existing job name replaces that job, so this is safe to re-run.
-- 'board-prune-nightly' (09:50 UTC, select public.bg_board_prune(5, false);) is NOT touched: it keeps
-- calling the same function name, which now also clears old stamps.
select cron.schedule('t2chat-prune-nightly', '55 9 * * *', $$select public.bg_t2chat_prune(5, false);$$);

-- =====================================================================================================
-- DRY RUNS
--   After applying:      select public.bg_board_prune(5, true);      select public.bg_t2chat_prune(5, true);
--   Before applying (plain read-only SELECTs, same logic): migrations/04_DRYRUN_readonly.sql
--   Results 2026-12-12 (read-only, live data):
--     board:  0 threads to remove; 40 of 62 stamps older than 90 days would go, 22 stay, 0 without a time
--     chat:   447 messages in 52 events would go (337 in 33 tournaments + 110 in 19 deleted tournaments);
--             3 events are live (25 messages, none old) and are not touched; 0 league chats; 0 without a time
--
-- VERIFY AFTER APPLYING
--   select public.bg_board_prune(5, true);    -- {"ok":true,"dry_run":true,...,"stamps_removed":40,...} and nothing written
--   select public.bg_t2chat_prune(5, true);   -- {"ok":true,"dry_run":true,"events_pruned":52,"messages_removed":447,...}
--   select jobname, schedule, command from cron.job where jobname in ('board-prune-nightly','t2chat-prune-nightly');
--        -- board-prune-nightly  50 9 * * *  select public.bg_board_prune(5, false);
--        -- t2chat-prune-nightly 55 9 * * *  select public.bg_t2chat_prune(5, false);
--   select has_function_privilege('authenticated', 'public.bg_t2chat_prune(integer, boolean)', 'execute');   -- false
--   next morning:
--   select j.jobname, d.status, d.return_message, d.start_time from cron.job_run_details d join cron.job j using (jobid)
--    where j.jobname in ('board-prune-nightly','t2chat-prune-nightly') order by d.start_time desc limit 4;       -- succeeded
--   select public.bg_t2chat_prune(5, true);   -- messages_removed 0
--   select (select count(*) from jsonb_object_keys(data->'deleted')) from public.games where code = 'shared:crew-board';   -- 22
-- =====================================================================================================
