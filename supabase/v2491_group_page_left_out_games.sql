-- v2491 (Tyler 1/2/2027): games a group page leaves out (Birdie Bump on Saturday's) were out of the totals but still in the winners and the all-time leaders.
-- The page now never gets them. Undo: swap the two strings back.
do $do$
declare d text := pg_get_functiondef('public.bg_group_page(text)'::regprocedure);
  a text := $q$then us->'g' end, 'gd', case when done and rn = 1 then us->'d' end,$q$;
  b text := $q$then (us->'g') - c.skip end, 'gd', case when done and rn = 1 then (us->'d') - c.skip end,$q$;
begin
  if position(b in d) > 0 then return; end if;
  if position(a in d) = 0 then raise exception 'bg_group_page is not the version expected'; end if;
  execute replace(d, a, b);
end $do$;
