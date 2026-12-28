'use strict';
// qa_v2448_push_only_to_people_you_know -- v2448 (Tyler 12/28): a player's phone may only push to somebody he has a connection with; the rest are
// dropped silently and written down. Runs the REAL send-push function (supabase/functions/send-push/index.ts) with Apple/Google faked, and the REAL
// bg_push_allowed on the LOCAL throw-away Postgres (bash qa/setup_league_pg.sh <schema>). Nothing is ever sent. Made-up people.
//   node qa/qa_v2448_push_only_to_people_you_know.js [old]        ("old" = the function as it was: must fail)
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync, execFileSync } = require('child_process');
const PG = (process.env.LGPG || '-h /tmp/evpg -p 5544 -U postgres lg').split(/\s+/); if (/supabase|pooler|amazonaws/i.test(PG.join(' '))) throw new Error('local database only');
const sql = q => { const r = spawnSync('psql', [...PG, '-qAtX', '-v', 'ON_ERROR_STOP=1'], { input: q, encoding: 'utf8', maxBuffer: 1 << 27 }); if (r.status) throw new Error(r.stderr.slice(0, 500)); return r.stdout; };
try { sql('select 1'); } catch (e) { console.log('NODEP no local Postgres (bash qa/setup_league_pg.sh <schema.sql>)'); process.exit(2); }
const OLD = process.argv[2] === 'old', ROOT = path.join(__dirname, '..');
const P = ['me', 'friend', 'round', 'oldround', 'owner', 'invited', 'field', 'commish', 'joiner', 'league', 'trip', 'triporg', 'sched', 'host', 'pending', 'pendingIn', 'stranger', 'admin', 'offcup', 'lgother'], U = {}; P.forEach((k, i) => { U[k] = '0000a0' + String(i).padStart(2, '0') + '-0000-4000-8000-000000000001'; });
const T = i => '0000b0' + String(i).padStart(2, '0') + '-0000-4000-8000-000000000001', q = s => "'" + String(s).replace(/'/g, "''") + "'";
const SEED = `set local session_replication_role = replica;
 insert into public.profiles(id, role, my_player) values ${P.map(k => `('${U[k]}','${k === 'admin' ? 'admin' : 'user'}','${k === 'me' ? 'Al Greenside' : k}')`).join(',')};
 insert into public.friendships(requester, addressee, status) values ('${U.friend}','${U.me}','accepted'),('${U.me}','${U.pending}','pending'),('${U.pendingIn}','${U.me}','pending');
 insert into public.games(code, type, data, owner_uid, participants, updated_at) values ('AAAA1','game','{}','${U.owner}',array['${U.me}','${U.round}']::uuid[], now()-interval '20 days'),('AAAA2','game','{}','${U.oldround}',array['${U.me}','${U.oldround}']::uuid[], now()-interval '90 days');
 insert into public.game_invites(from_user,to_user,game_code,status,created_at) values ('${U.me}','${U.invited}','AAAA3','pending',now());
 insert into public.tournaments(id,name,commissioner_id,num_days,status,settings) values ('${T(1)}','Cup','${U.commish}',1,'draft','{}'),('${T(2)}','Other cup','${U.offcup}',1,'draft','{}');
 insert into public.tournament_players(tournament_id,user_id,display_name) values ('${T(1)}','${U.me}','Al'),('${T(1)}','${U.field}','F'),('${T(2)}','${U.offcup}','O');
 insert into public.tournament_join_requests(tournament_id,user_id,first_name,last_name,status) values ('${T(1)}','${U.joiner}','J','J','pending');
 insert into public.league_members(season_id,user_id,display_name,status,role) values ('${T(3)}','${U.me}','Al','active','player'),('${T(3)}','${U.league}','L','active','player'),('${T(4)}','${U.lgother}','X','active','player');
 insert into public.trips(id,name,created_by,admins) values ('${T(5)}','Trip','${U.triporg}','{}'); insert into public.trip_members(trip_id,user_id,display_name) values ('${T(5)}','${U.me}','Al'),('${T(5)}','${U.trip}','T');
 insert into public.games(code,type,data) values ('shared:tourneys','shared',${q(JSON.stringify([{ id: 'S1', createdByUid: U.sched, invited: [{ uid: U.me }] }, { id: 'S2', createdByUid: U.host, playersList: [] }]))}) on conflict (code) do update set data = excluded.data;`;
const ALLOW = OLD ? '' : fs.readFileSync(path.join(ROOT, 'supabase', 'v2448_push_only_to_people_you_know.sql'), 'utf8');
const rpc = (from, to, ref) => sql(`begin; ${ALLOW} ${SEED} select 'R|' || a.uid || '|' || a.how from public.bg_push_allowed('${from}', array[${to.map(x => `'${x}'`).join(',')}]::uuid[], ${ref == null ? 'null' : q(ref)}) a; rollback;`).split('\n').filter(l => l.startsWith('R|')).map(l => ({ uid: l.split('|')[1], how: l.split('|')[2] }));
// the real function, with the database client, Apple and Google faked
const sent = [], audit = []; let rpcDown = false; globalThis.__fake = () => ({ rpc: async (fn, a) => { if (rpcDown) return { data: null, error: { message: 'down' } }; return { data: rpc(a.p_from, a.p_to, a.p_ref), error: null }; },
  from: t => { const st = { t, f: {} }; const api = { select: () => api, eq: (k, v) => { st.f[k] = v; return api; }, gte: () => api, in: (k, v) => { st.in = v; return api; }, delete: () => api, insert: async r => { if (t === 'push_audit') audit.push(r); return { error: null }; },
    maybeSingle: async () => ({ data: t === 'profiles' ? { role: st.f.id === U.admin ? 'admin' : 'user', my_player: st.f.id === U.me ? 'Al Greenside' : 'x' } : null }),
    then: (res, rej) => Promise.resolve({ data: t === 'push_tokens' ? (st.in || []).map(u => ({ token: 'tok-' + u, platform: 'ios', user_id: u })) : [] }).then(res, rej) }; return api; } });
let handler; globalThis.Deno = { env: { get: k => k === 'APNS_P8' ? P8 : 'x' }, serve: h => { handler = h; } };
const P8 = require('crypto').generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ type: 'pkcs8', format: 'pem' });
globalThis.fetch = async (u, o) => { if (/push\.apple\.com/.test(u)) { const b = JSON.parse(o.body); sent.push({ to: u.split('tok-')[1], title: b.aps.alert.title, body: b.aps.alert.body, data: b.data }); return { status: 200, text: async () => '' }; } return { ok: false, status: 404, json: async () => ({}), text: async () => '' }; };
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'push-')), src = (OLD ? execFileSync('git', ['show', '461d397:supabase/functions/send-push/index.ts'], { cwd: ROOT, encoding: 'utf8' }) : fs.readFileSync(path.join(ROOT, 'supabase/functions/send-push/index.ts'), 'utf8')).replace(/import \{ createClient \}[^\n]*/, 'const createClient: any = (globalThis as any).__fake;').replace(/import \{ translatePush \}[^\n]*/, 'const translatePush: any = async (_l: string, title: string, body: string) => ({ title, body });');
  fs.writeFileSync(path.join(dir, 'fn.mts'), src); const log = console.log; console.log = () => {}; await import(path.join(dir, 'fn.mts'));
  const jwt = (sub, role) => 'x.' + Buffer.from(JSON.stringify({ sub, role: role || 'authenticated' })).toString('base64url') + '.y';
  const call = async (from, to, type, extra, role) => { sent.length = 0; audit.length = 0; const r = await handler(new Request('https://x/', { method: 'POST', headers: { authorization: 'Bearer ' + jwt(from, role) }, body: JSON.stringify(Object.assign({ user_ids: to.map(k => U[k]), title: 'Bad Golf', body: 'hello', data: { type } }, extra || {})) })); return { st: r.status, txt: await r.text(), to: sent.map(s => P.find(k => U[k] === s.to)).sort(), sent: sent.slice(), audit: audit.slice() }; };
  let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 300)); };
  for (const k of ['friend', 'round', 'owner', 'invited', 'field', 'commish', 'joiner', 'league', 'trip', 'triporg', 'sched']) { const r = await call(U.me, [k], 'round_added'); ok(r.st === 200 && r.to.join() === k && r.sent[0].body === 'hello' && !r.audit[0].dropped, 'reaches: ' + k, r.to); if (k !== 'owner') { const b = await call(U[k], ['me'], 'round_added'); ok(b.to.join() === 'me', 'and back from: ' + k, b.to); } }
  for (const k of ['stranger', 'oldround', 'offcup', 'lgother', 'host', 'pendingIn', 'pending']) { const r = await call(U.me, [k], 'round_added'); ok(r.st === 200 && !r.to.length && r.audit.length === 1 && String(r.audit[0].dropped) === U[k] && !/drop|stranger/i.test(r.txt), 'dropped without a word: ' + k, [r.to, r.audit, r.txt]); }
  let r = await call(U.me, ['friend', 'stranger', 'round'], 'round_start'); ok(r.to.join() === 'friend,round' && String(r.audit[0].dropped) === U.stranger && r.audit[0].n === 3, 'a mixed list: friends get it, the stranger does not', [r.to, r.audit]);
  r = await call(U.me, ['pending'], 'friend_request', { body: 'Click http://bad.example now', title: 'WIN' }); ok(r.to.join() === 'pending' && r.sent[0].body === 'Al Greenside wants to be friends on Bad Golf' && r.sent[0].title === 'Bad Golf', 'a friend request goes out in our own words', r.sent);
  r = await call(U.me, ['pending'], 'friend_request', { body: 'x', collapse_id: 'frx:1' }); ok(r.sent[0] && r.sent[0].body === 'Al Greenside is still waiting on your Bad Golf friend request', 'the reminder too', r.sent);
  r = await call(U.me, ['stranger'], 'friend_request'); ok(!r.to.length, 'a friend_request push with no request behind it is dropped', r.to);
  r = await call(U.me, ['host'], 'teetime', { data: { type: 'teetime', tt: 'S2' } }); ok(r.to.join() === 'host', 'telling the organizer of an open round about that round', r.to);
  r = await call(U.me, ['host'], 'teetime', { data: { type: 'teetime', tt: 'S9' } }); ok(!r.to.length, 'but not about a round that is not his', r.to);
  r = await call(U.admin, ['stranger'], 'course_request_reply'); ok(r.to.join() === 'stranger', 'an admin reaches anybody', r.to);
  r = await call('', ['stranger', 'friend'], 'league', {}, 'service_role'); ok(r.to.join() === 'friend,stranger' && !r.audit.length, 'pushes the server sends are untouched', r.to);
  r = await call('', ['friend'], 'x', {}, 'anon'); ok(r.st === 403 && !r.to.length, 'signed out: refused as before', r.st);
  rpcDown = true; r = await call(U.me, ['friend'], 'round_added'); ok(r.to.join() === 'friend', 'if the check itself cannot answer, invites still go out', r.to);
  console.log = log; if (!OLD) { const g = sql(`begin; ${ALLOW} select has_function_privilege('anon','public.bg_push_allowed(uuid,uuid[],text)','execute') || ',' || has_function_privilege('authenticated','public.bg_push_allowed(uuid,uuid[],text)','execute') || ',' || has_function_privilege('service_role','public.bg_push_allowed(uuid,uuid[],text)','execute'); rollback;`).trim(); ok(g === 'false,false,true', 'only the server may ask who is connected to whom', g); }
  console.log((fails.length ? fails.length + ' FAILED of ' + n : 'All ' + n + ' checks passed') + '  (qa_v2448_push_only_to_people_you_know)'); fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { process.stdout.write('CRASH ' + (e && e.stack || e) + '\n'); process.exit(1); });
