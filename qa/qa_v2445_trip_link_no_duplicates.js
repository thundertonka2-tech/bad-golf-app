// qa_v2445 -- reported 12/28: "after adding and linking the tourney to the trip it duplicated the people going. One copy for the trip and one
// for the tourney". Runs the server's trip_sync_tourney_members on the LOCAL throw-away Postgres (bash qa/setup_league_pg.sh <schema>),
// never the live database.   node qa/qa_v2445_trip_link_no_duplicates.js [old]     ("old" = check the function as it was: must show the fault)
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const PG = (process.env.LGPG || '-h /tmp/evpg -p 5544 -U postgres lg').split(/\s+/), OLD = process.argv[2] === 'old';
const sql = s => execFileSync('psql', PG.concat(['-qAtX', '-v', 'ON_ERROR_STOP=1', '-c', s]), { encoding: 'utf8' }).trim();
try { sql('select 1'); } catch (e) { console.log('NODEP no local Postgres (bash qa/setup_league_pg.sh <schema.sql>)'); process.exit(2); }
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d)); };
const U = i => '0000000' + i + '-0000-4000-8000-000000000001', TRIP = 'aaaaaaaa-0000-4000-8000-000000000445', TOUR = 'bbbbbbbb-0000-4000-8000-000000000445';
if (!OLD) sql(fs.readFileSync(path.join(__dirname, '..', 'supabase', 'v2445_trip_sync_match_by_name_when_member_has_account.sql'), 'utf8'));
const run = (members, players) => { const out = sql(`begin;
  set local session_replication_role = replica;
  delete from public.trip_members where trip_id='${TRIP}'; delete from public.tournament_players where tournament_id='${TOUR}'; delete from public.trips where id='${TRIP}'; delete from public.tournaments where id='${TOUR}';
  insert into public.tournaments(id, name, commissioner_id, num_days, status, settings) values ('${TOUR}', 'T', '${U(1)}', 1, 'draft', '{}');
  insert into public.trips(id, name, tournament_id, created_by, admins) values ('${TRIP}', 'Trip', '${TOUR}', '${U(1)}', '{}');
  ${members.map((m, i) => `insert into public.trip_members(id, trip_id, user_id, display_name, trip_only, status) values ('cccccccc-0000-4000-8000-0000000000${10 + i}', '${TRIP}', ${m[1] ? `'${U(m[1])}'` : 'null'}, '${m[0]}', ${m[2] !== false}, '${m[3] || 'in'}');`).join('\n')}
  ${players.map((p, i) => `insert into public.tournament_players(id, tournament_id, user_id, display_name) values ('dddddddd-0000-4000-8000-0000000000${10 + i}', '${TOUR}', ${p[1] ? `'${U(p[1])}'` : 'null'}, '${p[0]}');`).join('\n')}
  set local session_replication_role = origin;
  select set_config('request.jwt.claims', '{"sub":"${U(1)}","role":"authenticated"}', true);
  select public.trip_sync_tourney_members('${TRIP}');
  select 'ROWS' || coalesce(json_agg(json_build_object('n', display_name, 'u', user_id is not null, 'tp', (select p.display_name from public.tournament_players p where p.id = m.tp_id), 'only', trip_only, 'st', status) order by created_at, id), '[]') from public.trip_members m where trip_id='${TRIP}';
  rollback;`); return JSON.parse(out.split('\n').find(l => l.startsWith('ROWS')).slice(4)); };
const cnt = (R, name) => R.filter(r => r.n === name && r.st !== 'out').length;
// 1. the reported trip (made-up names): three members with accounts typed into the tourney by name; two with no account on either side; the organizer by account
{ const R = run([['Olly Organizer', 1, false], ['Ben Hart', 2], ['Jon Rivers', 3], ['Bill Marsh', 4], ['Andy Park', 0], ['Lee Grant', 0], ['Bob Stone', 0]], [['Olly Organizer', 1], ['Jon Rivers', 0], ['Bill Marsh', 0], ['Ben Hart', 0], ['Lee Grant', 0], ['Bob Stone', 0]]);
  ok(R.filter(r => r.st !== 'out').length === 7, "Who's going stays 7, nobody twice", R.map(r => r.n));
  ['Ben Hart', 'Jon Rivers', 'Bill Marsh', 'Lee Grant', 'Bob Stone', 'Olly Organizer'].forEach(nm => { const r = R.filter(x => x.n === nm); ok(r.length === 1 && r[0].tp === nm && r[0].only === false, nm + ': one entry, tied to his tourney player, no longer Trip only', r); });
  ok(cnt(R, 'Ben Hart') === 1 && R.find(r => r.n === 'Ben Hart').u === true, 'the entry kept is the one with his account (his payments and room are on it)', R.find(r => r.n === 'Ben Hart'));
  const a = R.find(r => r.n === 'Andy Park'); ok(a && a.tp === null && a.only === true, 'someone not in the tourney stays Trip only', a); }
// 2. two different people share a name: never joined by name
{ const R = run([['Mike Smith', 2]], [['Mike Smith', 0], ['Mike Smith', 0]]); ok(R.length === 3 && R.find(r => r.u).tp === null && R.filter(r => !r.u && r.tp === 'Mike Smith').length === 2, 'two tourney players of that name: not joined, both are added', R); }
{ const R = run([['Mike Smith', 2], ['Mike Smith', 3]], [['Mike Smith', 0]]); ok(R.length === 3 && R.filter(r => r.tp === 'Mike Smith').length === 1 && R.filter(r => r.u && r.tp).length === 0, 'two trip members of that name: not joined', R); }
// 3. accounts on both sides still match by account, whatever the names say; a different account of the same name is a different person
{ const R = run([['Terry O', 2]], [['Terry OCole', 2]]); ok(R.length === 1 && R[0].tp === 'Terry OCole' && R[0].only === false, 'same account, different spelling: one entry', R); }
{ const R = run([['Sam Lee', 2]], [['Sam Lee', 3]]); ok(R.length === 2 && R.filter(r => r.tp === null && r.only).length === 1 && R.filter(r => r.tp === 'Sam Lee' && !r.only).length === 1, 'same name, two different accounts: two people', R); }
// 4. a member who was taken off the trip is not brought back by a name
{ const R = run([['Bob Vale', 2, true, 'out']], [['Bob Vale', 0]]); ok(R.length === 2 && R.find(r => r.st === 'out').tp === null && R.find(r => r.st === 'out').u && R.find(r => r.st === 'in').tp === 'Bob Vale', 'someone taken off the trip is not re-used', R); }
// 5. running it again changes nothing
{ const R1 = run([['Ben Hart', 2], ['Al Fox', 0]], [['Ben Hart', 0], ['Al Fox', 0], ['New Guy', 0]]); ok(R1.length === 3 && cnt(R1, 'New Guy') === 1 && R1.find(r => r.n === 'New Guy').only === false, 'a tourney player who is not on the trip is added once', R1); }
console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + (OLD ? '  (function as it was)' : '') + '\n' + fails.join('\n')); process.exit(fails.length ? 1 : 0);
