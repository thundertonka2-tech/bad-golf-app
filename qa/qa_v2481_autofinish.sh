#!/bin/bash
# qa_v2481_autofinish.sh -- the server job that finishes a full tourney group after three quiet minutes, on a throwaway local Postgres.   bash qa/qa_v2481_autofinish.sh
set -e; B=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); chmod 777 $D; R="runuser -u postgres --"; cp "$(dirname $0)/../supabase/v2481_autofinish_full_groups.sql" $D/f.sql; chmod 644 $D/f.sql
$R $B/initdb -D $D/pg -A trust >/dev/null; $R $B/pg_ctl -D $D/pg -o "-p 5499 -k $D -c listen_addresses=''" -w -l $D/log start >/dev/null; trap "$R $B/pg_ctl -D $D/pg -m immediate stop >/dev/null; rm -rf $D" EXIT
$R psql -h $D -p 5499 -v ON_ERROR_STOP=1 -q -t <<'S'
create role anon; create role authenticated; create role service_role;
create table games(code text primary key, data jsonb, updated_at timestamptz default now(), type text default 'game'); create table tournaments(id uuid primary key, settings jsonb);
S
$R psql -h $D -p 5499 -v ON_ERROR_STOP=1 -q -f $D/f.sql
$R psql -h $D -p 5499 -v ON_ERROR_STOP=1 -q -t <<'S'
insert into tournaments values ('00000000-0000-0000-0000-000000000001','{}'),('00000000-0000-0000-0000-000000000002','{"canceledDays":[1]}'),('00000000-0000-0000-0000-000000000003','{"canceledDays":["1"]}');
create function mk(p_n int, p_np int default 4, p_x jsonb default '{}', p_t text default '1') returns jsonb language sql as $$
 select jsonb_build_object('t2', jsonb_build_object('tournamentId','00000000-0000-0000-0000-00000000000'||p_t,'day',1), 'pars', (select jsonb_agg(4) from generate_series(1,p_n)), 'startHole', 1, 'games','{}'::jsonb,
  'players',(select jsonb_agg(jsonb_build_object('id','p'||i,'name','P'||i)) from generate_series(1,p_np) i),'scores',(select jsonb_object_agg('p'||i,(select jsonb_agg(5) from generate_series(1,p_n))) from generate_series(1,p_np) i)) || p_x $$;
create function holes(a int, b int, n int default 18) returns jsonb language sql as $$ select jsonb_agg(case when i between a and b then 5 end) from generate_series(1,n) i $$;
create function team(k int, two boolean) returns jsonb language sql as $$ select jsonb_object_agg(i::text, case when two then '{"teamA":4,"teamB":5}'::jsonb else '{"teamA":4}'::jsonb end) from generate_series(1,k) i $$;
create table want(code text primary key, fin boolean, why text);
create function c(p_code text, p_fin boolean, p_why text, p_d jsonb) returns void language plpgsql as $$ begin insert into games(code,data) values(p_code,p_d); insert into want values(p_code,p_fin,p_why); end $$;
select c('FULL',true,'every score in',mk(18)); select c('NINE',true,'nine holes',mk(9)); select c('NINEOF18',false,'9 of 18 in',mk(18)||jsonb_build_object('scores',(select jsonb_object_agg('p'||i,holes(1,9)) from generate_series(1,4) i)));
select c('BLANK',false,'one blank',jsonb_set(mk(18),'{scores,p3,7}','null')); select c('NOROW',false,'a player with no scores',mk(18) #- '{scores,p2}');
select c('LEFT',true,'one left after 12',jsonb_set(mk(18,4,'{"leftRound":{"byId":{"p2":12}}}'),'{scores,p2}',holes(1,12))); select c('LEFTGAP',false,'left after 12 with a blank on 5',jsonb_set(jsonb_set(mk(18,4,'{"leftRound":{"byId":{"p2":12}}}'),'{scores,p2}',holes(1,12)),'{scores,p2,4}','null'));
select c('JOIN',true,'one joined on 5',jsonb_set(mk(18,4,'{"joinedRound":{"byId":{"p4":5}}}'),'{scores,p4}',holes(5,18))); select c('SHOT',true,'shotgun on 10, left after 3',jsonb_set(mk(18,4,'{"startHole":10,"leftRound":{"byId":{"p1":3}}}'),'{scores,p1}',(select jsonb_agg(case when i>=10 or i<=3 then 5 end) from generate_series(1,18) i)));
select c('DONE',false,'already finished',mk(18,4,'{"finishedAt":5}')); select c('REOPEN',false,'reopened',mk(18,4,'{"reopenedAt":5}')); select c('CASUAL',false,'a regular round',mk(18) - 't2'); select c('OFF1',false,'canceled day',mk(18,4,'{}','3')); select c('OFF2',false,'canceled day (as a number)',mk(18,4,'{}','2')); select c('GONE',false,'event deleted',mk(18,4,'{}','9'));
select c('WOLFNO',false,'a Wolf hole with no pick',mk(18,4,'{"games":{"wolf":{}},"wolfData":{"holes":{"1":{"choice":"lone"}}}}')); select c('WOLF',true,'every Wolf pick in',mk(18,4,jsonb_build_object('games','{"wolf":{}}'::jsonb,'wolfData',jsonb_build_object('holes',(select jsonb_object_agg(i::text,'{"choice":"lone"}'::jsonb) from generate_series(1,18) i)))));
select c('SCR4',true,'4-man scramble',mk(18,4,jsonb_build_object('scores','{}'::jsonb,'games','{"scramble":{"teamMode":"4man"}}'::jsonb,'scrambleData',team(18,false)))); select c('SCR2',false,'two-man scramble, one team missing',mk(18,4,jsonb_build_object('scores','{}'::jsonb,'games','{"scramble":{}}'::jsonb,'scrambleData',team(18,false)))); select c('SCR2B',true,'two-man scramble',mk(18,4,jsonb_build_object('scores','{}'::jsonb,'games','{"scramble":{}}'::jsonb,'scrambleData',team(18,true)))); select c('SCR17',false,'scramble through 17',mk(18,4,jsonb_build_object('scores','{}'::jsonb,'games','{"scramble":{"teamMode":"4man"}}'::jsonb,'scrambleData',team(17,false))));
select c('RYDER',true,'Ryder Cup: 6 best ball, 12 team holes',mk(18,4,jsonb_build_object('scores',(select jsonb_object_agg('p'||i,holes(1,6)) from generate_series(1,4) i),'games','{"ryderCup":{}}'::jsonb,'ryderCupData',(select jsonb_object_agg(i::text,'{"teamA":4,"teamB":5}'::jsonb) from generate_series(7,18) i)))); select c('CTP',true,'a closest to the pin nobody answered',mk(18,4,'{"games":{"ctp":{"holes":[4]}}}')); select c('BUSY',false,'a score changed two minutes in',mk(18)); select c('NOISE',true,'only pop-ups and the hole on screen changed',mk(18)); select c('JUNKED',false,'arrays that are not arrays',mk(18,4,'{"scores":[1]}'));
do $$ declare n int; m text; begin
 n := bg_autofinish_full_groups(); if n <> 0 then raise exception 'finished % on the first look', n; end if;
 update bg_autofinish_watch set since = since - interval '2 min'; n := bg_autofinish_full_groups(); if n <> 0 then raise exception 'finished % after two minutes', n; end if;
 update games set data = jsonb_set(data,'{scores,p1,0}','4') where code='BUSY'; update games set data = data || '{"popDone":{"9":1},"groupHole":{"hole":3},"updatedAt":9}', updated_at=now() where code='NOISE';
 perform bg_autofinish_full_groups(); update bg_autofinish_watch set since = since - interval '70 sec'; n := bg_autofinish_full_groups();
 select string_agg(w.code||' ('||w.why||')', ', ') into m from want w join games g using(code) where w.code<>'DONE' and w.fin <> (g.data ? 'finishedAt'); if m is not null then raise exception 'WRONG: %', m; end if;
 if n <> (select count(*) from want where fin) then raise exception 'count %', n; end if;
 if exists(select 1 from games g join want w using(code) where w.fin and (g.data->'t2'->>'autoFinishedAt' is null or g.data->'t2'->>'tournamentId' is null or abs((g.data->>'finishedAt')::numeric/1000 - extract(epoch from now())) > 60)) then raise exception 'stamp'; end if;
 update bg_autofinish_watch set since = since - interval '5 min'; n := bg_autofinish_full_groups(); if n <> 1 or not (select data ? 'finishedAt' from games where code='BUSY') then raise exception 'the busy one finishes once it is quiet: %', n; end if;
 if has_function_privilege('anon','bg_autofinish_full_groups()','execute') or has_function_privilege('authenticated','bg_autofinish_full_groups()','execute') then raise exception 'open to players'; end if;
 raise notice 'PASS % cards', (select count(*) from want); end $$;
S
