-- Bad Golf — live pg_cron jobs, exported read-only 2026-12-12 from project ojclesuwxhtzvrymqrwg
-- pg_cron 1.6.4 is installed (schema pg_catalog). cron.timezone = GMT, so every schedule below is UTC.
-- Central time = UTC-6 in winter (CST), UTC-5 in summer (CDT).
-- All 11 jobs: database postgres, username postgres, active = true.
-- REFERENCE ONLY — these jobs already exist. Re-running cron.schedule() with the same name replaces the job.

select cron.schedule('league-self-submit-reminders', '0 * * * *',     $$select public.league_self_submit_reminders();$$);            -- jobid 4, hourly
select cron.schedule('league-auto-close-sweep',      '30 * * * *',    $$select public.league_auto_close_sweep();$$);                 -- jobid 5, hourly
select cron.schedule('event-reminders',              '5 * * * *',     $$select public.bg_event_reminders();$$);                      -- jobid 6, hourly
select cron.schedule('autoclose-empty-rounds',       '17 * * * *',    $$select public.bg_autoclose_empty_rounds();$$);               -- jobid 7, hourly
select cron.schedule('purge-stale-guests',           '10 9 * * *',    $$select count(*) from public.bg_purge_stale_guests(120, false);$$); -- jobid 9, 3:10am CST
select cron.schedule('backfill-round-participants',  '20 9 * * *',    $$select public.bg_backfill_round_participants();$$);          -- jobid 10, 3:20am CST
select cron.schedule('prune-rate-tables',            '15 4 * * *',    $$select public.bg_push_audit_prune();$$);                     -- jobid 11, 10:15pm CST
select cron.schedule('teetime-preview-reminders',    '25 * * * *',    $$select public.bg_teetime_preview_reminders();$$);            -- jobid 12, hourly
select cron.schedule('vector-fill-nightly',          '*/3 7-10 * * *', $$select public.bg_vector_fill_tick()$$);                     -- jobid 13, every 3 min 1am-5am CST
select cron.schedule('card-integrity-daily',         '5 8 * * *',     $$select public.bg_card_integrity_snapshot()$$);               -- jobid 15, 2:05am CST
select cron.schedule('purge-old-backups',            '40 9 * * *',    $$select public.bg_purge_old_backups(30)$$);                   -- jobid 16, 3:40am CST

-- Event trigger (not a cron job, listed here because it is also "background" server code):
--   bg_force_rls_on_new_tables_trg ON ddl_command_end -> public.bg_force_rls_on_new_tables()
--   (turns row-level security on for any table created later)
