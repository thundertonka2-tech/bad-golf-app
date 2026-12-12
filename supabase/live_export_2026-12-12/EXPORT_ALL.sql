-- Bad Golf — how to finish the full server export (READ-ONLY queries; nothing here changes the database).
--
-- Why this file exists: the live project has 377 public functions totalling 809 KB of SQL. The QA agent
-- can only read the database through a tool that passes every byte through the conversation, so it copied
-- out the parts this build touches (see the other files in this folder) and recorded a checksum for every
-- function (functions_manifest.psv) — but not all 809 KB of text. Either route below produces the rest.
--
-- ROUTE A (best — one command, gives a complete restorable schema file). Needs the database password
-- from Supabase dashboard > Project Settings > Database:
--     supabase db dump --db-url "postgresql://postgres:<PASSWORD>@db.ojclesuwxhtzvrymqrwg.supabase.co:5432/postgres" \
--         --schema public -f supabase/live_schema_2026-12-12.sql
--     supabase db dump --db-url "..." --role-only -f supabase/live_roles_2026-12-12.sql
--   (pg_dump --schema-only --schema=public does the same.)  Commit both files.
--
-- ROUTE B (no password — Supabase dashboard > SQL editor). Run each query, click the single result cell,
-- copy, and save under the file name given. Each returns ONE text value.

-- B1. every public function and procedure  ->  functions_all.sql   (about 810 KB)
select string_agg(pg_get_functiondef(p.oid) || E';\n', E'\n' order by p.proname, p.oid)
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prokind in ('f','p')
   and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');

-- B2. every policy  ->  policies_all.sql   (165 policies, about 30 KB)
select string_agg(
         format('create policy %I on %I.%I as %s for %s to %s%s%s;',
                policyname, schemaname, tablename, lower(permissive), lower(cmd), array_to_string(roles, ', '),
                case when qual is not null then E'\n  using (' || qual || ')' else '' end,
                case when with_check is not null then E'\n  with check (' || with_check || ')' else '' end),
         E'\n\n' order by schemaname, tablename, cmd, policyname)
  from pg_policies where schemaname in ('public','storage');

-- B3. every trigger  ->  triggers.sql   (already exported in this folder; re-run to refresh)
select string_agg(pg_get_triggerdef(t.oid) || ';', E'\n' order by n.nspname, c.relname, t.tgname)
  from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
 where not t.tgisinternal and n.nspname in ('public','auth','storage')
   and (n.nspname = 'public' or exists (select 1 from pg_proc p join pg_namespace pn on pn.oid = p.pronamespace
                                         where p.oid = t.tgfoid and pn.nspname = 'public'));

-- B4. every cron job  ->  cron_jobs.sql   (already exported in this folder)
select string_agg(format('select cron.schedule(%L, %L, %L);  -- jobid %s active=%s', jobname, schedule, command, jobid, active), E'\n' order by jobid)
  from cron.job;

-- B5. every view  ->  views_all.sql   (8 views)
select string_agg(format('create or replace view public.%I as%s%s', viewname, E'\n', definition), E'\n\n' order by viewname)
  from pg_views where schemaname = 'public';

-- B6. function grants  ->  function_grants.txt
select string_agg(p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')  ' || coalesce(array_to_string(p.proacl::text[], ' ; '), '(default: public may execute)'), E'\n' order by p.proname, p.oid)
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind in ('f','p');

-- B7. the checksum list used for the repo comparison  ->  compare with functions_manifest.psv
--     columns: name | arguments | md5 of the function body | length of the full definition | D = security definer, I = invoker | language
select string_agg(p.proname||'|'||pg_get_function_identity_arguments(p.oid)||'|'||md5(p.prosrc)||'|'||length(pg_get_functiondef(p.oid))||'|'||(case when p.prosecdef then 'D' else 'I' end)||'|'||l.lanname, E'\n' order by p.proname, p.oid)
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace join pg_language l on l.oid=p.prolang
 where n.nspname='public' and p.prokind in ('f','p') and not exists (select 1 from pg_depend d where d.objid=p.oid and d.deptype='e');
