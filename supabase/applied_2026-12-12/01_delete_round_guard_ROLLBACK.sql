-- 01_delete_round_guard_ROLLBACK.sql — puts bg_round_delete_everywhere back exactly as it was live on
-- 2026-12-12 (body checksum d036178c9dc9712c167d24d29fdf655b) and removes the delete log + its trigger.
-- Safe to run at any time after 01_delete_round_guard.sql. Loses nothing but the 30-day delete log.
begin;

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

revoke all on function public.bg_round_delete_everywhere(text) from public, anon;
grant execute on function public.bg_round_delete_everywhere(text) to authenticated, service_role;

drop trigger if exists trg_bg_round_delete_log on public.games;
drop function if exists public.bg_trg_round_delete_log();
drop table if exists public.bg_round_delete_log;

commit;

-- verify:  select md5(prosrc) from pg_proc where proname = 'bg_round_delete_everywhere';   -- d036178c9dc9712c167d24d29fdf655b
