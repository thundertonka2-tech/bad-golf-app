-- v2411 (applied 2026-12-25): rides can stay off the trip itinerary and the day-by-day plan
alter table public.trips add column if not exists rides_off boolean not null default false;
