-- v2479 PROPOSED, NOT APPLIED. An organizer who is not an app admin could not save a tourney logo from any build before v2479: the app saves with "insert or replace", and the
-- check on the insert half compared with an empty list. When the row is there, the replace half is checked right after against the real list, so nothing is loosened.
do $x$
declare d text; a text := $q$    if jsonb_typeof(p_new) <> 'object' then return 'must stay a map'; end if;
    for v_k in$q$; b text := $q$    if jsonb_typeof(p_new) <> 'object' then return 'must stay a map'; end if;
    if p_old is null and exists (select 1 from public.games where code = p_code) then return null; end if;   -- v2479: insert half of an upsert; the update half is checked next
    for v_k in$q$;
begin
  d := pg_get_functiondef('public.bg_games_guard_check(text,jsonb,jsonb,uuid)'::regprocedure);
  if position('v2479' in d) > 0 then raise notice 'already applied'; return; end if;
  if length(d) - length(replace(d, a, '')) <> length(a) then raise exception 'bg_games_guard_check changed since: not applied'; end if;
  execute replace(d, a, b);
end $x$;
-- UNDO: the same block with a and b swapped.
