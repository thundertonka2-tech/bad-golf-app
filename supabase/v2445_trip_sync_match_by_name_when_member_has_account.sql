-- v2445 (12/28/2026): after a tourney was linked to a trip, people showed twice under "Who's going": once from the trip, once from
-- the tourney. It happened when the trip member has an account and the same person was typed into the tourney by name (no account on
-- the tourney row): the two were only matched by name when NEITHER had an account. Now such a pair is matched when it is one to one.
-- Based on the live function (same as v2347), compared 12/28/2026 before applying. Applied as migration v2445_trip_sync_match_by_name_when_member_has_account.
create or replace function public.trip_sync_tourney_members(p_trip uuid)
 returns integer language plpgsql security definer set search_path to 'public'
as $function$
declare t record; n integer := 0;
begin
  if not public.trip_is_member(p_trip) then return 0; end if;
  select * into t from public.trips where id = p_trip;
  if t.tournament_id is null then return 0; end if;
  update public.trip_members m set tp_id = p.id
    from public.tournament_players p
   where m.trip_id = p_trip and m.tp_id is null and p.tournament_id = t.tournament_id
     and ((p.user_id is not null and m.user_id = p.user_id)
       or (p.user_id is null and m.user_id is null and lower(trim(m.display_name)) = lower(trim(p.display_name))));
  -- v2445 (12/28): a tourney player typed in by name is the trip member of that name even when the trip member has an account.
  -- Only when it is one to one (one such tourney player, one such trip member), so two different people who share a name are never joined.
  update public.trip_members m set tp_id = p.id
    from public.tournament_players p
   where m.trip_id = p_trip and m.tp_id is null and m.user_id is not null and coalesce(m.status,'in') <> 'out'
     and p.tournament_id = t.tournament_id and p.user_id is null
     and lower(trim(m.display_name)) = lower(trim(p.display_name))
     and not exists (select 1 from public.trip_members x where x.trip_id = p_trip and x.tp_id = p.id)
     and (select count(*) from public.tournament_players q where q.tournament_id = t.tournament_id and lower(trim(q.display_name)) = lower(trim(p.display_name))) = 1
     and (select count(*) from public.trip_members x where x.trip_id = p_trip and coalesce(x.status,'in') <> 'out' and lower(trim(x.display_name)) = lower(trim(m.display_name))) = 1;
  update public.trip_members m set user_id = p.user_id
    from public.tournament_players p
   where m.trip_id = p_trip and m.tp_id = p.id and m.user_id is null and p.user_id is not null
     and not exists (select 1 from public.trip_members x where x.trip_id = p_trip and x.user_id = p.user_id);
  -- v2347: an open spot takes the name of whoever filled it
  update public.trip_members m set display_name = left(trim(p.display_name), 60)
    from public.tournament_players p
   where m.trip_id = p_trip and m.tp_id = p.id and p.tournament_id = t.tournament_id
     and public._bg_is_open_name(m.display_name) and not public._bg_is_open_name(p.display_name) and nullif(trim(p.display_name),'') is not null;
  delete from public.trip_guest_links g using public.trip_members m where g.member_id = m.id and m.trip_id = p_trip and m.user_id is not null;
  insert into public.trip_members(trip_id, user_id, display_name, trip_only, added_by, tp_id)
  select p_trip, p.user_id, coalesce(nullif(trim(p.display_name),''),'Player'), false, null, p.id
  from public.tournament_players p
  where p.tournament_id = t.tournament_id
    and not exists (select 1 from public.trip_members m where m.trip_id = p_trip and (
      m.tp_id = p.id
      or (p.user_id is not null and m.user_id = p.user_id)
      or (p.user_id is null and m.user_id is null and lower(trim(m.display_name)) = lower(trim(p.display_name)))));
  get diagnostics n = row_count;
  update public.trip_members m set trip_only = false
  from public.tournament_players p
  where m.trip_id = p_trip and m.trip_only and p.tournament_id = t.tournament_id and ((p.user_id is not null and m.user_id = p.user_id) or m.tp_id = p.id);   -- v2445: also anyone tied to a tourney player
  perform public._trip_sync_entry(p_trip);
  return n;
end $function$;
