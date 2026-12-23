-- v2358 speed (3): event and trip lists open faster.
-- STATUS: applied live 12/23.
-- WHY    The database checks "may this person see it?" again for EVERY row it looks at, with a function call or two each.
--        One name search over tournament_players: 340 rows, 77 ms and 5,338 pages, nearly all of it these checks.
-- CHANGE Ask once per query "which events / trips may I see, which do I run?", then compare each row with that list.
--        Who may see, change, add or delete what stays exactly the same. Only the USING part of these policies changes; no
--        WITH CHECK, no restrictive policy, no other table. trips, tournaments, matches, standings, stay codes and guest links are
--        left alone on purpose (single-row reads, live updates, private codes).
-- PROOF  qa/qa_v2358_speed_access_sql.sh: a local Postgres with the live table, function and policy definitions. Every kind of person
--        x every table x read / change / move / delete / add gives the same rows and the same refusals before and after, and after UNDO.
--        On live data (read only, busiest non-admin player, all of tournament_players): the same 225 rows, 83 ms -> 6 ms, 5,324 -> 360 pages.
--        That test ran the new rule's text as a plain query; the new functions themselves have only run on the local copy.
-- PHONES nothing to change in any build.
-- UNDO   the block at the bottom.
begin;

-- events I run (same rule as tourney_is_commissioner)
create or replace function public.bg_my_tourney_admin_ids() returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  select t.id from public.tournaments t
   where t.commissioner_id = auth.uid()
      or coalesce(t.settings->'admins', '[]'::jsonb) ? (auth.uid())::text
$$;

-- events I may see (same three rules as tourney_is_member)
create or replace function public.bg_my_tourney_ids() returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  with a as materialized (
    select public.bg_my_tourney_admin_ids() as id
    union
    select p.tournament_id from public.tournament_players p where p.user_id = auth.uid()
  ), c as materialized (   -- only the carts of events not on the list yet are looked up, one round each
    select d.tournament_id as tid, tg.game_code
      from public.tournament_days d
      join public.tournament_groups tg on tg.day_id = d.id
     where tg.game_code is not null and not exists (select 1 from a where a.id = d.tournament_id)
  )
  select id from a
  union
  select c.tid
    from c
    cross join lateral (select 1 from public.games g
                         where g.code = c.game_code and g.type = 'game' and g.participants @> array[auth.uid()]
                           and (g.data->'t2'->>'tournamentId') = c.tid::text
                        offset 0) x
$$;

create or replace function public.bg_my_tourney_day_ids(p_admin boolean) returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  select d.id from public.tournament_days d
   where d.tournament_id in (select public.bg_my_tourney_admin_ids() where p_admin union all select public.bg_my_tourney_ids() where not p_admin)
$$;

create or replace function public.bg_my_tourney_group_ids(p_admin boolean) returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  select g.id from public.tournament_groups g where g.day_id in (select public.bg_my_tourney_day_ids(p_admin))
$$;

-- trips I may see (same rules as trip_is_member; whoever runs the event is one of those who may see it)
create or replace function public.bg_my_trip_ids() returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  select t.id from public.trips t
   where t.created_by = auth.uid() or auth.uid() = any (t.admins)
      or t.tournament_id in (select public.bg_my_tourney_ids())
  union
  select m.trip_id from public.trip_members m
   where m.user_id = auth.uid()
$$;

-- each only ever lists the caller's own; signed-out callers get nothing (they need execute so a read stays empty, not an error)
grant execute on function public.bg_my_tourney_admin_ids(), public.bg_my_tourney_ids(), public.bg_my_tourney_day_ids(boolean),
  public.bg_my_tourney_group_ids(boolean), public.bg_my_trip_ids() to anon, authenticated, service_role;

alter policy bg_tp_admin_all   on public.tournament_players using ((select public.bg_is_app_admin()));
alter policy tp_write_commish  on public.tournament_players using (tournament_id in (select public.bg_my_tourney_admin_ids()));
alter policy tp_select         on public.tournament_players using (tournament_id in (select public.bg_my_tourney_ids()) or user_id = (select auth.uid()));
alter policy bg_td_admin_all   on public.tournament_days using ((select public.bg_is_app_admin()));
alter policy td_write          on public.tournament_days using (tournament_id in (select public.bg_my_tourney_admin_ids()));
alter policy td_select         on public.tournament_days using (tournament_id in (select public.bg_my_tourney_ids()));
alter policy bg_tgrp_admin_all on public.tournament_groups using ((select public.bg_is_app_admin()));
alter policy tgrp_write        on public.tournament_groups using (day_id in (select public.bg_my_tourney_day_ids(true)));
alter policy tgrp_select       on public.tournament_groups using (day_id in (select public.bg_my_tourney_day_ids(false)));
alter policy bg_tgm_admin_all  on public.tournament_group_members using ((select public.bg_is_app_admin()));
alter policy tgm_write         on public.tournament_group_members using (group_id in (select public.bg_my_tourney_group_ids(true)));
alter policy tgm_select        on public.tournament_group_members using (group_id in (select public.bg_my_tourney_group_ids(false)));
alter policy trip_members_select  on public.trip_members    using (trip_id in (select public.bg_my_trip_ids()) or (select public.bg_is_app_admin()));
alter policy trip_expenses_select on public.trip_expenses   using (trip_id in (select public.bg_my_trip_ids()) or (select public.bg_is_app_admin()));
alter policy trip_payments_select on public.trip_payments   using (trip_id in (select public.bg_my_trip_ids()) or (select public.bg_is_app_admin()));
alter policy trip_plan_select     on public.trip_plan_items using (trip_id in (select public.bg_my_trip_ids()) or (select public.bg_is_app_admin()));
alter policy trip_stays_select    on public.trip_stays      using (trip_id in (select public.bg_my_trip_ids()) or (select public.bg_is_app_admin()));
commit;

-- UNDO
-- begin;
-- alter policy bg_tp_admin_all   on public.tournament_players using (public.bg_is_app_admin());
-- alter policy tp_write_commish  on public.tournament_players using (public.tourney_is_commissioner(tournament_id));
-- alter policy tp_select         on public.tournament_players using (public.tourney_is_member(tournament_id) or user_id = (select auth.uid()));
-- alter policy bg_td_admin_all   on public.tournament_days using (public.bg_is_app_admin());
-- alter policy td_write          on public.tournament_days using (public.tourney_is_commissioner(tournament_id));
-- alter policy td_select         on public.tournament_days using (public.tourney_is_member(tournament_id));
-- alter policy bg_tgrp_admin_all on public.tournament_groups using (public.bg_is_app_admin());
-- alter policy tgrp_write        on public.tournament_groups using (public.tourney_is_commissioner(public.tourney_day_tid(day_id)));
-- alter policy tgrp_select       on public.tournament_groups using (public.tourney_is_member(public.tourney_day_tid(day_id)));
-- alter policy bg_tgm_admin_all  on public.tournament_group_members using (public.bg_is_app_admin());
-- alter policy tgm_write         on public.tournament_group_members using (public.tourney_is_commissioner(public.tourney_group_tid(group_id)));
-- alter policy tgm_select        on public.tournament_group_members using (public.tourney_is_member(public.tourney_group_tid(group_id)));
-- alter policy trip_members_select  on public.trip_members    using (public.trip_is_member(trip_id) or public.bg_is_app_admin());
-- alter policy trip_expenses_select on public.trip_expenses   using (public.trip_is_member(trip_id) or public.bg_is_app_admin());
-- alter policy trip_payments_select on public.trip_payments   using (public.trip_is_member(trip_id) or public.bg_is_app_admin());
-- alter policy trip_plan_select     on public.trip_plan_items using (public.trip_is_member(trip_id) or public.bg_is_app_admin());
-- alter policy trip_stays_select    on public.trip_stays      using (public.trip_is_member(trip_id) or public.bg_is_app_admin());
-- commit;
