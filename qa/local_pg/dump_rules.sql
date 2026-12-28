-- The live access rules (row-level security, policies, grants): run read-only, keep the one JSON value as rules.json.
select json_build_object(
 'rls',(select json_agg(c.relname) from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r' and c.relrowsecurity),
 'policies',(select json_agg(format('create policy %I on public.%I as %s for %s to %s %s %s;', policyname, tablename, permissive, cmd, array_to_string(roles,','), case when qual is not null then 'using ('||qual||')' else '' end, case when with_check is not null then 'with check ('||with_check||')' else '' end)) from pg_policies where schemaname='public'),
 'tgrants',(select json_agg(format('grant %s on public.%I to %I;', privilege_type, table_name, grantee)) from information_schema.role_table_grants where table_schema='public' and grantee in ('anon','authenticated')),
 'fgrants',(select json_agg(format('grant execute on function %s to %s;', p.oid::regprocedure, r.rolname)) from pg_proc p cross join pg_roles r where p.pronamespace='public'::regnamespace and r.rolname in ('anon','authenticated') and has_function_privilege(r.oid,p.oid,'execute'))) j;
