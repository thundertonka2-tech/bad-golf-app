-- v2368 (Tyler 12/23): a player's full name for his own card; he keeps playing under my_player everywhere else.
alter table public.profiles add column if not exists full_name text
  constraint profiles_full_name_check check (full_name is null or (char_length(full_name) between 1 and 60 and full_name !~ '[<>"&]'));
create or replace function public.bg_full_names()
returns table (id uuid, full_name text)
language sql stable security definer set search_path to 'public', 'pg_temp'
as $$ select p.id, p.full_name from public.profiles p where auth.uid() is not null and p.full_name is not null $$;
revoke all on function public.bg_full_names() from public, anon;
grant execute on function public.bg_full_names() to authenticated, service_role;
