-- 02_board_prune_job_ROLLBACK.sql — stops the nightly job and removes the function.
-- Messages already removed stay removed (they were already hidden by the app). Safe to run at any time.
select cron.unschedule('board-prune-nightly') where exists (select 1 from cron.job where jobname = 'board-prune-nightly');
drop function if exists public.bg_board_prune(integer, boolean);
-- verify:  select count(*) from cron.job where jobname = 'board-prune-nightly';   -- 0
