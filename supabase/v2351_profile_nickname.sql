-- v2351 (Tyler 12/23): a player's own nickname, used when two players in a group share a name.
alter table public.profiles add column if not exists nickname text
  constraint profiles_nickname_check check (nickname is null or (char_length(nickname) between 1 and 14 and nickname !~ '[[:space:]<>"&]'));
create or replace function public.bg_nicknames()
returns table (id uuid, nickname text)
language sql stable security definer set search_path to 'public', 'pg_temp'
as $$ select p.id, p.nickname from public.profiles p where auth.uid() is not null and p.nickname is not null $$;
revoke all on function public.bg_nicknames() from public, anon;
grant execute on function public.bg_nicknames() to authenticated, service_role;
