-- v2370 (Tyler 12/23): a trip commissioner who is not going and is not shown anywhere. Applied live 12/23.
-- Also: a co-admin who saves Edit trip keeps his own access (the app's save left the person saving out of the list).
create table if not exists public.trip_silent_admins (
  trip_id uuid not null references public.trips(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (trip_id, user_id));
alter table public.trip_silent_admins enable row level security;
revoke all on public.trip_silent_admins from anon, authenticated;
create or replace function public.bg_trip_keep_silent_admins() returns trigger
language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
begin
  new.admins := coalesce(new.admins, '{}'::uuid[]);
  if auth.uid() is not null and auth.uid() = any (coalesce(old.admins, '{}'::uuid[])) and not (auth.uid() = any (new.admins)) then
    new.admins := new.admins || auth.uid();
  end if;
  new.admins := new.admins || coalesce((select array_agg(s.user_id) from public.trip_silent_admins s
    where s.trip_id = new.id and not (s.user_id = any (new.admins))), '{}'::uuid[]);
  return new;
end $$;
revoke all on function public.bg_trip_keep_silent_admins() from public, anon, authenticated;
drop trigger if exists bg_trip_keep_silent_admins_t on public.trips;
create trigger bg_trip_keep_silent_admins_t before update of admins on public.trips for each row execute function public.bg_trip_keep_silent_admins();
