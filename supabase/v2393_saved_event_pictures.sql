-- NOT APPLIED YET (needs Tyler's OK). Until it runs, the app shows the pictures already on your own events and skips the rest.
-- v2393 (Tyler 12/25/2026): saved tourney pictures. Adds only; no existing row is changed except one copy (last statement).
-- event_pics = pictures people uploaded for an event, kept so they can be picked again. You see your own and your friends'.
create table if not exists public.event_pics (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  img text not null check (length(img) <= 160000 and img ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'),
  img_md5 text generated always as (md5(img)) stored,
  created_at timestamptz not null default now(),
  unique (owner, img_md5)
);
create index if not exists event_pics_owner_idx on public.event_pics (owner, created_at desc);
alter table public.event_pics enable row level security;
revoke all on public.event_pics from anon, authenticated;
grant select, delete on public.event_pics to authenticated;
grant insert (img) on public.event_pics to authenticated;

drop policy if exists event_pics_select on public.event_pics;
create policy event_pics_select on public.event_pics for select to authenticated using (
  owner = (select auth.uid()) or (select public.is_admin())
  or exists (select 1 from public.friendships f where f.status = 'accepted'
              and ((f.requester = (select auth.uid()) and f.addressee = event_pics.owner)
                or (f.addressee = (select auth.uid()) and f.requester = event_pics.owner))));
drop policy if exists event_pics_insert on public.event_pics;
create policy event_pics_insert on public.event_pics for insert to authenticated with check (owner = (select auth.uid()));
drop policy if exists event_pics_delete on public.event_pics;
create policy event_pics_delete on public.event_pics for delete to authenticated using (owner = (select auth.uid()) or (select public.is_admin()));

-- one person keeps his newest 40
create or replace function public.bg_trg_event_pics_cap() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  delete from public.event_pics where id in (select id from public.event_pics where owner = new.owner order by created_at desc, id offset 40);
  return null;
end $f$;
revoke all on function public.bg_trg_event_pics_cap() from public, anon, authenticated;
drop trigger if exists trg_bg_event_pics_cap on public.event_pics;
create trigger trg_bg_event_pics_cap after insert on public.event_pics for each row execute function public.bg_trg_event_pics_cap();

-- the pictures already on events become their commissioner's saved pictures
insert into public.event_pics (owner, img)
select t.commissioner_id, k.value from public.games g cross join lateral jsonb_each_text(g.data) k join public.tournaments t on t.id::text = k.key
 where g.code = 'shared:event-images' and k.value ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' and length(k.value) <= 160000
on conflict do nothing;
