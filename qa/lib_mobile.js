'use strict';
/* lib_mobile.js -- shared pieces for the v2260 mobile audit (playwright + fake Supabase).
   Serves ONE html file (any path) as /golf-app.html, every other asset from the repo, and the
   in-memory fake Supabase (qa/ui_v2014/fake_supabase.js + the extra seed below) in place of
   lib/supabase.min.js. No real network: anything not on 127.0.0.1 is aborted. */
const http = require('http');
const fs = require('fs');
const path = require('path');
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require('/opt/npm-tools/node_modules/playwright').chromium; }

function findRepo() {
  const c = [process.env.BG_REPO, path.resolve(__dirname, '..'), path.resolve(__dirname, '..', '..'), '/home/claude/bad-golf-app'].filter(Boolean);
  for (const d of c) { try { if (fs.existsSync(path.join(d, 'qa', 'ui_v2014', 'fake_supabase.js'))) return d; } catch (e) {} }
  throw new Error('repo with qa/ui_v2014/fake_supabase.js not found (set BG_REPO)');
}
const REPO = findRepo();
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webp': 'image/webp' };

/* ---- extra seed, appended to the fake: a realistic busy account ---- */
const SEED_EXTRA = `
;(function () {
  var DB = window.__fakeDB; if (!DB) return;
  var NOW = Date.now(), iso = function (ms) { return new Date(ms).toISOString(); };
  var U1 = '11111111-1111-4111-8111-111111111111', UK = '22222222-2222-4222-8222-222222222222', UH = '33333333-3333-4333-8333-333333333333', UB = '44444444-4444-4444-8444-444444444444';
  var PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], SIS = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
  var TEES = [{ label: 'Blue', slope: 127, rating: 72.2, yards: 6600 }, { label: 'White', slope: 121, rating: 70.1, yards: 6150 }];
  // --- a live casual round: 5 players (two very long names, one guest), six games ---
  var N5 = ['IDrive Bombs', 'Kevin Wells', 'Christopher Montgomery-Fitzgerald', 'Bartholomew Vandersloot', 'Guest Wojciechowski'];
  var U5 = [U1, UK, UH, UB, null], H5 = [6, 10, 14, 22, 31];
  var pl = N5.map(function (n, i) { var s = n.split(' '); return { id: 'm' + i, name: n, firstName: s[0], lastName: s.slice(1).join(' '), hcp: H5[i], rawHcp: H5[i], baseHcp: H5[i], teeLabel: i > 2 ? 'White' : 'Blue', uid: U5[i], guest: i === 4, isGuest: i === 4, playsGross: false }; });
  var ids = pl.map(function (p) { return p.id; });
  var sc = {}, pu = {}; pl.forEach(function (p, i) { var a = [], b = []; for (var h = 0; h < 18; h++) { a.push(h < 11 ? PARS[h] + ((h + i) % 3 === 0 ? 1 : 0) + (i > 2 && h % 4 === 0 ? 2 : 0) - ((h * 7 + i) % 11 === 0 ? 1 : 0) : null); b.push(h < 11 ? 2 : null); } sc[p.id] = a; pu[p.id] = b; });
  var P = { participants: ids.slice(), participantNames: N5.slice() };
  var nI = { value: 10, net: true, format: 'stroke', segments: 'fbo', pair: [N5[0], N5[1]], participants: [ids[0], ids[1]], participantNames: [N5[0], N5[1]] };
  var nJ = { value: 5, net: true, format: 'match', segments: 'fbo', pair: [N5[0], N5[2]], participants: [ids[0], ids[2]], participantNames: [N5[0], N5[2]] };
  var mI = { value: 20, net: true, pair: [N5[0], N5[3]], participants: [ids[0], ids[3]], participantNames: [N5[0], N5[3]] };
  var L5 = { code: 'MOB5QA', players: pl, scores: sc, pars: PARS.slice(), sis: SIS.slice(), tees: TEES, holes: 18, hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18 }, course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', trackPutts: true, puttsData: pu,
    games: { skins: Object.assign({ mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P),
      nassau: Object.assign({}, nI, { instances: [nI, nJ] }), match: Object.assign({}, mI, { instances: [mI] }),
      quota: Object.assign({ mode: 'perpoint', net: true, basis: 'auto', value: 1 }, P),
      banker: Object.assign({ net: false, mode: 'rotation', loserStart: 99, birdieDouble: 'off', defaultBet: 1, order: 'setup' }, P),
      ctp: Object.assign({ value: 5, holes: [4, 8, 12, 17] }, P) },
    bankerData: { holes: {}, picks: {}, bankerOrder: ids.slice() }, ctpData: { '4': { pid: ids[1], ft: 6, in: 2 } },
    createdBy: U1, createdAt: NOW - 2.5 * 3600e3, updatedAt: NOW - 30e3, finishedAt: null, startHole: 1 };
  DB.games.push({ code: 'MOB5QA', data: L5, updated_at: iso(NOW - 30e3), type: 'game', owner_uid: U1 });
  // --- a scheduled round (tomorrow 8:40) ---
  var S1 = JSON.parse(JSON.stringify(L5)); S1.code = 'SCHD1QA'; S1.scores = {}; S1.puttsData = {}; pl.forEach(function (p) { S1.scores[p.id] = new Array(18).fill(null); });
  S1.scheduledAt = NOW + 20 * 3600e3; S1.scheduled = true; S1.teeTime = iso(NOW + 20 * 3600e3); S1.status = 'scheduled'; S1.createdAt = NOW - 3600e3;
  DB.games.push({ code: 'SCHD1QA', data: S1, updated_at: iso(NOW - 3600e3), type: 'game', owner_uid: U1 });
  // --- more finished rounds so Rounds / Stats / handicap have a real list ---
  var rec = DB.games.filter(function (r) { return r.code === 'recent:' + U1; })[0];
  var ros = DB.games.filter(function (r) { return r.code === 'roster:' + U1; })[0];
  var fin = DB.games.filter(function (r) { return r.code === 'FIN1QA'; })[0].data;
  function rr(g) { return { code: g.code, course: g.course, players: g.players.map(function (p) { return p.name; }).join(', '), scoreLine: 'IDrive 76 · Kevin 80', createdBy: U1, uids: g.players.map(function (p) { return p.uid; }).filter(Boolean), createdAt: g.createdAt, updatedAt: g.updatedAt, finishedAt: g.finishedAt, scheduledAt: g.scheduledAt || null, t2: g.t2 || null, lg: null }; }
  rec.data.unshift(rr(S1)); rec.data.unshift(rr(L5));
  var courses = ['Buffalo Creek Golf Club', 'The Tribute Golf Links & Guest House at The Colony', 'Heritage Ranch Golf & Country Club', 'Stevens Park Golf Course', 'Cowboys Golf Club'];
  for (var k = 0; k < 22; k++) {
    var g = JSON.parse(JSON.stringify(fin)); g.code = 'MF' + (100 + k) + 'QA'; g.createdAt = NOW - (14 + k * 6) * 864e5; g.finishedAt = g.createdAt + 4 * 3600e3; g.updatedAt = g.finishedAt; g.course = courses[k % courses.length];
    DB.games.push({ code: g.code, data: g, updated_at: iso(g.finishedAt), type: 'game', owner_uid: U1 }); rec.data.push(rr(g));
    ros.data[0].scoreHistory.push({ gameCode: g.code, date: g.createdAt, course: g.course, gross: 74 + (k * 5) % 13, net: 68 + (k * 5) % 13, holes: 18, pars: PARS, scores: g.scores[g.players[0].id], units: ((k * 7) % 31) - 15 });
  }
  // --- a long friends list with long names ---
  var FN = ['Alexander', 'Maximilian', 'Christopher', 'Bartholomew', 'Jo', 'Al', 'Sebastian', 'Montgomery', 'Dee', 'Nathaniel'], LN = ['Vandersloot-Hernandez', 'Li', 'Wojciechowski', 'Fitzgerald', 'O\\'Shaughnessy', 'Ng', 'Castellanos', 'Featherstonehaugh'];
  for (var f = 0; f < 34; f++) {
    var id = 'f0000000-0000-4000-8000-' + String(1000 + f).padStart(12, '0'), nm = FN[f % FN.length] + ' ' + LN[(f * 3) % LN.length];
    DB.profiles.push({ id: id, display_name: nm, role: 'user', my_player: nm, created_at: iso(NOW - (20 + f) * 864e5), hcp_index: (f * 1.7) % 36 });
    DB.friendships.push({ id: 'fx' + f, requester: f % 2 ? U1 : id, addressee: f % 2 ? id : U1, status: f < 30 ? 'accepted' : 'pending', created_at: iso(NOW - f * 864e5) });
    ros.data.push({ name: nm, hcp: Math.round((f * 1.7) % 36), uid: id, email: null, scoreHistory: [] });
  }
  ros.data.push({ name: 'Guest Wojciechowski', hcp: 31, uid: null, guest: true, email: null, scoreHistory: [] });
  // --- the live tournament gets two more groups (12 players) + a long event name ---
  var TID = 'aaaaaaaa-0000-4000-8000-000000000001', DAY1 = 'dddddddd-0000-4000-8000-000000000001';
  var T = DB.tournaments.filter(function (t) { return t.id === TID; })[0]; if (T) T.name = 'Rockwall Invitational Member-Guest Championship';
  var ev = DB.games.filter(function (r) { return r.code === 'EVT1QA'; })[0].data;
  var XN = ['Sebastian Castellanos', 'Nathaniel Featherstonehaugh', 'Al Ng', 'Jo Li', 'Maximilian Wojciechowski', 'Dee Fitzgerald', 'Montgomery Vandersloot-Hernandez', 'Alexander O\\'Shaughnessy'];
  [2, 3].forEach(function (gn) {
    var gid = 'eeeeeeee-0000-4000-8000-00000000010' + gn, code = 'EVT' + gn + 'QA';
    var g = JSON.parse(JSON.stringify(ev)); g.code = code; g.t2 = { tournamentId: TID, day: 1, groupId: gid, group: gn };
    g.players = g.players.map(function (p, i) { var nm = XN[(gn - 2) * 4 + i], s = nm.split(' '); return Object.assign({}, p, { name: nm, firstName: s[0], lastName: s.slice(1).join(' '), uid: 'f0000000-0000-4000-8000-' + String(2000 + gn * 10 + i).padStart(12, '0') }); });
    g.games = JSON.parse(JSON.stringify(g.games).split('IDrive Bombs').join(XN[(gn - 2) * 4]).split('Kevin Wells').join(XN[(gn - 2) * 4 + 1]).split('Hoon Park').join(XN[(gn - 2) * 4 + 2]).split('Britt Kerbo').join(XN[(gn - 2) * 4 + 3]));
    DB.games.push({ code: code, data: g, updated_at: iso(NOW - 90e3), type: 'game', owner_uid: UK });
    DB.tournament_groups.push({ id: gid, day_id: DAY1, group_number: gn, game_code: code, size: 4, tee_time: gn === 2 ? '08:20' : '08:30', captain: null, created_at: iso(NOW) });
    g.players.forEach(function (p, i) { var tp = 'tpm' + gn + i; DB.tournament_players.push({ id: tp, tournament_id: TID, user_id: p.uid, display_name: p.name, team: i < 2 ? 'A' : 'B', handicap: p.hcp, claimed: true, invite_token: 'tk' + gn + i, created_at: iso(NOW - 4 * 864e5 + i) });
      DB.tournament_group_members.push({ id: 'gmm' + gn + i, group_id: gid, tournament_player_id: tp, team: i < 2 ? 'A' : 'B', slot: i + 1 }); });
  });
  // --- GPS: all 18 holes mapped (tee, fairway target, green) so the rangefinder shows ---
  try { var cg = DB.course_gps[0]; cg.holes = {}; for (var hh = 1; hh <= 18; hh++) { var bx = -96.42 + (hh % 6) * 0.004, by = 32.86 + Math.floor(hh / 6) * 0.004; cg.holes[hh] = { tee: [bx, by], fwc: [bx + 0.0012, by + 0.0010], front: [bx + 0.0023, by + 0.0020], mid: [bx + 0.0024, by + 0.0021], back: [bx + 0.0025, by + 0.0022], src: 'manual' }; } } catch (e) {}
  // --- message board with long posts ---
  try {
    var msgs = []; for (var m = 0; m < 6; m++) msgs.push({ id: 'mb' + m, name: m % 2 ? 'Kevin Wells' : 'Christopher Montgomery-Fitzgerald', txt: m % 3 === 0 ? 'Anybody up for Buffalo Creek Saturday morning? Thinking an 8:40 tee time, skins and a nassau, loser buys lunch at the turn. Let me know by Thursday so I can book it.' : 'In. https://example.com/a-really-long-link-that-should-wrap-and-not-push-the-page-sideways/when/it/is/pasted', at: NOW - (m + 1) * 3600e3, replies: m === 0 ? [{ id: 'rb0', name: 'IDrive Bombs', txt: 'I am in.', at: NOW - 1800e3 }] : [] });
    if (!localStorage.getItem('golf:crew-board')) localStorage.setItem('golf:crew-board', JSON.stringify({ msgs: msgs, deleted: {} }));
    DB.games.push({ code: 'singleton:golf:crew-board', data: { msgs: msgs, deleted: {} }, updated_at: iso(NOW) });
  } catch (e) {}
  // The seeded invite from Kevin is to a round I am already in; the app joins it by itself at launch and opens the map.
  // That is the app working as designed, but an audit needs to start on Home, so the invite is off unless asked for.
  try { if (!localStorage.getItem('__qa_keep_invite')) DB.game_invites = []; } catch (e) {}
  // '__qa_no_live': an account with no round in progress (so "New round" goes straight to setup).
  try { if (localStorage.getItem('__qa_no_live')) { DB.games.forEach(function (r) { if (r.data && r.data.players && !r.data.finishedAt && !r.data.t2 && !r.data.scheduledAt) { r.data.finishedAt = NOW - 3600e3; } }); rec.data.forEach(function (x) { if (!x.finishedAt && !x.t2 && !x.scheduledAt) x.finishedAt = NOW - 3600e3; }); } } catch (e) {}
  window.__qaSeedExtra = true;
})();`;

function startServer(htmlPath) {
  const FAKE = fs.readFileSync(path.join(REPO, 'qa', 'ui_v2014', 'fake_supabase.js'), 'utf8') + SEED_EXTRA;
  const HTML = path.resolve(htmlPath);
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (/\/lib\/supabase\.min\.js$/.test(u)) { res.writeHead(200, { 'content-type': MIME['.js'] }); res.end(FAKE); return; }
      if (u === '/' || u === '/golf-app.html') { res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-store' }); fs.createReadStream(HTML).pipe(res); return; }
      let fp = path.join(REPO, u);
      if (!fp.startsWith(REPO)) { res.writeHead(403); res.end(); return; }
      if (!fs.existsSync(fp) && fs.existsSync(path.join(REPO, 'www', u))) fp = path.join(REPO, 'www', u);
      fs.stat(fp, (err, st) => {
        if (err || !st.isFile()) { res.writeHead(404); res.end('nf'); return; }
        res.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, base: 'http://127.0.0.1:' + srv.address().port }));
  });
}

// BG_BROWSER=webkit: the iPhone's own engine (v2477); otherwise Chromium as before
const launch = () => process.env.BG_BROWSER === 'webkit' ? require('playwright').webkit.launch() : chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });

const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const VIEWPORTS = { small: { width: 320, height: 568, dpr: 2 }, se: { width: 375, height: 667, dpr: 2 }, main: { width: 390, height: 844, dpr: 3 }, large: { width: 430, height: 932, dpr: 3 }, land: { width: 844, height: 390, dpr: 3 }, ipad: { width: 768, height: 1024, dpr: 2 } };

// opts: { signedOut, dark, ls }
async function newPage(browser, base, vp, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: opts.dpr || 1, isMobile: true, hasTouch: true, userAgent: IOS_UA, colorScheme: opts.dark ? 'dark' : 'light' });
  await ctx.route(u => !String(u).startsWith(base) && !/^(data|blob):/.test(String(u)), r => {
    const m = r.request().url().match(/maplibre-gl@[\d.]+\/dist\/(maplibre-gl\.(js|css))$/);   // the map library comes from the repo copy, never the CDN
    if (m) { try { return r.fulfill({ status: 200, contentType: m[2] === 'js' ? 'application/javascript' : 'text/css', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(REPO, 'www', 'lib', m[1])) }); } catch (e) {} }
    return r.abort();
  });
  const page = await ctx.newPage();
  page.__errs = []; page.on('pageerror', e => page.__errs.push(String(e && e.message || e).slice(0, 300)));
  await page.addInitScript((o) => {
    try {
      window.__BG_SIGNED_OUT = !!o.signedOut;
      if (!sessionStorage.getItem('__qa_seeded')) {
        sessionStorage.setItem('__qa_seeded', '1');
        if (!o.signedOut) {
          const L = { 'golf:has-signed-in': '1', 'golf:me-name': 'IDrive Bombs', 'golf:me-name-uid': '11111111-1111-4111-8111-111111111111', 'golf:auth-uid-last': '11111111-1111-4111-8111-111111111111', 'golf:welcome-seen-v1': '1', 'golf:getstarted-seen-v1': '1', 'golf:pro-badge-seen-v1': '1', 'golf:photo-onboard-seen-v1': '1', 'golf:homecourse-onboard-seen-v1': '1', 'golf:push-intro-shown': '1',
            'golf:my-home-course': JSON.stringify({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club', city: 'Heath', st: 'TX' }) };
          Object.keys(L).forEach(k => localStorage.setItem(k, L[k]));
        }
        if (o.dark) { try { localStorage.setItem('bg-theme', 'dark'); } catch (e) {} }
        Object.keys(o.ls || {}).forEach(k => localStorage.setItem(k, o.ls[k]));
      }
    } catch (e) {}
    // location: standing 150 yards short of a green by default; window.__qaGeoDeny = true makes it "denied"
    try { const fix = () => ({ coords: { longitude: -96.42 + 0.0012, latitude: 32.868 + 0.0010, accuracy: 5, altitude: null, heading: null, speed: 0 }, timestamp: Date.now() });
      const go = (ok, err) => setTimeout(() => { if (window.__qaGeoDeny) { err && err({ code: 1, message: 'qa: denied' }); } else { ok && ok(fix()); } }, 10);
      const geo = { getCurrentPosition: go, watchPosition: (ok, err) => { go(ok, err); return 1; }, clearWatch: () => {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true }); } catch (e) {}
    // Fake on-screen keyboard. iOS (and this app's native shell: Keyboard resize "none") never shrinks the page when the
    // keyboard opens; only window.visualViewport gets shorter. window.__qaKb(px) makes visualViewport report that and fires
    // its resize event, exactly what the app's own keyboard code listens to.
    try {
      const real = window.visualViewport; const et = new EventTarget(); let kb = 0;
      const vv = { get width() { return real ? real.width : innerWidth; }, get height() { return (real ? real.height : innerHeight) - kb; }, get offsetTop() { return 0; }, get offsetLeft() { return 0; }, get pageTop() { return scrollY; }, get pageLeft() { return scrollX; }, get scale() { return 1; },
        addEventListener: (t, f, o) => et.addEventListener(t, f, o), removeEventListener: (t, f, o) => et.removeEventListener(t, f, o), dispatchEvent: e => et.dispatchEvent(e) };
      Object.defineProperty(window, 'visualViewport', { get: () => vv, configurable: true });
      window.__qaKb = function (px) { kb = px || 0; et.dispatchEvent(new Event('resize')); et.dispatchEvent(new Event('scroll')); return vv.height; };
    } catch (e) {}
    window.alert = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['alert', String(m)]); };
    window.confirm = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['confirm', String(m)]); return false; };
    window.prompt = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['prompt', String(m)]); return null; };
    window.open = function (u) { (window.__qaOpened = window.__qaOpened || []).push(String(u)); return null; };
    try { navigator.share = function () { return Promise.reject(new Error('qa: no share')); }; } catch (e) {}
  }, { signedOut: !!opts.signedOut, dark: !!opts.dark, ls: opts.ls || {} });
  return page;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function boot(page, base, query) {
  await page.goto(base + '/golf-app.html' + (query || ''), { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', null, { timeout: 60000 }).catch(() => {});
  await sleep(2200);
}
module.exports = { REPO, startServer, launch, newPage, boot, sleep, VIEWPORTS, IOS_UA };
