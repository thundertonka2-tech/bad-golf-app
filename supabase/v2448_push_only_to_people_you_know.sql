-- v2448 (Tyler 12/28/2026): a player's phone may only send a push to somebody he has a connection with. Asked by the send-push function, for
-- signed-in callers only; pushes the server itself sends are not affected. Returns one row per recipient that is allowed:
--   'yes'      friends; on a round together (played or saved in the last 60 days, or an invite to one); in the same tourney, league or trip;
--              on the same scheduled round; the caller is an admin
--   'request'  only a friend request between them that is still open: a friend_request push goes out in our own fixed words
-- Everybody else is left out (and written down in push_audit.dropped).
-- Undo: deploy the send-push function as it was before v2448; then: drop function public.bg_push_allowed(uuid, uuid[], text);
--       alter table public.push_audit drop column dropped;
create or replace function public.bg_push_allowed(p_from uuid, p_to uuid[], p_ref text default null)
returns table(uid uuid, how text) language sql stable security definer set search_path to 'public', 'pg_temp' as $f$
  with r as (select distinct x as uid from unnest(p_to) x where x is not null),
  ok as (
    select r.uid from r where r.uid = p_from
       or exists (select 1 from public.profiles pr where pr.id = p_from and pr.role = 'admin')
       or exists (select 1 from public.friendships f where f.status = 'accepted' and ((f.requester = p_from and f.addressee = r.uid) or (f.addressee = p_from and f.requester = r.uid)))
       or exists (select 1 from public.game_invites i where i.created_at > now() - interval '60 days' and ((i.from_user = p_from and i.to_user = r.uid) or (i.to_user = p_from and i.from_user = r.uid)))
       or exists (select 1 from public.games g where g.type = 'game' and g.participants @> array[p_from] and g.updated_at > now() - interval '60 days' and (r.uid = any(g.participants) or g.owner_uid = r.uid))
       or exists (select 1 from public.games g where g.type = 'game' and g.owner_uid = p_from and g.updated_at > now() - interval '60 days' and r.uid = any(g.participants))
       or exists (select 1 from (select tp.tournament_id t from public.tournament_players tp where tp.user_id = p_from
                                 union select j.tournament_id from public.tournament_join_requests j where j.user_id = p_from
                                 union select t.id from public.tournaments t where t.commissioner_id = p_from or coalesce(t.settings->'admins', '[]'::jsonb) ? p_from::text) a
                   where exists (select 1 from public.tournament_players tp where tp.tournament_id = a.t and tp.user_id = r.uid)
                      or exists (select 1 from public.tournament_join_requests j where j.tournament_id = a.t and j.user_id = r.uid)
                      or exists (select 1 from public.tournaments t where t.id = a.t and (t.commissioner_id = r.uid or coalesce(t.settings->'admins', '[]'::jsonb) ? r.uid::text)))
       or exists (select 1 from public.league_members a join public.league_members b on b.season_id = a.season_id where a.user_id = p_from and b.user_id = r.uid)
       or exists (select 1 from public.trips t where not coalesce(t.deleted, false)
                   and (t.created_by = p_from or p_from = any(coalesce(t.admins, '{}')) or exists (select 1 from public.trip_members m where m.trip_id = t.id and m.user_id = p_from))
                   and (t.created_by = r.uid or r.uid = any(coalesce(t.admins, '{}')) or exists (select 1 from public.trip_members m where m.trip_id = t.id and m.user_id = r.uid)))
       -- a scheduled round: both are on it (playing, invited, declined, left), or he is telling the organizer of the very round the push is about
       or exists (select 1 from public.games g, jsonb_array_elements(case when jsonb_typeof(g.data) = 'array' then g.data else '[]'::jsonb end) e
                   where g.code = 'shared:tourneys' and position(r.uid::text in e::text) > 0
                     and (position(p_from::text in e::text) > 0 or (coalesce(p_ref, '') <> '' and e->>'id' = p_ref and e->>'createdByUid' = r.uid::text))))
  select ok.uid, 'yes' from ok
  union all
  select r.uid, 'request' from r where not exists (select 1 from ok where ok.uid = r.uid)
     and exists (select 1 from public.friendships f where f.status = 'pending' and f.requester = p_from and f.addressee = r.uid);
$f$;
revoke all on function public.bg_push_allowed(uuid, uuid[], text) from public, anon, authenticated;
grant execute on function public.bg_push_allowed(uuid, uuid[], text) to service_role;
alter table public.push_audit add column if not exists dropped uuid[];
