-- =====================================================================================================
-- 02_board_prune_job.sql                                                 Bad Golf v2263 — item #31
-- "Nightly server job that really deletes messages older than 5 days."
--
-- WHERE THE MESSAGES LIVE (read from the database 2026-12-12)
--   One row of public.games:  code = 'shared:crew-board',  data = { "msgs": [ thread, ... ], "deleted": { id: ms } }
--   thread = { id, name, email, txt, at (ms), editedAt?, replies: [ { id, name, email, txt, at } ] }
--   The app (since v2204) HIDES a thread once its last activity — the post or its newest reply — is more
--   than 5 days old, but the thread stays in the row until 200 newer threads push it out.
--   Today the row holds 0 threads and 62 delete stamps (1.4 KB), so tonight's run would remove nothing.
--   (Tournament chat is a different thing: rows 't2chat-<event id>'. The app has no 5-day rule for it, so
--    this job does not touch it. See the report: 447 of its 472 messages are older than 5 days.)
--
-- WHAT THIS MIGRATION DOES
--   1. public.bg_board_prune(p_days default 5, p_dry_run default false)
--        Removes from data->'msgs' every thread whose LAST activity is older than p_days — the same rule,
--        to the millisecond, as the app's _boardPrune():  last = max(thread.at, every reply.at);
--        keep when last is missing/0 (never delete on a guess) or last >= now - p_days.
--        A thread goes with its replies; an old reply inside a thread that is still alive stays (as in the app).
--        Nothing else in the row is touched: 'deleted' (the delete stamps) and any other key are written back
--        byte-for-byte. The row is only written when at least one thread is removed.
--        p_dry_run => true reports what would go and writes nothing.
--        Returns {ok, dry_run, threads_removed, messages_removed, threads_kept, cutoff_ms}.
--   2. A pg_cron job 'board-prune-nightly' at 09:50 UTC = 3:50 am Central (winter) / 4:50 am (summer),
--      after the other nightly jobs (09:10, 09:20, 09:40). pg_cron 1.6.4 is installed; cron.timezone is GMT.
--
-- WHY NO DELETE STAMP IS WRITTEN FOR A PRUNED THREAD
--   A phone on a build older than v2204 keeps threads for 30 days and can upload one back the next time
--   its owner posts. Stamping every pruned id would stop that, but the stamps never shrink and the server
--   guard refuses any save that drops one, while the app trims the map at 500 — so the map must not be
--   filled by a nightly job (see "Found, not fixed" in the report: the board stops accepting posts at 500
--   stamps; 62 today). A thread that comes back is hidden by every current build and removed again the
--   next night.
--
-- RISK: low. One guarded UPDATE of one row per night, only when there is something to remove. The update
--   wakes each open phone once (it repaints the board; nothing visible changes because those threads were
--   already hidden). Phones on builds before v2204 will see 5-day-old threads disappear instead of waiting
--   30 days — which is what Tyler asked for on 12/3.
-- TESTED: local Postgres 16 mock, tests/sql (cut-off to the millisecond, replies, missing timestamps,
--   untouched delete stamps, dry run writes nothing, no-op writes nothing, clients cannot call it).
-- =====================================================================================================

begin;

create or replace function public.bg_board_prune(p_days integer default 5, p_dry_run boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_data jsonb;
  v_keep jsonb;
  v_now  bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_cut  bigint;
  n_gone integer := 0;
  n_msgs integer := 0;
  n_keep integer := 0;
begin
  if p_days is null or p_days < 1 then raise exception 'p_days must be 1 or more'; end if;
  -- the nightly job and the SQL editor have no auth.uid(); a signed-in caller must be an admin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  v_cut := v_now - p_days::bigint * 86400000;

  if p_dry_run then
    select data into v_data from public.games where code = 'shared:crew-board';
  else
    select data into v_data from public.games where code = 'shared:crew-board' for update;
  end if;
  if v_data is null or jsonb_typeof(v_data) <> 'object' or jsonb_typeof(v_data->'msgs') <> 'array' then
    return jsonb_build_object('ok', true, 'dry_run', p_dry_run, 'threads_removed', 0, 'messages_removed', 0,
                              'threads_kept', 0, 'cutoff_ms', v_cut, 'note', 'no board row / no msgs list');
  end if;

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
    -- gone = a real thread with a real timestamp older than the cut-off; everything else stays
    select e, ord, n, (last_at is not null and last_at > 0 and last_at < v_cut) as gone from t
  )
  select coalesce(jsonb_agg(e order by ord) filter (where not gone), '[]'::jsonb),
         count(*) filter (where gone), coalesce(sum(n) filter (where gone), 0), count(*) filter (where not gone)
    into v_keep, n_gone, n_msgs, n_keep
    from k;

  if n_gone > 0 and not p_dry_run then
    update public.games
       set data = jsonb_set(v_data, '{msgs}', v_keep, false), updated_at = now()
     where code = 'shared:crew-board';
  end if;

  return jsonb_build_object('ok', true, 'dry_run', p_dry_run, 'threads_removed', n_gone, 'messages_removed', n_msgs,
                            'threads_kept', n_keep, 'cutoff_ms', v_cut);
end $function$;

revoke all on function public.bg_board_prune(integer, boolean) from public, anon, authenticated;
grant execute on function public.bg_board_prune(integer, boolean) to service_role;

commit;

-- The schedule (outside the transaction so a pg_cron problem cannot undo the function).
-- cron.schedule with an existing job name replaces that job, so this is safe to re-run.
select cron.schedule('board-prune-nightly', '50 9 * * *', $$select public.bg_board_prune(5, false);$$);

-- =====================================================================================================
-- DRY RUN — read-only, works BEFORE or AFTER the migration (it does not call the function).
-- "How many messages would tonight's run remove?"   Result on 2026-12-12: threads_to_remove 0, messages_to_remove 0
-- (the board holds 0 threads today).
--
--   with b as (select data from public.games where code = 'shared:crew-board'),
--   t as (select e,
--                greatest(case when jsonb_typeof(e->'at') = 'number' then (e->>'at')::numeric else 0 end,
--                         coalesce((select max(case when jsonb_typeof(r->'at') = 'number' then (r->>'at')::numeric else 0 end)
--                                     from jsonb_array_elements(case when jsonb_typeof(e->'replies') = 'array' then e->'replies' else '[]'::jsonb end) r), 0)) last_at
--           from b, jsonb_array_elements(case when jsonb_typeof(b.data->'msgs') = 'array' then b.data->'msgs' else '[]'::jsonb end) e)
--   select count(*)                                                         as threads_on_board,
--          count(*) filter (where last_at > 0 and last_at < extract(epoch from now()) * 1000 - 5 * 86400000) as threads_to_remove,
--          coalesce(sum(1 + jsonb_array_length(case when jsonb_typeof(e->'replies') = 'array' then e->'replies' else '[]'::jsonb end))
--                   filter (where last_at > 0 and last_at < extract(epoch from now()) * 1000 - 5 * 86400000), 0)   as messages_to_remove
--     from t;
--
-- After the migration the same answer comes from:   select public.bg_board_prune(5, true);
--
-- VERIFY AFTER APPLYING
--   select public.bg_board_prune(5, true);                                   -- {"ok":true,"dry_run":true,...} and the row's updated_at does not move
--   select jobname, schedule, active from cron.job where jobname = 'board-prune-nightly';     -- 50 9 * * *, true
--   next morning:  select status, return_message, start_time from cron.job_run_details
--                   where jobid = (select jobid from cron.job where jobname = 'board-prune-nightly') order by start_time desc limit 3;   -- succeeded
-- =====================================================================================================
