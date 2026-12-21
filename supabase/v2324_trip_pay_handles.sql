-- v2324 (applied 2026-12-20): trip pay handles (Venmo / Cash App / PayPal) -- trips only
alter table public.trip_members add column if not exists pay_handles jsonb;

create or replace function public.trip_set_pay_handles(p_member uuid, p_handles jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare m record; o jsonb := '{}'::jsonb; k text; v text;
begin
  select * into m from public.trip_members where id = p_member;
  if m.id is null then raise exception 'not found'; end if;
  if not (m.user_id = auth.uid() or public._trip_own_admin(m.trip_id)) then raise exception 'not allowed'; end if;
  foreach k in array array['venmo','cashapp','paypal'] loop
    v := coalesce(p_handles->>k, '');
    v := regexp_replace(v, '^\s*(https?://)?(www\.)?(venmo\.com/(u/)?|cash\.app/|paypal\.me/)?[@$]?', '', 'i');
    v := regexp_replace(v, '[^A-Za-z0-9_.\-]', '', 'g');
    v := left(v, 40);
    if v <> '' then o := o || jsonb_build_object(k, v); end if;
  end loop;
  update public.trip_members set pay_handles = case when o = '{}'::jsonb then null else o end where id = p_member;
  return o;
end $$;
revoke all on function public.trip_set_pay_handles(uuid, jsonb) from public, anon;
grant execute on function public.trip_set_pay_handles(uuid, jsonb) to authenticated;
