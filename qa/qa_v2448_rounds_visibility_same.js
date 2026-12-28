'use strict';
// qa_v2448_rounds_visibility_same -- v2448 (Tyler 12/28): the cheaper "who can see this round" rule shows everybody EXACTLY the rounds the rule
// before it showed (that one is in supabase/UNDO_v2448_rounds_visibility_simpler.sql). LOCAL throw-away Postgres only (bash qa/setup_league_pg.sh
// <schema>), made-up people and rounds with every way in: owner, on the card, league card, tourney (organizer, co-organizer, player, only through a
// group's round), event chat, live + friend, live + invited, live + private, texted guest, finished, old, admin.
//   node qa/qa_v2448_rounds_visibility_same.js
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const PG = (process.env.LGPG || '-h /tmp/evpg -p 5544 -U postgres lg').split(/\s+/); if (/supabase|pooler|amazonaws/i.test(PG.join(' '))) throw new Error('local database only');
const sql = q => { const r = spawnSync('psql', [...PG, '-qAtX', '-v', 'ON_ERROR_STOP=1'], { input: q, encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status) throw new Error(r.stderr.slice(0, 700)); return r.stdout; };
try { sql('select 1'); } catch (e) { console.log('NODEP no local Postgres'); process.exit(2); }
const rd = f => fs.readFileSync(path.join(__dirname, '..', 'supabase', f), 'utf8'), NEW = rd('v2448_rounds_visibility_simpler.sql'), UNDO = rd('UNDO_v2448_rounds_visibility_simpler.sql');
let sd = 5; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = a => a[Math.floor(rnd() * a.length)], q = s => "'" + String(s).replace(/'/g, "''") + "'";
const U = i => '0000c0' + String(i).padStart(2, '0') + '-0000-4000-8000-000000000001', T = i => '0000d0' + String(i).padStart(2, '0') + '-0000-4000-8000-000000000001', N = 24, NT = 8, users = [...Array(N).keys()].map(U);
const rows = []; for (let i = 0; i < 500; i++) { const kind = pick(['plain', 'plain', 'tour', 't2', 'lg', 'chat']), own = pick(users), seats = [...new Set([own, pick(users), pick(users)])].slice(0, 1 + Math.floor(rnd() * 3)); const d = { players: seats.map((u, k) => ({ id: 'p' + k, name: 'P' + k, uid: rnd() < 0.85 ? u : undefined })) }; let code = 'R' + i;
  if (rnd() < 0.5) d.finishedAt = 1; if (rnd() < 0.2) d.private = true; if (kind === 'tour') d.tourneyId = T(Math.floor(rnd() * NT)); if (kind === 't2') d.t2 = { tournamentId: T(Math.floor(rnd() * NT)) }; if (kind === 'lg') d.lg = { members: [{ uid: pick(users) }, { uid: pick(users) }] }; if (kind === 'chat') { if (i > 200) continue; code = 't2chat-' + T(i % NT); if (rows.some(r => r.code === code)) continue; d.players = []; }
  const part = [...new Set(d.players.map(p => p.uid).filter(Boolean).concat(rnd() < 0.3 ? [pick(users)] : []))]; rows.push({ code, d, own: rnd() < 0.9 ? own : null, part, age: pick([0, 0, 0, 3, 40]) }); }
const seed = `set local session_replication_role = replica; delete from public.games; delete from public.tournaments; delete from public.tournament_players; delete from public.tournament_groups; delete from public.tournament_days; delete from public.friendships; delete from public.game_invites; delete from public.outbound_invites;
 insert into auth.users(id, created_at) select ('0000c0'||lpad(i::text,2,'0')||'-0000-4000-8000-000000000001')::uuid, now() - interval '90 days' from generate_series(0,${N - 1}) i on conflict do nothing;
 insert into public.profiles(id, role, my_player) values ${users.map((u, i) => `('${u}','${i === 0 ? 'admin' : 'user'}','Name ${i}')`).join(',')} on conflict (id) do update set role = excluded.role, my_player = excluded.my_player;
 ${rows.map(r => `insert into public.games(code,type,data,owner_uid,participants,updated_at) values (${q(r.code)},'game',${q(JSON.stringify(r.d))},${r.own ? `'${r.own}'` : 'null'},array[${r.part.map(x => `'${x}'`).join(',')}]::uuid[], now() - interval '${r.age} days');`).join('\n')}
 insert into public.games(code,type,data) values ('roster:${U(3)}','roster','{}'),('recent:${U(4)}','recent','[]'),('mytomb:${U(5)}','mytomb','{}'),('shared:tourneys','shared','[]'),('shared:zzz','shared','{}');
 ${[...Array(NT).keys()].map(i => `insert into public.tournaments(id,name,commissioner_id,num_days,status,settings) values ('${T(i)}','T','${U(1 + i)}',1,'draft','{"admins":["${U(9 + i)}"]}'); insert into public.tournament_players(tournament_id,user_id,display_name) values ('${T(i)}','${U(2 + i)}','x'),('${T(i)}','${U((14 + i) % N)}','y'); insert into public.tournament_days(id,tournament_id,day_number) values ('${T(20 + i)}','${T(i)}',1);`).join('\n')}
 ${rows.filter(r => r.d.t2).map((r, k) => `insert into public.tournament_groups(id,day_id,group_number,game_code) values (gen_random_uuid(),'${T(20 + Number(rnd() < 0.8 ? r.d.t2.tournamentId.slice(6, 8) : k % NT))}',${k},${q(r.code)});`).join('\n')}
 ${[...Array(30)].map(() => { const a = pick(users), b = pick(users); return a === b ? '' : `insert into public.friendships(requester,addressee,status) values ('${a}','${b}','${pick(['accepted', 'accepted', 'pending'])}') on conflict do nothing;`; }).join('\n')}
 ${rows.filter(() => rnd() < 0.12).map(r => `insert into public.game_invites(from_user,to_user,game_code,status) values ('${pick(users)}','${pick(users)}',${q(r.code)},'pending');`).join('\n')}
 set local session_replication_role = origin;`;
const out = sql(`begin; ${seed}
 alter table public.games enable row level security; drop policy if exists games_select_auth on public.games; create policy games_select_auth on public.games for select to authenticated using (true); create temp table pol(k text, e text);
 ${UNDO} insert into pol select 'old', qual from pg_policies where tablename='games' and policyname='games_select_auth'; ${NEW} insert into pol select 'new', qual from pg_policies where tablename='games' and policyname='games_select_auth';
 create temp table res(u int, o int, n int, d int, m int, ex text, only_tour int);
 do $do$ declare a int; b int; c int; e text; t int; i int; oo text; nn text; begin select pol.e into oo from pol where k='old'; select pol.e into nn from pol where k='new';
  for i in 0..${N} loop perform set_config('request.jwt.claims', case when i=${N} then '{"role":"authenticated"}' else json_build_object('sub','0000c0'||lpad(i::text,2,'0')||'-0000-4000-8000-000000000001','role','authenticated')::text end, true);
   execute format('select count(*) filter (where o), count(*) filter (where n), count(*) filter (where coalesce(o,false)<>coalesce(n,false)), min(code) filter (where coalesce(o,false)<>coalesce(n,false)) from (select code, (%s) o, (%s) n from public.games games) z', oo, nn) into a,b,c,e;
   select count(*) into t from public.tournaments x where public.tourney_is_member(x.id) <> (x.id = any(public.bg_rls_my_tourneys())); insert into res values (i,a,b,c,t,e,0); end loop; end $do$;
 select 'R|'||u||'|'||o||'|'||n||'|'||d||'|'||m||'|'||coalesce(ex,'') from res order by u;
 select 'G|'||has_function_privilege('anon','public.bg_rls_my_tourneys()','execute'); rollback;`);
const R = out.split('\n').filter(l => l.startsWith('R|')).map(l => l.split('|')); let n = 0; const fails = [], ok = (c, m) => { n++; if (!c) fails.push(m); };
ok(R.length === N + 1, 'every account checked'); R.forEach(r => { ok(r[4] === '0' && r[2] === r[3], 'account ' + r[1] + ' sees a different set: ' + r.join(' ')); ok(r[5] === '0', 'account ' + r[1] + ': the list of his tourneys is not what tourney_is_member says'); });
const seen = R.slice(1, N).map(r => +r[2]); ok(Math.max(...seen) > 60 && new Set(seen).size > 6, 'the made-up rounds really differ from person to person ' + seen); ok(/G\|false/.test(out), 'signed-out visitors cannot call the helper');
console.log((fails.length ? fails.length + ' FAILED of ' + n : 'All ' + n + ' checks passed') + '  (qa_v2448_rounds_visibility_same: ' + rows.length + ' rounds, seen per account ' + Math.min(...seen) + '-' + Math.max(...seen) + ')'); fails.slice(0, 10).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
