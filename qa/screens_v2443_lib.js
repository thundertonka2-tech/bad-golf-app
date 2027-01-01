'use strict';
/* screens_v2443_lib.js -- the "every screen, every button, on a phone" crawler (overnight full test, v2443).
   Built on the v2260 phone audit (lib_mobile.js + mobile_surfaces.js + mobile_audit_page.js + mobile_allow.js):
     1. opens every surface (the v2260 list + mobile_surfaces_v2443.js),
     2. measures it at six sizes (320x568, 375x667, 390x844, 430x932, sideways 844x390, tablet 820x1180), light and dark,
        plus the house rules in mobile_checks_v2443.js,
     3. taps every button on it once, checks something happened and nothing threw, and that Back closes only the top sheet,
     4. every NEW sheet a tap opens becomes a screen of its own (measured + tapped the same way, to --depth).
   Everything is written as JSON lines to --out, so a crash loses nothing. Nothing live: fake Supabase, no network. */
const fs = require('fs'), path = require('path');
const L = require('./lib_mobile.js');
const BASE = require('./mobile_surfaces.js');
const install = require('./mobile_audit_page.js'), ALLOW = require('./mobile_allow.js'), installX = require('./mobile_checks_v2443.js');

const SIZES = { small: [320, 568], se: [375, 667], main: [390, 844], large: [430, 932], land: [844, 390], tab: [820, 1180] };
const U1 = '11111111-1111-4111-8111-111111111111', UK = '22222222-2222-4222-8222-222222222222', UH = '33333333-3333-4333-8333-333333333333', UB = '44444444-4444-4444-8444-444444444444';

/* trip data: the seed from qa_v2427_trip_screens.js (12 people, 2 stays, 6 expenses, 5 payments, plan, vans), re-keyed to the fake's users */
function tripSeedJs() {
  try {
    const src = fs.readFileSync(path.join(__dirname, 'qa_v2427_trip_screens.js'), 'utf8');
    const a = src.indexOf('const setup = () => page.evaluate(async () => {'); const b = src.indexOf("localStorage.removeItem('bg_tx_view'); await __as('Z');", a);
    if (a < 0 || b < 0) return '';
    const body = src.slice(a + 'const setup = () => page.evaluate(async () => {'.length, b);
    return 'window.__qaSeedTrips = async function () { var __db, __rpc = {}; ' + body + '; var j = JSON.stringify(__db).split(\'"Z"\').join(\'"' + U1 + '"\').split(\'"K"\').join(\'"' + UK + '"\').split(\'"B"\').join(\'"' + UH + '"\').split(\'"J"\').join(\'"' + UB + '"\'); var d = JSON.parse(j); Object.keys(d).forEach(function (k) { window.__fakeDB[k] = d[k]; }); try { BG_TRIPS.at = 0; BG_TRIPS.list = null; await bgTxLoad(true); } catch (e) {} return (window.__fakeDB.trips || []).length; };';
  } catch (e) { return ''; }
}
/* more seed, appended to the fake (after lib_mobile's): role switch, a friend's live round to spectate, a few inbox things */
const SEED_V2443 = `
;(function () {
  var DB = window.__fakeDB; if (!DB) return; var NOW = Date.now(), iso = function (ms) { return new Date(ms).toISOString(); };
  var U1 = '${U1}', UK = '${UK}', UH = '${UH}', UB = '${UB}';
  try {
    var role = localStorage.getItem('__qa_role') || 'admin';
    var me = DB.profiles.filter(function (p) { return p.id === U1; })[0];
    if (role !== 'admin') { me.role = 'user'; }
    if (role === 'player' || role === 'spectator') { DB.tournaments.forEach(function (t) { if (t.commissioner_id === U1) t.commissioner_id = UK; }); DB.leagues.forEach(function (l) { if (l.commissioner_id === U1) l.commissioner_id = UK; }); DB.league_members.forEach(function (m) { if (m.role === 'commissioner') { m.role = 'player'; } }); }
    // a friend's live round I am NOT in (Kevin, Hoon, Britt) -> spectate
    var src = DB.games.filter(function (r) { return r.code === 'MOB5QA'; })[0];
    if (src) { var g = JSON.parse(JSON.stringify(src.data)); g.code = 'SPEC1QA'; g.players = g.players.slice(1, 4); var keep = {}; g.players.forEach(function (p) { keep[p.id] = 1; });
      Object.keys(g.scores).forEach(function (k) { if (!keep[k]) delete g.scores[k]; }); g.createdBy = UK;
      var ids = g.players.map(function (p) { return p.id; }), nms = g.players.map(function (p) { return p.name; });
      g.games = { skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids.slice(), participantNames: nms.slice() }, quota: { mode: 'perpoint', net: true, basis: 'auto', value: 1, participants: ids.slice(), participantNames: nms.slice() } };
      delete g.bankerData; delete g.ctpData;
      DB.games.push({ code: 'SPEC1QA', data: g, updated_at: iso(NOW - 20e3), type: 'game', owner_uid: UK }); }
  } catch (e) { window.__qaSeedErr = String(e); }
  window.__qaSeedV2443 = true;
})();
` + tripSeedJs();

async function startServer(file) { return L.startServer(file); }

/* a page with the fake backend + my extra seed; opts: { signedOut, dark, ls, role, lang, demo, insets } */
async function newPage(browser, base, vp, opts) {
  opts = opts || {}; const ls = Object.assign({}, opts.ls || {});
  if (opts.role) ls.__qa_role = opts.role; if (opts.lang && opts.lang !== 'en') ls.bg_lang = opts.lang; if (opts.cb) ls.bg_colorblind = '1';
  const page = await L.newPage(browser, base, { width: vp[0], height: vp[1] }, { signedOut: !!opts.signedOut, dark: !!opts.dark, ls });
  await page.route('**/lib/supabase.min.js', async route => { try { const r = await route.fetch(); const body = await r.text(); await route.fulfill({ status: 200, contentType: 'application/javascript', body: body + SEED_V2443 + (opts.seed || '') }); } catch (e) { try { await route.continue(); } catch (e2) {} } });
  page.__cons = []; page.on('console', m => { try { if (m.type() !== 'error') return; const t = m.text(); if (/Failed to load resource|net::ERR|ERR_FAILED|ERR_ABORTED|favicon|qa: |functions offline|Access to fetch|CORS|maplibre|WebGL|tile|\[qa\]/i.test(t)) return; page.__cons.push(t.slice(0, 300)); } catch (e) {} });
  await page.addInitScript((o) => {
    try { if (o.demo && !sessionStorage.getItem('__qa_demo_set')) { sessionStorage.setItem('__qa_demo_set', '1'); sessionStorage.setItem('bg-demo', '1'); } } catch (e) {}
    window.__qaSide = []; window.__qaRej = [];
    window.addEventListener('unhandledrejection', e => { try { window.__qaRej.push(String(e.reason && (e.reason.message || e.reason) || e.reason).slice(0, 240)); } catch (x) {} });
    try { navigator.share = function (d) { window.__qaSide.push('share'); return Promise.resolve(); }; } catch (e) {}
    try { const c = { writeText: function (t) { window.__qaSide.push('clip'); return Promise.resolve(); }, readText: function () { return Promise.resolve(''); }, write: function () { window.__qaSide.push('clip'); return Promise.resolve(); } }; Object.defineProperty(navigator, 'clipboard', { get: () => c, configurable: true }); } catch (e) {}
    try { window.print = function () { window.__qaSide.push('print'); }; } catch (e) {}
    try { const oc = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if ((this.type || '') === 'file') { window.__qaSide.push('file'); return; } return oc.apply(this, arguments); }; } catch (e) {}
    try { const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__qaSide.push('play'); try { return pl.apply(this, arguments).catch(function () {}); } catch (e) { return Promise.resolve(); } }; } catch (e) {}
    try { const ex = document.execCommand; document.execCommand = function (c) { window.__qaSide.push('exec:' + c); return true; }; } catch (e) {}
    // a tap on a real link must not take the test page away: note it instead
    document.addEventListener('click', function (e) { try { const a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href') || ''; if (/^(https?:|mailto:|tel:|sms:)/.test(h) || a.hasAttribute('download') || (h && h[0] !== '#' && !/^javascript:/.test(h))) { e.preventDefault(); window.__qaSide.push('link:' + h.slice(0, 80)); } } catch (x) {} }, true);
    window.addEventListener('beforeunload', function () { try { sessionStorage.setItem('__qa_unloaded', '1'); } catch (e) {} });
  }, { demo: !!opts.demo });
  if (opts.insets) { try { const c = await page.context().newCDPSession(page); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, topMax: 59, bottom: 34, bottomMax: 34 } }); } catch (e) {} }
  return page;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* The crawler. cfg: { file, out, roots:[{name,tier,open,sheet,soft,fresh,nolive,adminTool}], pre, page opts, depth, only, part, noClick, noAudit, sizes, tag } */
async function crawl(cfg) {
  const tag = cfg.tag || 'run'; const outDir = cfg.out; fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(path.join(outDir, 'shots'), { recursive: true });
  const jl = path.join(outDir, tag + '.jsonl'); const put = o => fs.appendFileSync(jl, JSON.stringify(o) + '\n');
  const { srv, base } = await startServer(cfg.file); let browser = await L.launch();
  const PRE = (cfg.pre || BASE.PRE), RESET = cfg.reset || BASE.RESET;
  const sizes = cfg.sizes || ['main', 'small', 'se', 'large', 'land', 'tab'];
  const maxDepth = cfg.depth == null ? 2 : cfg.depth; const clickDepth = cfg.clickDepth == null ? 1 : cfg.clickDepth;
  let page = null, clicksSinceFresh = 0, dirty = false; const t0 = Date.now();
  const seenSig = new Set(), clicked = new Set(); const stats = { places: 0, audits: 0, clicks: 0, dead: 0, errs: 0, fresh: 0 };
  const fresh = async (o) => { if (page) { try { await page.context().close(); } catch (e) {} } page = null;
    if (!browser.isConnected()) { try { await browser.close(); } catch (e) {} await sleep(1500); browser = await L.launch(); stats.relaunch = (stats.relaunch || 0) + 1; put({ t: 'note', msg: 'browser was gone: started a new one' }); }
    stats.fresh++; page = await newPage(browser, base, SIZES.main, Object.assign({}, cfg.page || {}, (o && o.nolive) ? { ls: Object.assign({}, (cfg.page || {}).ls || {}, { __qa_no_live: '1' }) } : {})); await L.boot(page, base, cfg.query || '');
    if (cfg.afterBoot) { try { await page.evaluate(cfg.afterBoot); } catch (e) { put({ t: 'note', msg: 'afterBoot threw ' + String(e.message || e).slice(0, 200) }); } }
    await page.evaluate(BASE.MARK_BOOT); await page.evaluate(install, ALLOW); await page.evaluate(installX); clicksSinceFresh = 0; dirty = false; page.__nolive = !!(o && o.nolive); };
  const ensureInstalled = async () => { try { await page.evaluate(install, ALLOW); await page.evaluate(installX); } catch (e) {} };
  const errMark = () => ({ p: page.__errs.length, c: page.__cons.length });
  const errSince = async (m) => { const out = []; page.__errs.slice(m.p).forEach(e => out.push('pageerror: ' + e)); page.__cons.slice(m.c).forEach(e => out.push('console.error: ' + e)); if (m.rej !== false) { try { const rj = await page.evaluate(() => { const r = window.__qaRej || []; window.__qaRej = []; return r; }); rj.forEach(e => out.push('unhandled rejection: ' + e)); } catch (e) {} } return [...new Set(out)]; };
  let popupOk = false;   // the seeded friend request / round invite pop up by themselves on some screens: they are not what a tap did
  const snap = async () => { if (!popupOk) { try { await page.evaluate(() => document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show'))); } catch (e) {} } return page.evaluate(() => window.__mx.snap()); };
  const closePopups = () => page.evaluate(() => document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show'))).catch(() => {});

  // go to a place: reset, run the surface's opener, replay the taps that lead to it
  const reach = async (pl) => {
    const root = pl.root; popupOk = /friend request|round invite/.test(root.name); if (!page || dirty || root.fresh || !!root.nolive !== !!page.__nolive || clicksSinceFresh > (cfg.freshEvery || 70)) await fresh({ nolive: root.nolive });
    else { try { await page.evaluate('(' + RESET.toString() + ')()'); } catch (e) { await fresh({ nolive: root.nolive }); } }
    await ensureInstalled(); let err = null;
    // an opener that waits for its sheet to be CLOSED (a picture viewer, a question) would wait for ever: give it 40 s, then carry on with whatever is open
    try { const run = page.evaluate('(async () => {' + PRE + ' document.querySelectorAll("#incoming-invite-modal,#friend-request-modal").forEach(m => m.classList.remove("show")); await (' + root.open.toString() + ')(); })()'); run.catch(() => {}); const r = await Promise.race([run.then(() => 'ok'), sleep(cfg.openTimeout || 40000).then(() => 'timeout')]); if (r === 'timeout') err = 'opener still waiting after 40 s (it waits for its sheet to close)'; } catch (e) { err = String(e.message || e).split('\n')[0].slice(0, 200); }
    // the map takes its time on a busy machine: wait for its spinner
    try { await page.waitForFunction(() => { const l = document.getElementById('gps-loading'); return !l || !l.classList.contains('show') || !document.body.classList.contains('gps-open'); }, null, { timeout: 25000 }); } catch (e) {}
    if (!/friend request|round invite/.test(root.name)) await closePopups();
    for (const step of pl.path) {
      const ok = await page.evaluate((st) => { const l = window.__mx.list(); const c = l.filter(x => x.key === st.key && x.label === st.label); const it = c[st.nth] || c[0] || l.filter(x => x.key === st.key && x.kn === st.kn)[0]; if (!it) return false; window.__mx.click(it.i); return true; }, step).catch(() => false);
      if (!ok) return { err: 'path step not found: ' + step.label, lost: true };
      await sleep(cfg.stepWait || 900);
    }
    await ensureInstalled();
    return { err };
  };

  const shot = async (name) => { const f = path.join(outDir, 'shots', name.replace(/[^a-z0-9]+/gi, '_').slice(0, 110) + '.jpg'); try { await page.screenshot({ path: f, type: 'jpeg', quality: 55 }); } catch (e) {} return path.basename(f); };

  const audit = async (pl) => {
    const res = { t: 'audit', place: pl.name, depth: pl.path.length, tier: pl.root.tier, adminTool: !!pl.root.adminTool, sig: pl.sig, sizes: {} };
    for (const sz of sizes) {
      const [w, h] = SIZES[sz]; try { await page.setViewportSize({ width: w, height: h }); } catch (e) {} await sleep(sz === 'main' ? 120 : 380);
      let r; try { r = await page.evaluate((o) => { const a = window.__mq.run(); const x = window.__mx.extra(o); return { top: a.top, r1: a.r1, r2: a.r2.filter(z => z.kind !== 'text-shortened').slice(0, 30), short: a.r2.filter(z => z.kind === 'text-shortened').length, r3: a.r3, r5: a.r5, r6: a.r6, x }; }, { lang: (cfg.page || {}).lang || 'en' }); } catch (e) { r = { crash: String(e.message || e).slice(0, 160) }; }
      res.sizes[sz] = r; stats.audits++;
      const bad = r.crash || (r.r1 && r.r1.length) || (r.r6 && r.r6.length) || (r.r2 && r.r2.some(z => /overlap|cut-off/.test(z.kind))) || (r.x && (r.x.full.length && w <= 430));
      if (bad || (cfg.shotAll && (sz === 'main' || sz === 'small'))) r.shot = await shot(tag + '__' + pl.name + '__' + w + 'x' + h);
    }
    try { await page.setViewportSize({ width: SIZES.main[0], height: SIZES.main[1] }); } catch (e) {} await sleep(250);
    // colours: light, dark, colour-blind (the colours only; the layout does not change with the theme)
    try {
      const th0 = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || '');
      res.contrastLight = th0 === 'dark' ? null : await page.evaluate(() => window.__mx.contrast());
      await page.evaluate(() => { let st = document.getElementById('__qa_notrans'); if (!st) { st = document.createElement('style'); st.id = '__qa_notrans'; st.textContent = '*, *::before, *::after { transition: none !important; animation-duration: 0s !important; }'; document.head.appendChild(st); } document.documentElement.setAttribute('data-theme', 'dark'); }); await sleep(420);
      res.contrastDark = await page.evaluate(() => window.__mx.contrast());
      if (res.contrastDark && res.contrastDark.length) res.darkShot = await shot(tag + '__' + pl.name + '__dark');
      await page.evaluate(() => document.body.classList.add('bg-cb')); await sleep(80);
      res.contrastDarkCb = (await page.evaluate(() => window.__mx.contrast())).length;
      await page.evaluate((t) => { document.body.classList.toggle('bg-cb', (() => { try { return bgCbOn(); } catch (e) { return false; } })()); if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); const st = document.getElementById('__qa_notrans'); if (st) st.remove(); }, th0);
    } catch (e) { res.contrastErr = String(e.message || e).slice(0, 120); }
    try { res.kb = await page.evaluate(() => window.__mx.kb(300)); if (res.kb && res.kb.bad.length) res.kbShot = await shot(tag + '__' + pl.name + '__kb'); } catch (e) {}
    put(res);
  };

  const doClicks = async (pl, queue) => {   // cfg.retry: only the taps an earlier run skipped, each on a freshly opened screen
    let listing; try { listing = await page.evaluate(() => window.__mx.list()); } catch (e) { return; }
    // which to tap: every distinct control; long lists of the same kind of row get their first three and last one
    const by = {}; listing.forEach(x => { if (x.cov) return;   /* something else is painted over it: a finger cannot reach it here */ (by[x.key] = by[x.key] || []).push(x); });
    const todo = [];
    Object.keys(by).forEach(k => { const g = by[k]; const pick = g.length > 12 ? g.slice(0, 3).concat(g.slice(-1)) : g; const cnt = {}; pick.forEach(x => { const lk = x.label; cnt[lk] = (cnt[lk] || 0); todo.push({ key: x.key, label: x.label, nth: cnt[lk]++, kn: x.kn, kind: x.kind, where: x.where, on: x.on, total: g.length }); }); });
    // order: plain controls first, then the ways out (Close / Cancel / Done), and the ones that end or delete something last
    const rank = b => /delete|remove|end round|finish|leave|cancel trip|drop|clear|reset|sign out|log out|start (round|tourney|group)|save|submit|send|post|create|confirm|^ok$|^yes/i.test(b.label) ? 3 : (/^(✕|✖|×|x|close|cancel|done|back|not now|no thanks|maybe later|skip|later|dismiss|got it|never mind|keep)/i.test(b.label) || /close|cancel|dismiss/i.test(b.key) ? 2 : 1);
    todo.sort((a, b) => rank(a) - rank(b)); const spawned = new Set();
    put({ t: 'buttons', place: pl.name, total: listing.length, picked: todo.length, kinds: Object.keys(by).length });
    const here = await snap(); let writes0 = here.writes; let last = here;
    for (const b of todo) {
      const gk = (here.top || here.panel) + '||' + b.key + '||' + b.label + '||' + b.nth; if (clicked.has(gk)) continue; if (cfg.retry && !pl.only.has(b.key + '||' + b.label)) continue; clicked.add(gk); if (cfg.retry && last === null) { dirty = dirty || pl.wrote; await reach(pl); }
      if (/sign\s*out|log\s*out|delete (my )?account|cerrar sesi|로그아웃/i.test(b.label) && !cfg.clickSignOut) { put({ t: 'click', place: pl.name, label: b.label, key: b.key, where: b.where, skipped: 'sign out / delete account: tested by hand' }); continue; }
      if (b.kind === 'extlink') { put({ t: 'click', place: pl.name, label: b.label, key: b.key, where: b.where, link: true }); continue; }
      // make sure we are still at the place
      let cur = last || await snap().catch(() => null); last = null;
      if (!cur || cur.top !== here.top || cur.panel !== here.panel || cur.gps !== here.gps) { const rr = await reach(pl); cur = await snap().catch(() => null); if (!cur || rr.lost || cur.top !== here.top) { put({ t: 'click', place: pl.name, label: b.label, key: b.key, where: b.where, skipped: 'could not get back to the screen' }); if (!cur) { dirty = true; } continue; } }
      const mark = errMark(); const before = cur;
      let res; try { res = await page.evaluate((st) => { const l = window.__mx.list(); const c = l.filter(x => x.key === st.key && x.label === st.label); const it = c[st.nth] || c[0] || l.filter(x => x.key === st.key && x.kn === st.kn)[0]; if (!it) return { missing: true }; const r = window.__mx.click(it.i); r.sel = it.sel; r.nowLabel = it.label; return r; }, b); } catch (e) { res = { evalErr: String(e.message || e).slice(0, 160) }; }
      if (res.missing) { put({ t: 'click', place: pl.name, label: b.label, key: b.key, where: b.where, skipped: 'gone after an earlier tap' }); continue; }
      if (res.notClicked) { clicked.delete(gk); put({ t: 'click', place: pl.name, label: b.label, key: b.key, where: b.where, skipped: 'covered when it was its turn', coveredBy: res.covered }); continue; }
      stats.clicks++; clicksSinceFresh++;
      let after = null, changed = []; const tEnd = Date.now() + (cfg.clickWait || 1400);
      while (Date.now() < tEnd) { await sleep(140); try { after = await snap(); } catch (e) { after = null; break; } changed = Object.keys(before).filter(k => before[k] !== after[k]); if (changed.length) { await sleep(320); try { after = await snap(); changed = Object.keys(before).filter(k => before[k] !== after[k]); } catch (e) { after = null; } break; } }
      mark.rej = !!(after && after.rej); const errs = await errSince(mark); if (res.err) errs.push('click threw: ' + res.err); stats.errs += errs.length ? 1 : 0;
      const rec = { t: 'click', gk, place: pl.name, label: b.label, key: b.key, where: b.where, on: b.on, kind: b.kind, changed, covered: res.covered || '', errs, size: res.w + 'x' + res.h };
      if (!after) { rec.navigated = true; dirty = true; put(rec); await fresh({ nolive: pl.root.nolive }); await reach(pl); continue; }
      if (!changed.length && res.selfCls !== undefined) { // one more look: did the control itself change?
        try { const again = await page.evaluate((st) => { const l = window.__mx.list(); const c = l.filter(x => x.key === st.key && x.label === st.label); return c.length; }, b); rec.stillThere = again; } catch (e) {}
      }
      if (res.sel) rec.sel = true;
      if (!changed.length) { rec.dead = true; stats.dead++; rec.shot = await shot(tag + '__dead__' + pl.name + '__' + b.label); }
      if (errs.length) rec.shot = rec.shot || await shot(tag + '__err__' + pl.name + '__' + b.label);
      if (after.toast) rec.toast = after.toast;
      if (after.dialogs !== before.dialogs) { try { rec.dialog = await page.evaluate(() => (window.__qaDialogs || []).slice(-1)[0]); } catch (e) {} }
      if (after.side !== before.side) { try { rec.side = await page.evaluate((n) => (window.__qaSide || []).slice(n), before.side); } catch (e) {} }
      if (after.opened !== before.opened) { try { rec.opened = await page.evaluate((n) => (window.__qaOpened || []).slice(n), before.opened); } catch (e) {} }
      if (after.signedIn === false && before.signedIn) { rec.signedOut = true; dirty = true; }
      if (after.top !== before.top || after.panel !== before.panel || after.gps !== before.gps) {
        rec.to = after.top || (after.gps ? 'gps' : after.panel);
        // a new sheet on top: a screen of its own (once), then Back must close it and leave what was under it
        if (after.top && after.top !== before.top) {
          const sameEl = after.top.split(' | ')[0] === (before.top || '').split(' | ')[0]; const stacked = after.layers > before.layers;
          const isNew = !seenSig.has(after.top);
          if (isNew && pl.path.length < maxDepth && !spawned.has(b.key + '>' + after.top.split(' | ')[0])) { spawned.add(b.key + '>' + after.top.split(' | ')[0]); seenSig.add(after.top); queue.push({ name: pl.name + ' > ' + b.label.slice(0, 40), root: pl.root, path: pl.path.concat([{ key: b.key, label: b.label, nth: b.nth, kn: b.kn }]), sig: after.top }); rec.newScreen = true; }
          if (!sameEl) try { const bk = await page.evaluate(async (want) => { let d = false; try { d = bgDismissTop(); } catch (e) {} await new Promise(z => setTimeout(z, 420)); let s = window.__mx.snap(); if (s.top !== want.top && s.top) { try { bgDismissTop(); } catch (e) {} await new Promise(z => setTimeout(z, 420)); s = window.__mx.snap(); return { handled: d, top: s.top, panel: s.panel, two: true }; } return { handled: d, top: s.top, panel: s.panel }; }, { top: before.top });
            rec.back = bk.top === before.top && bk.panel === before.panel ? (bk.two ? 'two presses' : 'ok') : (bk.top === after.top ? 'did not close' : (stacked ? 'closed more than the top sheet (' + (bk.top || bk.panel) + ')' : 'ok')); } catch (e) { rec.back = 'threw'; }
          else rec.back = null;
        }
      }
      put(rec);
      if (after.writes !== writes0) { writes0 = after.writes; pl.wrote = true; }
      if (!cfg.retry && after.top === here.top && after.panel === here.panel && after.gps === here.gps && rec.back === undefined) { after.rej = 0; last = after; }
    }
    if (pl.wrote && pl.path.length) dirty = true;
  };

  let roots = cfg.roots.slice(); if (cfg.only) { const re = new RegExp(cfg.only, 'i'); roots = roots.filter(r => re.test(r.name)); }
  if (cfg.part) { const [i, n] = cfg.part.split('/').map(Number); const fam = {}; let k = 0; const famOf = r => r.name.replace(/^x /, '').split(':')[0].trim(); roots.forEach(r => { const f = famOf(r); if (fam[f] === undefined) fam[f] = k++; }); roots = roots.filter(r => fam[famOf(r)] % n === i - 1); }
  if (cfg.breadth) { const seen = {}; const famOf = r => r.name.replace(/^x /, '').split(':')[0].trim(); roots = roots.map((r, i) => { const f = famOf(r); seen[f] = (seen[f] || 0) + 1; return { r, k: seen[f], i }; }).sort((a, b) => a.k - b.k || a.i - b.i).map(x => x.r); }   // one screen of every family first, then the second of each ...
  let done = new Set(); if (cfg.resume && fs.existsSync(jl)) { fs.readFileSync(jl, 'utf8').split('\n').forEach(l => { try { const o = JSON.parse(l); if (o.t === 'rootdone') done.add(o.name); if (o.t === 'place' && o.sig) seenSig.add(o.sig); if (o.t === 'click' && o.gk) clicked.add(o.gk); } catch (e) {} }); }
  if (cfg.retry) {   // v2484: read the earlier run, go straight to every place that still has an untapped button
    const recs = fs.readFileSync(cfg.retry, 'utf8').split('\n').map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean); recs.forEach(o => { if (o.t === 'click' && o.gk) clicked.add(o.gk); });
    const opens = {}; recs.forEach(o => { if (o.t === 'click' && o.gk && o.to) opens[o.place + ' > ' + o.label.slice(0, 40)] = o; }); const want = {}; recs.forEach(o => { if (o.t === 'click' && o.skipped && !/by hand/.test(o.skipped)) (want[o.place] = want[o.place] || new Set()).add(o.key + '||' + o.label); });
    const sigs = {}; recs.forEach(o => { if (o.t === 'place' && o.sig != null) sigs[o.name] = o.sig; }); const byRoot = roots.slice().sort((a, b) => b.name.length - a.name.length); let places = Object.keys(want); if (cfg.part) { const [i, n] = cfg.part.split('/').map(Number); places = places.filter((_, k) => k % n === i - 1); }
    put({ t: 'start', retry: true, places: places.length }); let left = 0;
    for (const name of places) { if (done.has('retry:' + name)) continue;
      const root = byRoot.find(r => name === r.name || name.startsWith(r.name + ' > ')); let path2 = [], at = root && root.name, lost = !root;
      while (!lost && at !== name) { const nx = Object.keys(opens).filter(k => k.startsWith(at + ' > ') && (name === k || name.startsWith(k + ' > '))).sort((a, b) => a.length - b.length)[0]; if (!nx) { lost = true; break; } const o = opens[nx]; path2.push({ key: o.key, label: o.label, nth: Number(o.gk.split('||').pop()) || 0 }); at = nx; }
      if (lost) { put({ t: 'note', place: name, msg: 'retry: no way back to this place' }); left++; continue; }
      const pl = { name, root, path: path2, sig: sigs[name], only: want[name] }; try { const rr = await reach(pl); if (rr.lost) { put({ t: 'note', place: name, msg: 'retry: ' + rr.err }); } else await doClicks(pl, []); } catch (e) { put({ t: 'note', place: name, msg: 'retry threw ' + String(e.message || e).slice(0, 200) }); dirty = true; }
      if (pl.wrote || root.fresh) dirty = true; put({ t: 'rootdone', name: 'retry:' + name });
    }
    put({ t: 'end', stats }); try { if (page) await page.context().close(); } catch (e) {} await browser.close(); srv.close(); return stats;
  }
  put({ t: 'start', tag, file: path.basename(cfg.file), roots: roots.length, page: cfg.page || {}, sizes, at: new Date().toISOString() });
  for (const root of roots) {
    if (done.has(root.name)) continue;
    const queue = [{ name: root.name, root, path: [], sig: null }]; let rootOk = true;
    while (queue.length) {
      const pl = queue.shift(); const mark = page ? errMark() : { p: 0, c: 0 };
      let rr; try { rr = await reach(pl); } catch (e) { rr = { err: 'reach threw: ' + String(e.message || e).slice(0, 160) }; dirty = true; }
      let s = null; try { s = await snap(); } catch (e) {}
      if (!s) { dirty = true; pl.tries = (pl.tries || 0) + 1; if (pl.tries < 3) { await sleep(2000); queue.unshift(pl); continue; } put({ t: 'place', name: pl.name, depth: pl.path.length, failed: 'page lost', err: rr.err }); if (!pl.path.length) rootOk = false; continue; }
      if (pl.path.length && (rr.lost || s.top.split(' | ')[0] !== String(pl.sig).split(' | ')[0])) { put({ t: 'place', name: pl.name, depth: pl.path.length, failed: 'could not re-open (got ' + (s.top || s.panel) + ')', want: pl.sig }); continue; }
      pl.sig = s.top; if (s.top) seenSig.add(s.top);
      const errs = await errSince(mark);
      stats.places++; put({ t: 'place', name: pl.name, depth: pl.path.length, sig: s.top, panel: s.panel, gps: s.gps, opener: rr.err || null, sheetExpected: !!root.sheet, soft: !!root.soft, errs, path: pl.path.map(p => p.label) });
      if (!cfg.noAudit && pl.path.length >= (cfg.auditFrom || 0)) { try { await audit(pl); } catch (e) { put({ t: 'note', place: pl.name, msg: 'audit threw ' + String(e.message || e).slice(0, 200) }); dirty = true; } }
      if (!cfg.noClick && pl.path.length <= clickDepth) {
        try { const s3 = await snap(); if (s3.top !== s.top || s3.panel !== s.panel) await reach(pl); await doClicks(pl, queue); } catch (e) { put({ t: 'note', place: pl.name, msg: 'clicks threw ' + String(e.message || e).slice(0, 200) }); dirty = true; }
      }
    }
    if (root.fresh) dirty = true;   // a surface that needs its own page (location denied, ...) must not leak into the next one
    put({ t: rootOk ? 'rootdone' : 'rootfailed', name: root.name, secs: Math.round((Date.now() - t0) / 1000), stats: Object.assign({}, stats) });
  }
  put({ t: 'end', stats, secs: Math.round((Date.now() - t0) / 1000) });
  try { if (page) await page.context().close(); } catch (e) {} await browser.close(); srv.close();
  return stats;
}
module.exports = { crawl, newPage, startServer, SIZES, SEED_V2443, U1, UK, UH, UB, sleep, L, BASE };
