'use strict';
/* qa/real_rules/lib.js (v2479) -- the real app, signed in as an ORDINARY player, on a local copy of the real server rules.
   Every other suite uses a stand-in cloud that accepts whatever it is given, and the two people who look at the live app every day are admins,
   so a save that the server refuses for everybody else was invisible (tourney logos, found 12/30 in the live log).
   Needs: qa/setup_league_pg.sh's Postgres, a database "rls" with the live schema, rules, grants and triggers, and PostgREST on port 3399.
   This repo is public, so the copy of the live rules is NOT in it: it is made fresh from the server before a run (read only). Without it the tests exit 2. Nothing leaves this machine. */
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto'), vm = require('vm'), { execFileSync } = require('child_process');
const M = require('../lib_mobile.js'), REPO = path.resolve(__dirname, '..', '..');
const RR = process.env.RR_DIR || '/home/claude/rr', PR = +(process.env.RR_PORT || 3399), PSQL = (process.env.RR_PG || '-h /tmp/evpg -p 5544 -U postgres rls').split(' ');
const U = { T: '11111111-1111-4111-8111-111111111111', K: '22222222-2222-4222-8222-222222222222', H: '33333333-3333-4333-8333-333333333333', B: '44444444-4444-4444-8444-444444444444', X: '55555555-5555-4555-8555-555555555555' };
const NAMES = { [U.T]: 'IDrive Bombs', [U.K]: 'Kevin Wells', [U.H]: 'Hoon Park', [U.B]: 'Britt Kerbo', [U.X]: 'Sam Outsider' };
function sql(q) { return execFileSync('psql', ['-qAtX', '-v', 'ON_ERROR_STOP=1', ...PSQL], { input: q, encoding: 'utf8', maxBuffer: 1 << 28 }).trim(); }
const lit = v => "'" + String(v).replace(/'/g, "''") + "'";
const b64 = x => Buffer.from(x).toString('base64url');
function jwt(uid) { const s = fs.readFileSync(path.join(RR, 'secret.txt'), 'utf8').trim(), n = Math.floor(Date.now() / 1000);
  const h = b64('{"alg":"HS256","typ":"JWT"}') + '.' + b64(JSON.stringify({ sub: uid, role: 'authenticated', aud: 'authenticated', email: uid.slice(0, 4) + '@test.dev', iat: n, exp: n + 86400, session_id: uid })); return h + '.' + crypto.createHmac('sha256', s).update(h).digest('base64url'); }
const user = uid => ({ id: uid, email: uid.slice(0, 4) + '@test.dev', aud: 'authenticated', role: 'authenticated', user_metadata: { full_name: NAMES[uid], name: NAMES[uid] }, app_metadata: { provider: 'email' }, created_at: '2026-01-01T00:00:00Z' });
const session = uid => ({ access_token: jwt(uid), refresh_token: 'rt-' + uid, expires_in: 86400, expires_at: Math.floor(Date.now() / 1000) + 86400, token_type: 'bearer', user: user(uid) });

/* the usual made-up busy account, straight into the tables (triggers off while it loads) */
function seed(extra) {
  const src = fs.readFileSync(path.join(REPO, 'qa/ui_v2014/fake_supabase.js'), 'utf8');
  const store = {}, w = { localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } }, console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, addEventListener() {}, location: { href: '', search: '', hash: '' } }; w.window = w; vm.createContext(w); vm.runInContext(src, w);
  const DB = w.__fakeDB, uuidRe = /^[0-9a-f-]{36}$/i, map = {};
  const uid = v => { if (v == null || uuidRe.test(v)) return v; if (!map[v]) map[v] = crypto.createHash('md5').update(String(v)).digest('hex').replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12})$/, '$1-$2-4$3-8$4-$5'); return map[v]; };
  const cols = {}; sql("select c.table_name||'|'||c.column_name||'|'||c.data_type||'|'||c.is_generated from information_schema.columns c where table_schema='public'").split('\n').forEach(l => { const [t, c, d, g] = l.split('|'); (cols[t] = cols[t] || {})[c] = g === 'ALWAYS' ? 'GEN' : d; });
  const tabs = sql("select string_agg('public.'||quote_ident(tablename), ',') from pg_tables where schemaname='public'");
  let q = 'set session_replication_role=replica; truncate ' + tabs + ' cascade; delete from auth.users;\n';
  Object.keys(NAMES).forEach(u => { q += 'insert into auth.users(id,email,raw_user_meta_data,created_at,email_confirmed_at) values(' + lit(u) + ',' + lit(u.slice(0, 4) + '@test.dev') + ',' + lit(JSON.stringify({ name: NAMES[u] })) + ",now()-interval '90 days',now());\n"; });
  DB.profiles = (DB.profiles || []).filter(p => NAMES[p.id]); Object.keys(NAMES).forEach(u => { let p = DB.profiles.find(x => x.id === u); if (!p) DB.profiles.push(p = { id: u, display_name: NAMES[u], my_player: NAMES[u] }); p.role = 'user'; p.is_test_user = false; });
  (DB.tournament_days || []).forEach(d => { if (d.status === 'live') d.status = 'active'; });
  if (extra) extra(DB, U, uid);
  const skipped = {};
  Object.keys(DB).forEach(t => { if (!cols[t] || !Array.isArray(DB[t])) { skipped[t] = 1; return; } DB[t].forEach(r => { const ks = Object.keys(r).filter(k => cols[t][k] && cols[t][k] !== 'GEN' && r[k] !== undefined && !(/int/.test(cols[t][k]) && !/interval/.test(cols[t][k]) && r[k] !== null && isNaN(+r[k]))); if (!ks.length) return;
    q += 'insert into public.' + t + '(' + ks.map(k => '"' + k + '"').join(',') + ') values(' + ks.map(k => { const d = cols[t][k]; let v = r[k]; if (v === null) return 'null'; if (/json/.test(d)) return lit(JSON.stringify(v)) + '::jsonb'; if (d === 'ARRAY') return Array.isArray(v) && v.length ? 'array[' + v.map(x => lit(/id|partic/.test(k) ? uid(x) : x)).join(',') + ']' + (/uuid|partic/.test(k) ? '::uuid[]' : '') : "'{}'"; if (d === 'uuid') v = uid(v); return lit(typeof v === 'object' ? JSON.stringify(v) : v); }).join(',') + ') on conflict do nothing;\n'; }); });
  q += "update public.games set type='game' where position(':' in code)=0; set session_replication_role=origin;\nupdate public.games set updated_at=updated_at where position(':' in code)=0;";
  fs.writeFileSync(path.join(RR, 'seed.sql'), q); const er = require('child_process').spawnSync('psql', ['-qAtX', ...PSQL], { input: q, encoding: 'utf8', maxBuffer: 1 << 28 }).stderr.split('\n').filter(l => /ERROR/.test(l)); return { errors: er, DB, skipped: Object.keys(skipped), uid };
}

/* one phone. page.__log = every call to the server; page.__bad = the ones that were refused or failed */
async function phone(browser, base, uid, o) {
  o = o || {}; const vp = o.vp || M.VIEWPORTS.main;
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: true, hasTouch: true, userAgent: M.IOS_UA, serviceWorkers: 'block' });
  const page = await ctx.newPage(); page.__log = []; page.__bad = []; page.__errs = []; page.__fn = []; page.on('pageerror', e => page.__errs.push(String(e && e.stack || e).slice(0, 500)));
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
  await ctx.route(u => !String(u).startsWith(base) && !/^(data|blob):/.test(String(u)), async r => {
    const q = r.request(), url = new URL(q.url()), js = (b, s) => r.fulfill({ status: s || 200, headers: Object.assign({ 'content-type': 'application/json' }, H), body: JSON.stringify(b) });
    if (/supabase-js/.test(q.url())) return r.fulfill({ status: 200, contentType: 'application/javascript', headers: H, body: fs.readFileSync(path.join(REPO, 'www/lib/supabase.min.js')) });
    if (!/supabase\.co$/.test(url.hostname)) return r.abort();
    if (page.__offline) return r.abort();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    if (url.pathname.startsWith('/auth/v1/')) { if (/\/token/.test(url.pathname)) return js(session(uid)); if (/\/user/.test(url.pathname)) return js(user(uid)); return js({}); }
    if (url.pathname.startsWith('/functions/v1/')) { page.__fn.push([url.pathname, q.postData()]); return js({ ok: true }); }
    if (!url.pathname.startsWith('/rest/v1/')) return js({}, url.pathname.startsWith('/realtime') ? 401 : 200);
    const h = Object.assign({}, q.headers()); delete h.host; delete h['content-length']; delete h['accept-encoding']; if (!/^Bearer ey/.test(h.authorization || '') || h.authorization === 'Bearer ' + (h.apikey || '')) delete h.authorization;
    const body = q.postDataBuffer();
    const res = await new Promise((ok, no) => { const x = http.request({ host: '127.0.0.1', port: PR, path: url.pathname.slice(8) + url.search, method: q.method(), headers: Object.assign(h, body ? { 'content-length': body.length } : {}) }, y => { const c = []; y.on('data', d => c.push(d)); y.on('end', () => ok({ s: y.statusCode, h: y.headers, b: Buffer.concat(c) })); }); x.on('error', no); if (body) x.write(body); x.end(); }).catch(e => ({ s: 599, h: {}, b: Buffer.from(String(e)) }));
    const e = { m: q.method(), p: url.pathname.slice(8), q: decodeURIComponent(url.search).slice(0, 200), s: res.s, in: body ? body.toString('utf8').slice(0, 600) : '', out: res.b.toString('utf8').slice(0, 500), t: Date.now() };
    page.__log.push(e); if (res.s >= 400 || (/^\/rpc/.test(e.p) && /"ok"\s*:\s*false/.test(e.out))) page.__bad.push(e);
    const oh = Object.assign({}, res.h, H); delete oh['transfer-encoding']; delete oh['content-length'];
    try { await r.fulfill({ status: res.s, headers: oh, body: res.b }); } catch (x) {}
  });
  await page.addInitScript(([s, name, uid, o]) => { try {
    if (!sessionStorage.getItem('__qa')) { sessionStorage.setItem('__qa', '1');
      const L = { 'sb-ojclesuwxhtzvrymqrwg-auth-token': s, 'golf:has-signed-in': '1', 'golf:me-name': name, 'golf:me-name-uid': uid, 'golf:auth-uid-last': uid, 'golf:welcome-seen-v1': '1', 'golf:getstarted-seen-v1': '1', 'golf:pro-badge-seen-v1': '1', 'golf:my-home-course': JSON.stringify({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club', city: 'Heath', st: 'TX' }) };
      Object.keys(L).forEach(k => { if (!o.fresh || /auth-token/.test(k)) localStorage.setItem(k, L[k]); }); Object.keys(o.ls || {}).forEach(k => localStorage.setItem(k, o.ls[k])); }
    const geo = { getCurrentPosition: (ok, er) => setTimeout(() => er && er({ code: 1, message: 'qa' }), 10), watchPosition: () => 1, clearWatch() {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true });
    window.alert = m => (window.__dlg = window.__dlg || []).push(String(m)); window.confirm = m => { (window.__dlg = window.__dlg || []).push(String(m)); return true; }; window.prompt = () => null; window.open = u => { (window.__opened = window.__opened || []).push(String(u)); return null; };
  } catch (e) {} }, [JSON.stringify(session(uid)), NAMES[uid], uid, { ls: o.ls || {}, fresh: !!o.fresh }]);
  await page.goto(base + '/golf-app.html' + (o.query || ''), { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', null, { timeout: 90000 }).catch(() => {});
  await M.sleep(o.settle || 3500); return page;
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4': 'video/mp4' };
function startServer(html) { const HTML = path.resolve(html); return new Promise(ok => { const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);   // the app's REAL supabase library, not the stand-in
  let f = u === '/golf-app.html' ? HTML : path.join(REPO, u); if (!f.startsWith(REPO) && f !== HTML) { r.writeHead(403); return r.end(); } if (!fs.existsSync(f)) f = path.join(REPO, 'www', u);
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' }); r.end(b); }); }); srv.listen(0, '127.0.0.1', () => ok({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }
const show = l => l.map(e => e.s + ' ' + e.m + ' ' + e.p + ' ' + e.q + '\n      in  ' + e.in.slice(0, 260) + '\n      out ' + e.out.slice(0, 260)).join('\n');
module.exports = { U, NAMES, sql, lit, seed, phone, show, sleep: M.sleep, launch: M.launch, startServer, jwt };
