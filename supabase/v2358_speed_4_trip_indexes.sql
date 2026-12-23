-- v2358 speed (4): the only three missing foreign-key indexes worth having.
-- STATUS: applied live 12/23.
-- WHY    Taking a player out of a trip makes the database look through every payment (twice) and every expense of every trip.
--        These three tables grow with every trip. Today they hold under 50 rows, so nobody will notice a difference yet.
-- LEFT OUT  the other 12: their tables are nearly empty or do not grow with use (league money / cards / teams, stays, stay codes,
--        guest links, friend declines), or the parent is an account, which is almost never deleted. An index costs a little on every save.
-- UNDO   drop index if exists public.trip_payments_member_idx, public.trip_payments_to_member_idx, public.trip_expenses_paid_by_idx;
create index if not exists trip_payments_member_idx    on public.trip_payments (member_id);
create index if not exists trip_payments_to_member_idx on public.trip_payments (to_member_id) where to_member_id is not null;
create index if not exists trip_expenses_paid_by_idx   on public.trip_expenses (paid_by) where paid_by is not null;
