-- v2349: private notes + numbers a player keeps about other players, and the facts that tell two people with one name apart.
create table if not exists public.player_notes (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key text not null check (char_length(key) between 1 and 120),        -- 'u:<account id>' or 'n:<name>'
  phone text check (phone is null or char_length(phone) <= 30),
  note text check (note is null or char_length(note) <= 120),
  updated_at timestamptz not null default now(),
  primary key (owner_id, key)
);
alter table public.player_notes enable row level security;
revoke all on public.player_notes from anon, authenticated;
grant select, insert, update, delete on public.player_notes to authenticated;
grant all on public.player_notes to service_role;
create policy player_notes_own on public.player_notes for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create or replace function public.bg_player_facts(p_ids uuid[])
returns table(id uuid, last_month text, friend boolean, common integer, together integer)
language sql stable security definer set search_path to 'public', 'pg_temp' as $function$
  with me as (select auth.uid() as uid),
  ids as (select distinct x as id from unnest(coalesce(p_ids, '{}'::uuid[])) x limit 25),
  fr as (select f.requester a, f.addressee b from public.friendships f where f.status = 'accepted'
         union select f.addressee, f.requester from public.friendships f where f.status = 'accepted')
  select p.id,
         to_char(greatest(p.last_seen_at, u.last_sign_in_at), 'YYYY-MM'),
         exists (select 1 from fr where fr.a = me.uid and fr.b = p.id),
         (select count(*)::int from fr x join fr y on y.b = x.b where x.a = me.uid and y.a = p.id),
         (select count(*)::int from public.games g where g.type = 'game' and g.participants @> array[me.uid, p.id])
    from ids join public.profiles p on p.id = ids.id left join auth.users u on u.id = p.id cross join me
   where me.uid is not null;
$function$;
revoke all on function public.bg_player_facts(uuid[]) from public, anon;
grant execute on function public.bg_player_facts(uuid[]) to authenticated, service_role;
