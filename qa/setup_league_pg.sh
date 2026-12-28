#!/usr/bin/env bash
# qa/setup_league_pg.sh <schema.sql>  -- builds the LOCAL throw-away Postgres that qa_v2352_events_league_srv.js talks to
# (socket /tmp/evpg, port 5544, database "lg").  Everything stays on this machine; the live project is never written.
#
#   1. Get a schema-only copy of the live "public" schema (tables, constraints, indexes, functions, views, triggers -- NO rows).
#      With the Supabase SQL tool, run the read-only query in qa/setup_league_pg_dump.sql and join the "s" column into one file,
#      first line "SET check_function_bodies = off;".  Keep that file OUT of the repo (the repo is public).
#   2. bash qa/setup_league_pg.sh /path/to/live_public_schema.sql
#   3. node qa/qa_v2352_events_league_flow.js golf-app.html     (LGPG defaults to: -h /tmp/evpg -p 5544 -U postgres lg)
#
# Re-running drops and rebuilds database "lg".  Stop the server with:  bash qa/setup_league_pg.sh --stop
set -u
DIR=/tmp/evpg; PORT=5544; DATA=$DIR/data
BIN="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)"; [ -n "$BIN" ] || BIN="$(dirname "$(command -v initdb || echo /usr/bin/initdb)")"
asp() { if [ "$(id -u)" = "0" ]; then su postgres -s /bin/bash -c "$*"; else bash -c "$*"; fi; }   # the server refuses to run as root
if [ "${1:-}" = "--stop" ]; then asp "$BIN/pg_ctl -D $DATA stop -m fast"; exit $?; fi
SCHEMA="${1:?usage: setup_league_pg.sh <schema.sql>   (see the notes at the top of this file)}"
[ -f "$SCHEMA" ] || { echo "no such file: $SCHEMA" >&2; exit 2; }
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$DIR"; [ "$(id -u)" = "0" ] && chown postgres "$DIR"
if [ ! -f "$DATA/PG_VERSION" ]; then asp "$BIN/initdb -D $DATA -U postgres -A trust -E UTF8 --locale=C >/dev/null" || exit 1; fi
if ! psql -h "$DIR" -p $PORT -U postgres -qAtX -c 'select 1' postgres >/dev/null 2>&1; then
  asp "$BIN/pg_ctl -D $DATA -o \"-p $PORT -k $DIR -c listen_addresses='' -c fsync=off -c synchronous_commit=off -c full_page_writes=off -c shared_buffers=64MB\" -l $DIR/server.log -w start >/dev/null" || { tail -5 "$DIR/server.log"; exit 1; }
fi
P="psql -h $DIR -p $PORT -U postgres -qX"
$P -c 'DROP DATABASE IF EXISTS lg' -c 'CREATE DATABASE lg' postgres || exit 1
$P -v ON_ERROR_STOP=1 -f "$HERE/setup_league_pg_bootstrap.sql" lg || exit 1
# Three passes: a table whose default calls a function needs the function first, and a function that returns a table type needs
# the table first.  "already exists" on the later passes is expected and not counted.
for pass in 1 2 3; do $P -v ON_ERROR_STOP=0 -f "$SCHEMA" lg > "$DIR/load.log" 2>&1; done
echo "schema loaded: $(grep 'ERROR' "$DIR/load.log" | grep -vc 'already exists\|multiple primary keys') statement(s) did not apply on the last pass (see $DIR/load.log)"
# local-only extra: the test harness empties a "pushes" table between runs (nothing is ever sent from this copy: there is no
# push key in the local vault and net.http_post is a no-op)
$P -c 'create table if not exists public.pushes (id bigserial primary key, user_ids uuid[], title text, body text, data jsonb, at timestamptz default now())' lg
# local-only: the trip-money suite inserts trips for made-up users, so the trip tables' links to the user tables are dropped in this copy
$P -c "do \$\$ declare r record; begin for r in select c.conname, c.conrelid::regclass t from pg_constraint c where c.contype='f' and c.conrelid::regclass::text like 'trip%' and c.confrelid::regclass::text not like 'trip%' loop execute format('alter table %s drop constraint %I', r.t, r.conname); end loop; end \$\$" lg
# qa_v2427_trip_money_app_vs_server.js looks for the server on -h /tmp -p 5544 and writes its SQL to /tmp/pg (PGDATABASE=lg picks this database)
mkdir -p /tmp/pg; ln -sfn $DIR/.s.PGSQL.$PORT /tmp/.s.PGSQL.$PORT; ln -sfn $DIR/.s.PGSQL.$PORT.lock /tmp/.s.PGSQL.$PORT.lock
$P -AtX -c "select 'tables '||(select count(*) from pg_tables where schemaname='public')||', functions '||(select count(*) from pg_proc where pronamespace='public'::regnamespace)||', league functions '||(select count(*) from pg_proc where pronamespace='public'::regnamespace and proname like 'league%')" lg
