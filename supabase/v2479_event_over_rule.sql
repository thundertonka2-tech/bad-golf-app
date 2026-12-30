-- v2479 PROPOSED, NOT APPLIED. An event is over when its last day has passed (in the event's own time zone, not London time), or when nobody still has a group to tee off today.
-- Before: publishing the units on the last morning (or after 6 PM the evening before the last day) closed the whole event.
do $x$
declare d text; a text := $q$     and coalesce((select max(play_date) from public.tournament_days d where d.tournament_id = p_tid), current_date) <= current_date;$q$;
  b text := $q$     and not exists (select 1 from public.tournament_days d                        -- v2479: golf still to be played
                      where d.tournament_id = p_tid and d.play_date >= (now() at time zone public._bg_event_tz(t.settings))::date
                        and not coalesce(t.settings->'canceledDays' ? d.day_number::text, false)
                        and (not exists (select 1 from public.tournament_groups g where g.day_id = d.id)
                             or exists (select 1 from public.tournament_groups g where g.day_id = d.id and g.game_code is null)));$q$;
begin
  d := pg_get_functiondef('public.bg_t2_publish_settled(uuid,jsonb,jsonb)'::regprocedure);
  if position('v2479' in d) > 0 then raise notice 'already applied'; return; end if;
  if length(d) - length(replace(d, a, '')) <> length(a) then raise exception 'bg_t2_publish_settled changed since: not applied'; end if;
  execute replace(d, a, b);
end $x$;
-- UNDO: the same block with a and b swapped.
