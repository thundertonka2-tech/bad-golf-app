-- v2335 (12/21/2026) -- APPLIED 12/21/2026 as migration v2335_grants_trip_guards_tv_pools_confirmation (Tyler: yes).
-- 1. "Declined" friend requests never grey out: the app is not allowed to read its own table (about 120 errors a day).
grant select on public.friend_declines to authenticated;
-- 2. A trip's guest links: the app may read who opened them, never the secret part.
grant select (member_id, trip_id, last_seen) on public.trip_guest_links to authenticated;
-- 3. Trip guards (below).

-- 1) Deleting an account fails when that person added an expense or logged a payment on someone else's trip:
--    the columns are NOT NULL but their foreign keys say ON DELETE SET NULL.
alter table public.trip_expenses alter column created_by drop not null;
alter table public.trip_payments alter column logged_by drop not null;
-- 2) A plain member could insert a confirmed payment to himself (clears his debt) or a minus payment (charges someone else).
drop policy if exists trip_payments_member_guard on public.trip_payments;
create policy trip_payments_member_guard on public.trip_payments as restrictive for insert to authenticated
  with check (public.trip_is_admin(trip_id) or (amount_cents > 0 and member_id is distinct from to_member_id));
drop policy if exists trip_payments_member_guard_upd on public.trip_payments;
create policy trip_payments_member_guard_upd on public.trip_payments as restrictive for update to authenticated
  with check (public.trip_is_admin(trip_id) or (amount_cents > 0 and member_id is distinct from to_member_id));
-- 3) A plain member could save an expense with minus shares (lowers his own share, raises someone else's).
create or replace function public.trip_split_ok(p_split jsonb) returns boolean language sql immutable set search_path to 'public' as $$
  select not exists (select 1 from jsonb_each(case when jsonb_typeof(p_split->'amounts') = 'object' then p_split->'amounts' else '{}'::jsonb end) x
    where jsonb_typeof(x.value) <> 'number' or (x.value)::text::numeric < 0) $$;
drop policy if exists trip_expenses_member_guard on public.trip_expenses;
create policy trip_expenses_member_guard on public.trip_expenses as restrictive for insert to authenticated
  with check (public.trip_is_admin(trip_id) or (amount_cents > 0 and public.trip_split_ok(split) and (split->>'auto') is null));
drop policy if exists trip_expenses_member_guard_upd on public.trip_expenses;
create policy trip_expenses_member_guard_upd on public.trip_expenses as restrictive for update to authenticated
  with check (public.trip_is_admin(trip_id) or (amount_cents > 0 and public.trip_split_ok(split) and (split->>'auto') is null));

-- 4. The TV link and the web event page only receive a short list of the event's settings. Add the games and the all-days
--    pools, so a TV that opens the shared link shows the same pools as the app. (Confirmation numbers are NOT shared.)
do $$ declare d text; n text; begin
  select pg_get_functiondef('public.bg_tv_board(uuid,text)'::regprocedure) into d;
  n := replace(d, '''sponsors'', t.settings->''sponsors'')', '''sponsors'', t.settings->''sponsors'', ''type'', t.settings->''type'', ''dayGames'', t.settings->''dayGames'', ''eventPools'', t.settings->''eventPools'', ''tourneySkins'', t.settings->''tourneySkins'', ''tourneyLongPutt'', t.settings->''tourneyLongPutt'', ''tourneySidePots'', t.settings->''tourneySidePots'', ''tourneyPot'', t.settings->''tourneyPot'', ''tourneyBestBall'', t.settings->''tourneyBestBall'', ''dayHcpRules'', t.settings->''dayHcpRules'', ''hcpRules'', t.settings->''hcpRules'', ''withdrawn'', t.settings->''withdrawn'')');
  if n = d then raise exception 'bg_tv_board: text not found, nothing changed'; end if; execute n;
  select pg_get_functiondef('public.bg_event_page(uuid,text)'::regprocedure) into d;
  n := replace(d, '''tourneyBestBall'']', '''tourneyBestBall'',''eventPools'']');
  if n = d then raise exception 'bg_event_page: text not found, nothing changed'; end if; execute n;
end $$;
-- 5. The trip plan shows a tee time's confirmation number to the trip's members.
do $$ declare d text; n text; begin
  select pg_get_functiondef('public.trip_tee_times(uuid)'::regprocedure) into d;
  n := replace(d, '''n'', g.group_number, ''time'', g.tee_time,', '''n'', g.group_number, ''time'', g.tee_time, ''conf'', coalesce(tt.settings->''teeConf''->''g''->(g.id::text)->>''v'', tt.settings->''teeConf''->''c''->>coalesce(tt.settings->''dayCourses''->(d.day_number::text)->>''id'', tt.settings->''dayCourses''->(d.day_number::text)->>''name'')),');
  if n = d then raise exception 'trip_tee_times: text not found, nothing changed'; end if; execute n;
end $$;
