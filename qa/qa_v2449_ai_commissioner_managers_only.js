'use strict';
// qa_v2449_ai_commissioner_managers_only -- v2449 (Tyler 12/28): the AI commissioner helper answers only people who run a tournament (or an app admin).
// Runs the REAL function with the database client and the AI service faked. Nothing leaves this machine.   node qa/qa_v2449_ai_commissioner_managers_only.js [other index.ts]
const fs = require('fs'), path = require('path'), os = require('os');
const FILE = process.argv[2] && /\.ts$/.test(process.argv[2]) ? process.argv[2] : path.join(__dirname, '..', 'supabase/functions/ai-commissioner/index.ts');
const U = i => '0000c0' + String(i).padStart(2, '0') + '-0000-4000-8000-000000000001', OWN = U(1), ADM = U(2), APP = U(3), PLAYER = U(4), T = [{ id: 't1', commissioner_id: OWN, settings: { admins: [ADM], players: [PLAYER] } }];
let asked = 0, audit = [], down = false, handler;
globalThis.__fake = () => ({ from: t => { const f = {}; const run = () => { if (down) throw new Error('down');
  if (t === 'tournaments') return T.filter(x => (!('commissioner_id' in f) || x.commissioner_id === f.commissioner_id) && (!f.__c || f.__c.admins.every(a => x.settings.admins.includes(a))));
  if (t === 'profiles') return [{ role: f.id === APP ? 'admin' : 'user' }]; return audit.filter(a => a.caller === f.caller); };
  const api = { select: () => api, eq: (k, v) => { f[k] = v; return api; }, contains: (k, v) => { f.__c = v; return api; }, gte: () => api, limit: () => api, insert: async r => { audit.push(r); return {}; }, then: (a, b) => { try { return Promise.resolve({ data: run() }).then(a, b); } catch (e) { return Promise.reject(e).then(a, b); } } }; return api; } });
globalThis.Deno = { env: { get: () => 'x' }, serve: h => { handler = h; } };
globalThis.fetch = async () => { asked++; return { ok: true, json: async () => ({ content: [{ type: 'tool_use', name: 'plan', input: { actions: [{ type: 'swap', a: 'A', b: 'B' }] } }] }) }; };
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aic-')), src = fs.readFileSync(FILE, 'utf8').replace(/import \{ createClient \} from "[^"]+";/, 'const createClient = (globalThis as any).__fake;');
  fs.writeFileSync(path.join(dir, 'fn.mts'), src); const log = console.log; console.log = () => {}; await import(path.join(dir, 'fn.mts')); let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d)); };
  const call = async (sub, role) => { asked = 0; const r = await handler(new Request('https://x/', { method: 'POST', headers: { authorization: 'Bearer x.' + Buffer.from(JSON.stringify({ sub, role: role || 'authenticated' })).toString('base64url') + '.y' }, body: JSON.stringify({ text: 'swap A and B', ctx: { name: 'Cup' } }) })); return { st: r.status, b: await r.json(), asked }; };
  for (const [who, name] of [[OWN, 'commissioner'], [ADM, 'tournament admin'], [APP, 'app admin']]) { const r = await call(who); ok(r.st === 200 && r.asked === 1 && r.b.actions && r.b.actions.length === 1, 'the ' + name + ' gets an answer in the same shape', r); }
  let r = await call(PLAYER); ok(r.st === 403 && r.b.error === 'not_manager' && !r.b.actions && r.asked === 0, 'a player who runs nothing is refused before the AI is asked', r);
  r = await call('', 'anon'); ok(r.st === 403 && r.asked === 0, 'signed out: refused', r); r = await call('not-an-id'); ok(r.st === 403 && r.asked === 0, 'a made-up id: refused', r);
  audit = Array.from({ length: 40 }, () => ({ caller: OWN })); r = await call(OWN); ok(r.st === 429 && r.asked === 0, '40 an hour still holds', r); audit = [];
  down = true; r = await call(PLAYER); ok(r.st === 403 && r.asked === 0, 'if the database does not answer, nobody gets through', r);
  console.log = log; console.log((fails.length ? fails.length + ' FAILED of ' + n : 'All ' + n + ' checks passed') + '  (qa_v2449_ai_commissioner_managers_only)'); fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { process.stdout.write('CRASH ' + (e && e.stack || e) + '\n'); process.exit(1); });
