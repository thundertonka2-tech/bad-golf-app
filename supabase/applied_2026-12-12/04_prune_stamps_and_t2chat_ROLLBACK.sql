-- 04_prune_stamps_and_t2chat_ROLLBACK.sql
-- Stops the tournament-chat job, removes its function, and puts bg_board_prune back to the body that was
-- live on 2026-12-12 (threads only; delete stamps untouched). 'board-prune-nightly' keeps running.
-- Messages and stamps already removed stay removed (nothing the app shows depended on them).
-- Safe to run at any time and more than once.
select cron.unschedule('t2chat-prune-nightly') where exists (select 1 from cron.job where jobname = 't2chat-prune-nightly');
drop function if exists public.bg_t2chat_prune(integer, boolean);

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

-- verify:
--   select md5(prosrc) from pg_proc where proname = 'bg_board_prune';     -- ddfc853cb2243d2ccabfb364524b0d0f (the 12/12 body)
--   select count(*) from cron.job where jobname = 't2chat-prune-nightly'; -- 0
--   select count(*) from pg_proc where proname = 'bg_t2chat_prune';       -- 0
--   select jobname, schedule from cron.job where jobname = 'board-prune-nightly';   -- still there, 50 9 * * *
