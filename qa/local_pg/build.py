#!/usr/bin/env python3
"""Builds a LOCAL throwaway Postgres 16 database from structure.json (+ rules.json) -- see README.md. Never point it at the live project.
   python3 qa/local_pg/build.py structure.json --db lg [--rules rules.json] [--nofk] [--host /tmp/evpg_ev] [--port 5546]"""
import argparse, json, subprocess, sys, tempfile
a = argparse.ArgumentParser(); a.add_argument('structure'); a.add_argument('--db', required=True); a.add_argument('--rules'); a.add_argument('--nofk', action='store_true'); a.add_argument('--host', default='/tmp/evpg_ev'); a.add_argument('--port', default='5546'); A = a.parse_args()
if any(x in A.host for x in ('supabase', 'pooler', 'amazonaws')): sys.exit('local database only')
P = ['psql', '-h', A.host, '-p', A.port, '-U', 'postgres', '-q']
def load(raw):
    d = json.loads(raw) if raw.lstrip().startswith(('{', '[')) else None
    if isinstance(d, list): d = d[0]
    return d.get('j', d)
d = load(open(A.structure).read())
PRE = r'''
set check_function_bodies=off;
do $$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
 if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role; end if;
 if not exists(select 1 from pg_roles where rolname='supabase_auth_admin') then create role supabase_auth_admin; end if;
end $$;
create schema if not exists auth; create schema if not exists extensions; create schema if not exists net; create schema if not exists vault; create schema if not exists cron; create schema if not exists storage;
create extension if not exists pgcrypto with schema extensions; create extension if not exists "uuid-ossp" with schema extensions;
create table if not exists auth.users(id uuid primary key default gen_random_uuid(), email text, phone text, raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}', created_at timestamptz default now(), last_sign_in_at timestamptz, email_confirmed_at timestamptz, is_anonymous boolean default false, encrypted_password text);
-- who is signed in: request.jwt.claims (as PostgREST sets it) or qa.uid (the older league tests)
create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(coalesce(nullif(current_setting('qa.uid',true),''), nullif(current_setting('request.jwt.claim.sub',true),''), (nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')),'')::uuid $f$;
create or replace function auth.role() returns text language sql stable as $f$ select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role','authenticated') $f$;
create or replace function auth.jwt() returns jsonb language sql stable as $f$ select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb, jsonb_build_object('sub', current_setting('qa.uid', true), 'role', 'authenticated')) $f$;
create or replace function auth.email() returns text language sql stable as $f$ select nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'email' $f$;
create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $f$ select 0::bigint $f$;
create table if not exists vault.decrypted_secrets (id uuid default gen_random_uuid(), name text, decrypted_secret text);
create table if not exists storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text, owner uuid, metadata jsonb, created_at timestamptz default now());
set search_path=public,extensions;
'''
POST = r'''
-- pushes are written to a table instead of being sent
create table if not exists public.pushes(id bigserial, user_ids uuid[], title text, body text, data jsonb, collapse text, at timestamptz default now());
create or replace function public._league_push(p_user_ids uuid[], p_title text, p_body text, p_data jsonb, p_collapse text) returns bigint language sql as $f$ insert into public.pushes(user_ids,title,body,data,collapse) values(p_user_ids,p_title,p_body,p_data,p_collapse) returning id $f$;
create or replace function public._bg_event_push(p_user_ids uuid[], p_title text, p_body text, p_data jsonb, p_collapse text) returns bigint language sql as $f$ insert into public.pushes(user_ids,title,body,data,collapse) values(p_user_ids,p_title,p_body,p_data,p_collapse) returning id $f$;
'''
sql = PRE + '\n'.join([d.get('seqs') or '', d['tables'], d['cons'], d['idx'], d['funcs'].replace('-- ##FN##', ''), (d.get('views') or '').replace('-- ##V##', ';') + ';', d['trigs'], '' if A.nofk else d['fks']]) + POST
subprocess.run(P + ['-c', "create database %s template template0 encoding 'UTF8' lc_collate 'C' lc_ctype 'C.UTF-8'" % A.db], capture_output=True)
with tempfile.NamedTemporaryFile('w', suffix='.sql', delete=False) as f: f.write(sql)
for i in range(2):   # twice: tables whose defaults call functions, functions that name tables
    r = subprocess.run(P + [A.db, '-f', f.name], capture_output=True, text=True)
left = [l for l in r.stderr.split('\n') if 'ERROR' in l and 'already exists' not in l and 'multiple primary keys' not in l]
if A.rules:
    R = load(open(A.rules).read())
    rs = ["grant usage on schema public, auth, extensions to anon, authenticated;", "revoke all on all tables in schema public from public, anon, authenticated;", "revoke execute on all functions in schema public from public, anon, authenticated;", "grant execute on all functions in schema auth to anon, authenticated;"]
    rs += ["alter table public.%s enable row level security;" % t for t in R['rls']] + R['policies'] + R['tgrants'] + R['fgrants']
    with tempfile.NamedTemporaryFile('w', suffix='.sql', delete=False) as g: g.write('\n'.join(rs))
    r2 = subprocess.run(P + [A.db, '-f', g.name], capture_output=True, text=True); left += [l for l in r2.stderr.split('\n') if 'ERROR' in l]
n = subprocess.run(P + ['-At', A.db, '-c', "select (select count(*) from pg_tables where schemaname='public')||' tables, '||(select count(*) from pg_proc where pronamespace='public'::regnamespace)||' functions, '||(select count(*) from pg_policies where schemaname='public')||' policies'"], capture_output=True, text=True).stdout.strip()
print(A.db + ': ' + n + (', %d load errors' % len(left) if left else '')); [print('  ' + l[:200]) for l in left[:10]]
