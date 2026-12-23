#!/bin/bash
# qa/qa_v2352_speed_sql.sh -- the two v2352 speed SQL fixes on a throw-away local Postgres 16 (never the live database).
#   bash qa/qa_v2352_speed_sql.sh        (needs /usr/lib/postgresql/16; run as root or postgres)
set -e; HERE=$(cd "$(dirname "$0")/.." && pwd); B=/usr/lib/postgresql/16/bin; D=$(mktemp -d /tmp/bgpg.XXXX); chmod 777 $D
W="$(id -u postgres 2>/dev/null)"; run() { if [ "$(id -u)" = 0 ]; then setpriv --reuid=postgres --regid=postgres --clear-groups "$@"; else "$@"; fi; }
run $B/initdb -D $D/d -A trust -U postgres >/dev/null; run $B/pg_ctl -D $D/d -o "-k $D -c listen_addresses='' -c timezone=UTC" -w start >/dev/null
trap 'run $B/pg_ctl -D $D/d -m immediate stop >/dev/null; rm -rf $D' EXIT
P() { $B/psql -h $D -U postgres -X -q -v ON_ERROR_STOP=1 "$@"; }
sed -n '/^-- UNDO: the version/,$p' $HERE/supabase/v2352_speed_2_teetime_reminder_fast.sql | sed '1d;s/^-- //;s/^--$//' > $D/old2.sql
awk '/^CREATE OR REPLACE FUNCTION public.bg_set_row_type/{p=1} p{print} p&&/^;$/{exit}' $HERE/supabase/live_export_2026-12-12/functions_games_row_guards.sql > $D/old1.sql
awk 'tolower($0)~/^create or replace function public.bg_t2chat_prune/{p=1} p{print} p&&/^end \$function\$;/{exit}' $HERE/supabase/applied_2026-12-12/04_prune_stamps_and_t2chat.sql > $D/prune.sql
P <<'S'
create schema auth; create role authenticated; create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create function public.is_admin() returns boolean language sql as 'select false';
create table public.games(code text primary key, data jsonb, updated_at timestamptz default now(), type text, owner_uid uuid, participants uuid[] not null default '{}');
create table public.league_seasons(id uuid); create table public.tournament_days(id uuid, tournament_id uuid); create table public.tournament_groups(day_id uuid, game_code text);
create table public.notif_prefs(user_id uuid, teetime_preview boolean); create table public.bg_teetime_notif_log(tt_id text, kind text, primary key (tt_id, kind));
create table public.pushes(a jsonb); create function public._league_push(u uuid[], t text, b text, d jsonb, k text) returns void language sql as $$ insert into pushes values (jsonb_build_object('u', (select jsonb_agg(x order by x) from unnest(u) x), 't', t, 'b', b, 'd', d, 'k', k)) $$;
S
P -f $D/old1.sql; P -f $D/prune.sql; P -f $D/old2.sql
P <<'S'
create trigger trg_bg_set_row_type before insert or update on public.games for each row execute function public.bg_set_row_type();
insert into games(code, data) select 't2chat-' || gen_random_uuid(), jsonb_build_array(jsonb_build_object('ts', 1700000000000, 'm', 'old'), jsonb_build_object('ts', 'x', 'm', 'no time')) from generate_series(1, 5);
insert into games(code, data, participants) values ('ROUND1', '{}', array['00000000-0000-4000-8000-000000000001'::uuid]);
-- tee times every 2 h 20 min for 5 days each side of now, in several zones, plus bad dates, times and zones
insert into games(code, data) select 'shared:tourneys', jsonb_agg(jsonb_build_object('type', 'teetime', 'id', 'tt' || row_number, 'date', to_char(l, 'YYYY-MM-DD'), 'time', to_char(l, 'HH24:MI'), 'tz', z, 'courseId', 'c', 'course', 'X', 'createdByUid', '00000000-0000-4000-8000-000000000001', 'left', '{}'::jsonb))
  || '[{"type":"teetime","id":"b1","date":"2026-02-31","courseId":"c"},{"type":"teetime","id":"b2","date":"9999-99-99","courseId":"c"},{"type":"teetime","id":"b3","date":"","courseId":"c"},{"type":"round","id":"b4"}]'::jsonb
  from (select row_number() over (), l, z from (select (g at time zone zz.r) l, zz.z from generate_series(now() - interval '5 days', now() + interval '5 days', interval '2 hours 20 minutes') g,
    (values ('America/Chicago', 'America/Chicago'), ('Pacific/Kiritimati', 'Pacific/Kiritimati'), ('Pacific/Midway', 'Pacific/Midway'), ('Asia/Tokyo', 'Asia/Tokyo'), ('', 'America/Chicago'), ('Not/AZone', 'America/Chicago')) zz(z, r)) q) s;
create function t_err(q text) returns text language plpgsql as $$ begin execute q; return 'ok'; exception when others then return sqlstate; end $$;
S
A1=$(P -At -c "select t_err('select bg_t2chat_prune(5,false)')")
P -c "alter table games disable trigger all" ; T0=$(date +%s%N); P -At -c "begin; select bg_teetime_preview_reminders(); create table r_old as select a from pushes; truncate pushes, bg_teetime_notif_log; commit" >/dev/null; T1=$(date +%s%N); P -c "alter table games enable trigger all"
P -f $HERE/supabase/v2352_speed_1_chat_cleanup_fix.sql; P -f $HERE/supabase/v2352_speed_2_teetime_reminder_fast.sql
T2=$(date +%s%N); P -At -c "select bg_teetime_preview_reminders()" >/dev/null; T3=$(date +%s%N)
R=$(P -At <<'S'
select (select count(*) from r_old) > 0 and not exists ((select a from r_old except select a from pushes) union all (select a from pushes except select a from r_old));
select (bg_t2chat_prune(5, false)->>'messages_removed') = '5';
select (select bool_and(jsonb_array_length(data) = 1 and participants = '{}') from games where code like 't2chat-%');
update games set data = '{"a":1}' where code = 'ROUND1'; select participants = array['00000000-0000-4000-8000-000000000001'::uuid] from games where code = 'ROUND1';
set t.uid = '00000000-0000-4000-8000-000000000002'; update games set data = '{"a":2}', participants = '{}' where code = 'ROUND1'; select cardinality(participants) = 2 from games where code = 'ROUND1';
S
)
N=$(P -At -c "select count(*) from r_old"); echo "chat clean-up before: $A1 (23502 = the live failure); reminders compared: $N; old $(( (T1-T0)/1000000 )) ms, new $(( (T3-T2)/1000000 )) ms; checks: $(echo $R)"
[ "$A1" = 23502 ] && [ "$(echo $R)" = "t t t t t" ] && echo "PASS 6/6 qa_v2352_speed_sql" || { echo "FAIL qa_v2352_speed_sql"; exit 1; }
