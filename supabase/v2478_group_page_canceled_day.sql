-- v2478 (12/30/2026): a canceled day with a started card no longer blanks the units on a group's stats page. APPLIED LIVE 12/30/2026.
-- a canceled day is left out of a group stats page, and no longer keeps the whole tourney "not finished"
do $x$ declare d text; a1 text := $q$where d2.tournament_id = t.id and ((g2.game_code$q$; b1 text := $q$where d2.tournament_id = t.id and not coalesce(t.settings->'canceledDays' ? d2.day_number::text, false) and ((g2.game_code$q$;
  a2 text := $q$and t.settings->'canceled' is null$q$; b2 text := $q$and t.settings->'canceled' is null and not coalesce(t.settings->'canceledDays' ? d.day_number::text, false)$q$;
begin d := pg_get_functiondef('public.bg_group_page(text)'::regprocedure); if position('canceledDays' in d) > 0 then raise notice 'already applied'; return; end if;
  if length(d) - length(replace(d, a1, '')) <> length(a1) or length(d) - length(replace(d, a2, '')) <> length(a2) then raise exception 'bg_group_page changed since: not applied'; end if;
  execute replace(replace(d, a1, b1), a2, b2); end $x$;
