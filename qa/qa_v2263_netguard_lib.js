'use strict';
// qa_v2263_netguard_lib.js -- two simulated phones on ONE fake Supabase, with the REAL supabase-js library in the page.
// Why not qa_v2260_flows_supa_lib.js: that fake replaces the whole client, so the app's own fetch wrapper
// (bgOfflineFastFetch -- where the v2263 "line is down" guard lives) is never called. Here the page keeps the real
// lib/supabase.min.js and every request to *.supabase.co is answered by a small PostgREST look-alike that lives in
// this node process, so two browser contexts ("phones") really share one cloud, and the network of each phone can be
// broken separately: reads (GET/HEAD + the two read-only look-ups) and writes (everything else) on their own switch.
// Nothing here touches the live database: all supabase.co traffic is intercepted, anything else is blocked.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const REPO = require('path').resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const U1 = '11111111-1111-4111-8111-111111111111', UK = '22222222-2222-4222-8222-222222222222', UH = '33333333-3333-4333-8333-333333333333', UB = '44444444-4444-4444-8444-444444444444';
const NAMES = ['IDrive Bombs', 'Kevin Wells', 'Hoon Park', 'Britt Kerbo'], UIDS = [U1, UK, UH, UB];
const PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], SIS = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
const TEES = [{ label: 'Blue', slope: 127, rating: 72.2, yards: 6600 }];
const TID = 'aaaaaaaa-0000-4000-8000-000000000001';
const iso = ms => new Date(ms).toISOString();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clone = o => JSON.parse(JSON.stringify(o));

function mkRound(code, now) {
  const players = NAMES.map((n, i) => ({ id: 'p' + i + code, name: n, firstName: n.split(' ')[0], lastName: n.split(' ')[1], hcp: [6, 10, 14, 18][i], rawHcp: [6, 10, 14, 18][i], baseHcp: [6, 10, 14, 18][i], teeLabel: 'Blue', uid: UIDS[i], playsGross: false }));
  const ids = players.map(p => p.id), blank = () => Array.from({ length: 18 }, () => null);
  const scores = {}, putts = {}, fw = {};
  ids.forEach(id => { scores[id] = blank(); putts[id] = blank(); fw[id] = blank(); });
  const P = { participants: ids, participantNames: NAMES.slice() };
  return { code, players, scores, pars: PARS.slice(), sis: SIS.slice(), tees: TEES, holes: 18, hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18 },
    course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', trackPutts: true, puttsData: putts, fairwaysData: fw,
    games: { skins: Object.assign({ mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P), ctp: Object.assign({ value: 5, holes: [4, 17] }, P) },
    ctpData: {}, createdBy: 'IDrive Bombs', createdAt: now - 3600e3, updatedAt: now - 60e3, finishedAt: null, startHole: 1 };
}
function seedDB() {
  const now = Date.now();
  const live = mkRound('NG1QA', now), fin = mkRound('NG2QA', now);
  const recent = g => ({ code: g.code, course: g.course, players: NAMES.join(', '), scoreLine: '', createdBy: g.createdBy, uids: UIDS.slice(), createdAt: g.createdAt, updatedAt: g.updatedAt, finishedAt: null, t2: null, lg: null });
  const roster = NAMES.map((n, i) => ({ name: n, hcp: [6, 10, 14, 18][i], uid: UIDS[i], scoreHistory: [] }));
  const DB = {
    games: [
      { code: 'NG1QA', data: live, updated_at: iso(now - 60e3), type: 'game', owner_uid: U1 },
      { code: 'NG2QA', data: fin, updated_at: iso(now - 60e3), type: 'game', owner_uid: U1 },
      { code: 'recent:' + U1, data: [recent(live), recent(fin)], updated_at: iso(now) }, { code: 'recent:' + UK, data: [recent(live), recent(fin)], updated_at: iso(now) },
      { code: 'roster:' + U1, data: clone(roster), updated_at: iso(now) }, { code: 'roster:' + UK, data: clone(roster), updated_at: iso(now) }
    ],
    profiles: NAMES.map((n, i) => ({ id: UIDS[i], display_name: n, role: i < 2 ? 'admin' : 'user', my_player: n, created_at: iso(now - 400 * 864e5), hcp_index: [6, 10, 14, 18][i], lang: 'en', app_prefs: {}, clubs: [], shots: [] })),
    friendships: [{ id: 'f1', requester: U1, addressee: UK, status: 'accepted', created_at: iso(now - 50 * 864e5) }],
    tournaments: [{ id: TID, name: 'QA Cup', commissioner_id: U1, num_days: 2, team_a_name: 'Bombers', team_b_name: 'Slicers', status: 'active', join_code: 'QACUP1', created_at: iso(now - 5 * 864e5), updated_at: iso(now),
      settings: { type: 'team', coAdmins: [UK], dayCourses: { '1': 'buffalo-creek', '2': 'buffalo-creek' }, dayTees: { '1': 'Blue', '2': 'Blue' }, dayGames: { '1': { skins: { value: 5 } }, '2': { quota: { value: 10 } } }, groupGames: {}, withdrawn: [], pools: { lowNet: 20 } } }],
    tournament_players: NAMES.map((n, i) => ({ id: 'tp' + i, tournament_id: TID, user_id: UIDS[i], display_name: n, team: i < 2 ? 'A' : 'B', handicap: [6, 10, 14, 18][i], claimed: true, created_at: iso(now) })),
    tournament_days: [], tournament_groups: [], tournament_group_members: [], notif_prefs: [], game_invites: [], feedback: []
  };
  return DB;
}

// ---- the PostgREST look-alike --------------------------------------------------------------------------------
function getPath(row, col) { let v = row; for (const k of String(col).split(/->>?/)) { if (v == null) return undefined; v = v[k.trim()]; } return v; }
const likeRe = (p, ci) => new RegExp('^' + String(p).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/[*%]/g, '.*') + '$', ci ? 'i' : '');
function unq(s) { s = String(s); return (s.length > 1 && s[0] === '"' && s[s.length - 1] === '"') ? s.slice(1, -1) : s; }
function testOp(v, op, x) {
  switch (op) {
    case 'eq': return v != null && String(v) === unq(x);
    case 'neq': return String(v) !== unq(x);
    case 'gt': return v != null && String(v) > unq(x); case 'gte': return v != null && String(v) >= unq(x);
    case 'lt': return v != null && String(v) < unq(x); case 'lte': return v != null && String(v) <= unq(x);
    case 'like': return v != null && likeRe(unq(x)).test(String(v)); case 'ilike': return v != null && likeRe(unq(x), true).test(String(v));
    case 'is': return x === 'null' ? v == null : String(v) === x;
    case 'in': return String(x).replace(/^\(|\)$/g, '').split(',').map(unq).indexOf(String(v)) >= 0;
    case 'cs': try { const want = JSON.parse(x.replace(/^\{/, '[').replace(/\}$/, ']')); return Array.isArray(v) && want.every(w => v.map(String).indexOf(String(w)) >= 0); } catch (e) { try { const o = JSON.parse(x); return v && Object.keys(o).every(k => String(v[k]) === String(o[k])); } catch (e2) { return true; } }
    default: return true;
  }
}
function splitTop(s) { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } if (cur) out.push(cur); return out; }
function testExpr(row, e) {   // "col.op.val" | "and(...)" | "or(...)"
  let m = e.match(/^(and|or)\((.*)\)$/); if (m) { const parts = splitTop(m[2]); return m[1] === 'and' ? parts.every(p => testExpr(row, p)) : parts.some(p => testExpr(row, p)); }
  m = e.match(/^(.+?)\.(not\.)?(eq|neq|gt|gte|lt|lte|like|ilike|is|in|cs|cd)\.(.*)$/); if (!m) return true;
  const r = testOp(getPath(row, m[1]), m[3], m[4]); return m[2] ? !r : r;
}
const RESERVED = { select: 1, order: 1, limit: 1, offset: 1, on_conflict: 1, columns: 1 };
function matchRows(rows, q) {
  return rows.filter(row => { for (const [k, v] of q) { if (RESERVED[k]) continue;
      if (k === 'or' || k === 'and') { const parts = splitTop(v.replace(/^\(|\)$/g, '')); if (!(k === 'or' ? parts.some(p => testExpr(row, p)) : parts.every(p => testExpr(row, p)))) return false; continue; }
      const m = v.match(/^(not\.)?(eq|neq|gt|gte|lt|lte|like|ilike|is|in|cs|cd)\.(.*)$/s); if (!m) continue;
      const r = testOp(getPath(row, k), m[2], m[3]); if (m[1] ? r : !r) return false; }
    return true; });
}
function project(rows, sel) {   // whole rows, plus any alias:path / path columns the select names
  if (!sel || sel === '*' || !/:|->/.test(sel)) return rows;
  const cols = splitTop(sel).map(s => s.trim());
  return rows.map(r => { const o = Object.assign({}, r); cols.forEach(c => { const mm = c.match(/^(\w+):(.+)$/); if (mm && !/\(/.test(mm[2])) o[mm[1]] = getPath(r, mm[2]); else if (/->/.test(c)) { const s = c.split(/->>?/); o[s[s.length - 1]] = getPath(r, c); } }); return o; });
}
const PK = { games: 'code', notif_prefs: 'user_id', player_stats: 'user_id', course_gps: 'course_id' };
function makeCloud() {
  const DB = seedDB(); const cloud = { DB, saves: [], rpcFail: {} };
  const RPC = {
    bg_save_game(a) {   // same rules as the fake in qa_v2260_flows_supa_lib.js: compare-and-set on the row stamp; no stamp = plain overwrite
      const row = DB.games.find(r => r.code === a.p_code);
      cloud.saves.push({ code: a.p_code, at: Date.now(), expected: a.p_expected_at, rowAt: row && row.updated_at, by: a.__phone });
      if (row && a.p_expected_at && Date.parse(row.updated_at) !== Date.parse(a.p_expected_at)) return { conflict: true, data: clone(row.data), updated_at: row.updated_at };
      const at = iso(Math.max(Date.now(), row ? Date.parse(row.updated_at) + 1 : 0));
      if (row) { row.data = clone(a.p_data); row.updated_at = at; return { ok: true, data: clone(row.data), updated_at: at, inserted: false }; }
      DB.games.push({ code: a.p_code, data: clone(a.p_data), updated_at: at, type: 'game' }); return { ok: true, data: a.p_data, updated_at: at, inserted: true };
    },
    bg_row_exists(a) { return DB.games.some(r => r.code === (a.p_code || a.code)); },
    bg_profiles_public() { return DB.profiles.map(p => ({ id: p.id, display_name: p.display_name, my_player: p.my_player, hcp_index: p.hcp_index })); }
  };
  const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
  const json = (route, status, body, extra) => route.fulfill({ status, headers: Object.assign({ 'content-type': 'application/json' }, CORS, extra || {}), body: JSON.stringify(body === undefined ? null : body) });
  // phone.net = { reads: 'ok'|'abort'|'hang', writes: 'ok'|'abort'|'hang' }
  cloud.handle = async function (route, phone) {
    const req = route.request(), method = req.method(), url = new URL(req.url());
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const p = url.pathname;
    if (p.startsWith('/auth/v1/')) { if (/\/user$/.test(p)) return json(route, 200, phone.user); if (/\/token/.test(p)) return json(route, 200, phone.session); return json(route, 200, {}); }
    if (!p.startsWith('/rest/v1/')) return route.abort('blockedbyclient');
    const rpcName = (p.match(/^\/rest\/v1\/rpc\/([^/?]+)/) || [])[1];
    const isRead = method === 'GET' || method === 'HEAD' || (method === 'POST' && (rpcName === 'bg_profiles_public' || rpcName === 'bg_friend_round'));   // the SAME split the patch uses
    const mode = isRead ? phone.net.reads : phone.net.writes;
    phone.seen.push({ t: Date.now(), kind: isRead ? 'R' : 'W', m: method, path: p.replace('/rest/v1/', '') + (url.searchParams.get('code') ? '?code=' + url.searchParams.get('code') : ''), mode });
    if (mode === 'hang') return;   // never answered
    if (mode === 'abort') return route.abort('failed');
    let body = null; try { body = req.postDataJSON(); } catch (e) { body = null; }
    const H = req.headers(), prefer = H['prefer'] || '', wantObj = /vnd\.pgrst\.object/.test(H['accept'] || '');
    if (rpcName) {
      if (cloud.rpcFail[rpcName]) return json(route, 404, { code: 'PGRST202', message: 'Could not find the function public.' + rpcName + ' in the schema cache' });
      const f = RPC[rpcName]; if (!f) return json(route, 404, { code: 'PGRST202', message: 'Could not find the function public.' + rpcName + ' in the schema cache' });
      return json(route, 200, f(Object.assign({}, body || {}, { __phone: phone.name })));
    }
    const table = p.replace('/rest/v1/', '').split('/')[0]; const rows = DB[table] || (DB[table] = []); const q = Array.from(url.searchParams.entries());
    const reply = (hit) => { if (wantObj) { if (hit.length !== 1) return json(route, 406, { code: 'PGRST116', details: 'The result contains ' + hit.length + ' rows', message: 'JSON object requested, multiple (or no) rows returned' }); return json(route, 200, hit[0]); } return json(route, 200, hit, { 'content-range': (hit.length ? '0-' + (hit.length - 1) : '*') + '/' + hit.length }); };
    if (method === 'GET' || method === 'HEAD') {
      let hit = matchRows(rows, q).map(clone);
      (url.searchParams.get('order') || '').split(',').filter(Boolean).reverse().forEach(o => { const [c, dir] = o.split('.'); hit.sort((a, b) => { const x = getPath(a, c), y = getPath(b, c); const r = x < y ? -1 : (x > y ? 1 : 0); return dir === 'desc' ? -r : r; }); });
      const off = +(url.searchParams.get('offset') || 0), lim = url.searchParams.get('limit'); const total = hit.length;
      hit = hit.slice(off, lim != null ? off + (+lim) : undefined);
      if (method === 'HEAD') return route.fulfill({ status: 200, headers: Object.assign({ 'content-range': '*/' + total }, CORS) });
      return reply(project(hit, url.searchParams.get('select')));
    }
    if (method === 'POST') {
      const arr = Array.isArray(body) ? body : [body || {}], key = url.searchParams.get('on_conflict') || PK[table] || 'id', upsert = /resolution=merge-duplicates/.test(prefer), out = [];
      arr.forEach(r => { const ex = upsert && r[key] != null ? rows.find(x => String(x[key]) === String(r[key])) : null; if (ex) { Object.assign(ex, clone(r)); out.push(ex); } else { const n = Object.assign({ id: r.id || ('gen-' + Math.random().toString(36).slice(2)), created_at: iso(Date.now()) }, clone(r)); rows.push(n); out.push(n); } });
      cloud.saves.push({ table, op: upsert ? 'upsert' : 'insert', key: out[0] && out[0][key], at: Date.now(), by: phone.name });
      if (/return=representation/.test(prefer)) return wantObj ? json(route, 201, clone(out[0])) : json(route, 201, out.map(clone)); return route.fulfill({ status: 201, headers: CORS });
    }
    if (method === 'PATCH') { const hit = matchRows(rows, q); hit.forEach(r => Object.assign(r, clone(body || {}))); cloud.saves.push({ table, op: 'update', n: hit.length, at: Date.now(), by: phone.name }); if (/return=representation/.test(prefer)) return reply(hit.map(clone)); return route.fulfill({ status: 204, headers: CORS }); }
    if (method === 'DELETE') { const hit = matchRows(rows, q); hit.forEach(r => rows.splice(rows.indexOf(r), 1)); if (/return=representation/.test(prefer)) return reply(hit.map(clone)); return route.fulfill({ status: 204, headers: CORS }); }
    return json(route, 400, { message: 'qa: unsupported' });
  };
  cloud.game = code => (DB.games.find(r => r.code === code) || {}).data;
  cloud.row = code => DB.games.find(r => r.code === code);
  return cloud;
}

function startServer(htmlFile) {
  const HTML = path.resolve(htmlFile);
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (u === '/' || u === '/golf-app.html') { res.writeHead(200, { 'content-type': MIME['.html'] }); fs.createReadStream(HTML).pipe(res); return; }
      const tryFile = (list) => { if (!list.length) { res.writeHead(404); res.end('nf'); return; } const fp = list[0]; if (!fp.startsWith(REPO)) { res.writeHead(403); res.end(); return; } fs.stat(fp, (e, st) => { if (e || !st.isFile()) return tryFile(list.slice(1)); res.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(fp).pipe(res); }); };
      tryFile([path.join(REPO, u), path.join(REPO, 'www', u)]);   // lib/supabase.min.js is the REAL library
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, base: 'http://127.0.0.1:' + srv.address().port }));
  });
}
const launch = () => chromium.launch({ args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
// who: 0 = IDrive Bombs (U1), 1 = Kevin Wells (UK)
async function newPhone(browser, base, cloud, who, label) {
  const uid = UIDS[who], name = NAMES[who], exp = Math.floor(Date.now() / 1000) + 36000;
  const user = { id: uid, aud: 'authenticated', role: 'authenticated', email: name.split(' ')[0].toLowerCase() + '@test.dev', user_metadata: { full_name: name, name }, app_metadata: { provider: 'email' }, created_at: iso(Date.now() - 400 * 864e5) };
  const session = { access_token: b64u({ alg: 'HS256', typ: 'JWT' }) + '.' + b64u({ sub: uid, role: 'authenticated', aud: 'authenticated', exp, email: user.email }) + '.qa', refresh_token: 'qa-rt', expires_in: 36000, expires_at: exp, token_type: 'bearer', user };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const page = await ctx.newPage();
  const phone = { name: label || name, who, uid, user, session, page, ctx, net: { reads: 'ok', writes: 'ok' }, seen: [], pageerrors: [] };
  page.on('pageerror', e => phone.pageerrors.push(String(e && e.message || e).slice(0, 200)));
  try { await page.routeWebSocket(/.*/, ws => { try { ws.close(); } catch (e) {} }); } catch (e) {}   // live updates down: the phones only have their own saves + the 12 s check
  await ctx.route('**/*', r => { const u = r.request().url();
    if (u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
    if (/supabase\.co\//.test(u)) return cloud.handle(r, phone).catch(() => { try { r.abort(); } catch (e) {} });
    return r.abort('blockedbyclient'); });
  await page.addInitScript(({ uid, name, session }) => {
    try { if (!sessionStorage.getItem('__qa_seeded')) { sessionStorage.setItem('__qa_seeded', '1');
        localStorage.setItem('sb-ojclesuwxhtzvrymqrwg-auth-token', JSON.stringify(session));
        localStorage.setItem('golf:has-signed-in', '1'); localStorage.setItem('golf:me-name', name); localStorage.setItem('golf:me-name-uid', uid); localStorage.setItem('golf:auth-uid-last', uid);
        ['welcome-seen-v1', 'getstarted-seen-v1', 'pro-badge-seen-v1', 'photo-onboard-seen-v1', 'homecourse-onboard-seen-v1'].forEach(k => localStorage.setItem('golf:' + k, '1'));
        localStorage.setItem('golf:my-home-course', JSON.stringify({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club', city: 'Heath', st: 'TX' })); } } catch (e) {}
    try { const geo = { getCurrentPosition: (ok, err) => setTimeout(() => err && err({ code: 1, message: 'qa: denied' }), 10), watchPosition: (ok, err) => { setTimeout(() => err && err({ code: 1, message: 'qa: denied' }), 10); return 1; }, clearWatch: () => {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true }); } catch (e) {}
    window.alert = function () {}; window.confirm = function () { return true; }; window.prompt = function () { return null; }; window.open = function () { return null; };
  }, { uid, name, session });
  await page.goto(base + '/golf-app.html', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', null, { timeout: 60000 }).catch(() => {});
  await sleep(3000);
  await page.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); });
  phone.ev = (fn, arg) => page.evaluate(fn, arg);
  phone.signedIn = () => page.evaluate(() => ({ in: typeof isSignedIn === 'function' && isSignedIn(), uid: (typeof _authUser !== 'undefined' && _authUser) ? _authUser.id : null, online: typeof supaOnline !== 'undefined' ? supaOnline : null, patched: /_bgNetGuard/.test(String(document.documentElement.innerHTML.length ? '' : '')) }));
  phone.openRound = async (code) => { await page.evaluate(async (code) => { await openRecent({ code }); }, code); await sleep(3500);
    await page.evaluate(() => { try { const d = document.getElementById('gps-denied-panel'); if (d) d.style.display = 'none'; if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('score'); }); await sleep(800); };
  // one hole for one or more players, entered the way the score screen does it (cell stamps + touch marks), then the app's own save
  phone.score = (cells, extra) => page.evaluate(async ([cells, extra]) => { const g = state.game; const mark = (f, pid, i) => { try { _markScoreTouched(f, pid, i, g.code); } catch (e) {} try { _bgStampCell(g, f, pid, i); } catch (e) {} };
    cells.forEach(c => { const [pid, i, v, putts, fw] = c; g.scores[pid][i] = v; mark('scores', pid, i);
      if (putts != null) { if (!g.puttsData[pid]) g.puttsData[pid] = []; g.puttsData[pid][i] = putts; mark('puttsData', pid, i); }
      if (fw != null) { if (!g.fairwaysData) g.fairwaysData = {}; if (!g.fairwaysData[pid]) g.fairwaysData[pid] = []; g.fairwaysData[pid][i] = fw; mark('fairwaysData', pid, i); } });
    if (extra && extra.ctp) { g.ctpData = g.ctpData || {}; g.ctpData[extra.ctp.hole] = { pid: extra.ctp.pid, ft: extra.ctp.ft, in: 0, at: Date.now() }; }
    if (extra && extra.longPutt) g.longPuttData = { pid: extra.longPutt.pid, ft: extra.longPutt.ft, in: 0, at: Date.now() };
    if (extra && extra.finish) g.finishedAt = Date.now();
    const t = performance.now(); const ok = await saveGame(g); return { ok, ms: Math.round(performance.now() - t), dirty: (function () { try { return _dirtyGames().indexOf(g.code) >= 0; } catch (e) { return null; } })() }; }, [cells, extra || null]);
  phone.local = (code) => page.evaluate((code) => { let ls = null; try { ls = JSON.parse(localStorage.getItem('game:' + code)); } catch (e) {} const g = (state.game && state.game.code === code) ? state.game : null; let dirty = null; try { dirty = _dirtyGames().indexOf(code) >= 0; } catch (e) {} return { state: g ? JSON.parse(JSON.stringify(g)) : null, ls, dirty }; }, code);
  phone.guard = () => page.evaluate(() => { const S = window._bgNetGuard; return S ? { has: true, left: Math.max(0, S.until - Date.now()), wasDown: S.wasDown, fails: S.fails, win: S.win } : { has: false }; });
  // "the phone hits a dead spot": two server reads in a row fail. On the patched build that opens the line-is-down window.
  phone.twoFailedReads = async () => { const keep = Object.assign({}, phone.net); phone.net.reads = 'abort'; phone.net.writes = 'abort';
    const r = await page.evaluate(async () => { const t = performance.now(); let e1 = null; try { const r = await Promise.race([supa.from('friendships').select('id'), new Promise(z => setTimeout(() => z({ error: { message: 'qa: gave up waiting' } }), 9000))]); e1 = r && r.error ? String(r.error.message || r.error) : null; } catch (e) { e1 = String(e); } return { ms: Math.round(performance.now() - t), err: e1 }; });
    phone.net.reads = keep.reads; phone.net.writes = keep.writes; return r; };
  phone.poll = (code) => page.evaluate(async (code) => { try { await pollGameOnce(code, true); } catch (e) {} }, code);
  phone.flush = () => page.evaluate(async () => { try { await flushDirtyGames({ force: true }); } catch (e) {} });
  phone.close = async () => { try { await ctx.close(); } catch (e) {} };
  return phone;
}
const isPatched = file => /_bgNetGuard/.test(fs.readFileSync(file, 'utf8'));
const isFixed = file => /_bgNetHold/.test(fs.readFileSync(file, 'utf8'));
module.exports = { startServer, launch, newPhone, makeCloud, sleep, clone, isPatched, isFixed, U1, UK, UH, UB, UIDS, NAMES, TID, PARS };
