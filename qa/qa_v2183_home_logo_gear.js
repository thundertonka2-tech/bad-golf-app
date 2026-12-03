// qa/qa_v2183_home_logo_gear.js -- v2183 Tyler 12/03 home logo: the Bad Golf mascot logo in the free middle of the Home
// card header, the Me bubble (a second copy of my photo) gone from the top right, and the BG logo icon there replaced by
// an outline settings gear that opens the SAME Me menu (My clubs / My shots / Profile).
//   Every tap on the card (8 stat tiles, the left photo bubble, the envelope, the gear, each menu item) is made for real
//   and its outcome (handler + args, sheet / menu opened, tab navigated to, My shots expanded) must equal a LIVE run of
//   the v2182 build (pass it as the second argument; without it the recorded v2182 outcomes below are used).
//   Layout at 390 light / 390 dark / 320 dark (+ a 360..430 width sweep): logo loaded (naturalWidth > 0) and visible
//   between the index block and the icons from 360px up, hidden under 360; card not taller than v2182 (+2px); nothing
//   overflows; index + trend pill on one line; [envelope][gear] one row, 44px each, centred; badge on the envelope;
//   no photo anywhere in the top right, even after bgPaintMeBtn / a repaint. Stats + Friends cards byte-identical to v2182.
//   node qa/qa_v2183_home_logo_gear.js golf-app.html [golf-app.v2182base.html]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const BASE = process.argv[3] ? path.resolve(process.argv[3]) : null;
const ROOT = path.resolve(__dirname, '..');   // repo root, whichever html is under test
const SHOT = process.env.QA_SHOTS || '';
const V2182_H = 237;   // v2182 card height at 390 and 320 with this data
const TILES = ['Rounds', 'Avg', 'Best', 'Best diff', 'Units', 'Putts', 'GIR', 'FW'];
// v2182 outcomes (recorded from a live v2182 run with this exact data)
const EXPECT = {
  'tile:Rounds': 'openStatRounds("Tyler OConnor","score") => sheet:stat-rounds-ov',
  'tile:Avg': 'openStatRounds("Tyler OConnor","score") => sheet:stat-rounds-ov',
  'tile:Best': 'openBestRound("Tyler OConnor","gross") => sheet:round-card-ov',
  'tile:Best diff': 'openBestRound("Tyler OConnor","diff") => sheet:round-card-ov',
  'tile:Units': 'openBetHistory("bh_tyleroconnor") => sheet:bet-hist-modal',
  'tile:Putts': 'openStatRounds("Tyler OConnor","putts") => sheet:stat-rounds-ov',
  'tile:GIR': 'openStatRounds("Tyler OConnor","gir") => sheet:stat-rounds-ov',
  'tile:FW': 'openStatRounds("Tyler OConnor","fairway") => sheet:stat-rounds-ov',
  'photo': 'openEditProfile() => sheet:edit-profile-modal',
  'envelope': 'bgOpenInbox() => sheet:bg-inbox-modal',
  'me': 'bgToggleMeMenu() => menu:My clubs|My shots|Profile',
  'me:My clubs': 'switchTab("clubs") => panel:profile',
  'me:My shots': 'switchTab("profile") => panel:profile shots-open',
  'me:Profile': 'switchTab("profile") => panel:profile',
};

function fixture() {
  const diffs = [6.1, 3.4, 15.3, 11.6, 8.7, 3.1, 4.6, -0.2, 7.7, 3.8, 7.8, 6.1, 10.2, 12.0, 6.9, 11.1, 11.4, 10.4, 6.1, 4.4];
  const now = Date.UTC(2026, 11, 2, 15), pars = new Array(18).fill(4);
  const hist = diffs.map((d, i) => ({ date: now - i * 3 * 864e5, differential: d, gross: Math.round(72 + d), course: 'Buffalo Creek Golf Club', rating: 71, slope: 125, pars,
    holesScored: 18, complete: true, money: (i % 3 === 0 ? -12 : 75) + i, putts: 31 + (i % 4), puttHoles: 18, trackedPutts: true, girs: 7 + (i % 3), girHoles: 18,
    fairways: 6 + (i % 4), fairwayHoles: 14, trackedFairways: true, trackedGirs: true }));
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAJ0lEQVR4nGNgYGD4z4AKGJE5/xkYGJj+M2AFjMgS/zEVIEuQZgcA3RkFBa0n+rQAAAAASUVORK5CYII=';
  return { name: 'Tyler OConnor', email: 'qa@x.com', hcp: 4.2, scoreHistory: hist, avatar: PNG };
}

async function open(b, file, W, dark) {
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + file); await p.waitForTimeout(2300);
  await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const pl = fixture();
  await p.evaluate(async ({ dark, pl }) => {
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    const roster = [pl]; window.__pl = pl;
    window.getMeName = async () => pl.name; window.isSignedIn = () => true; window._authUser = null;
    window.getPlayerRoster = async () => roster; window._bgHomeRosterFresh = async () => roster;
    window.mergedPlayerHistory = async x => (x && x.scoreHistory) || []; window.fetchPlayerCloudStats = async () => [];
    window.saveGame = async () => true; window.bgRefreshInbox = async () => {};
    _bgInboxItems = [{ kind: 'friend', unread: true, title: 'Kevin wants to be friends', at: Date.now() }];
    try { switchTab('home'); } catch (e) {}
    const el = document.getElementById('home-my-hcp'); if (el) delete el.dataset.bgKpiReady;
    await renderHome(); await new Promise(r => setTimeout(r, 900));
    try { bgPaintInboxBadge(); } catch (e) {} try { await bgPaintMeBtn(); } catch (e) {}
    await new Promise(r => setTimeout(r, 400)); try { await bgPaintMeBtn(); } catch (e) {}
  }, { dark, pl });
  await p.waitForTimeout(500);   // the logo decodes
  return { ctx, p, errs };
}

const layout = p => p.evaluate(() => {
  const card = document.getElementById('home-hcp-card'), cr = card.getBoundingClientRect();
  const rb = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const over = [...card.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 0.5 || r.left < cr.left - 0.5); }).map(e => (e.id || e.className || e.tagName) + '');
  const clip = [...card.querySelectorAll('#home-my-hcp div, #home-my-hcp span')].filter(e => e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').map(e => e.textContent);
  const img = document.querySelector('#home-my-hcp .bg-hk-logo img'), pic = img && img.closest('.bg-hk-logo');
  const acts = document.getElementById('home-card-actions'), env = document.getElementById('bg-inbox-btn'), gear = document.getElementById('bg-me-btn');
  const cnt = document.getElementById('bg-inbox-count');
  const idx = document.querySelector('#home-my-hcp .bg-hk-idx'), tr = document.querySelector('#home-my-hcp .bg-hk-tr');
  const bs = document.querySelector('#home-my-hcp .bg-hk-basis');
  const useEl = gear && gear.querySelector('svg use');
  const sym = document.getElementById('bn2-gear');
  return {
    h: Math.round(cr.height), over, clip,
    logo: img ? { ok: img.complete && img.naturalWidth > 0, nw: img.naturalWidth, src: img.currentSrc.split('/').pop(), alt: img.getAttribute('alt'), hidden: pic.getAttribute('aria-hidden'),
      vis: getComputedStyle(pic).display !== 'none' && img.getBoundingClientRect().width > 0, box: rb(img), slot: rb(pic), bg: getComputedStyle(img).backgroundColor } : null,
    txt: rb(document.querySelector('#home-my-hcp .bg-hk-txt')), head: rb(document.querySelector('#home-my-hcp .bg-hk-head')), photo: rb(document.querySelector('#home-my-hcp .bg-hk-ph')),
    env: rb(env), gear: rb(gear), tile0: rb(document.querySelector('#home-my-hcp .bg-hk-t')),
    idxRow: idx && tr ? { idxTop: rb(idx).t, trTop: rb(tr).t, idxB: rb(idx).b, trB: rb(tr).b, rowH: rb(idx.parentElement).h, idxH: rb(idx).h } : null,
    basisLines: bs ? Math.round(bs.getBoundingClientRect().height / parseFloat(getComputedStyle(bs).lineHeight)) : 0,
    actsBtns: acts ? [...acts.children].filter(x => x.tagName === 'BUTTON').map(x => x.id) : [], actsImgs: acts ? acts.querySelectorAll('img, .bg-me-av, [class*="av"]').length : -1,
    meAv: !!document.getElementById('bg-me-av'), brand: !!document.getElementById('bg-brand-mark'),
    gearUse: useEl ? (useEl.getAttribute('href') || useEl.getAttribute('xlink:href')) : null, gearSym: !!(sym && sym.querySelector('path')), gearLbl: gear && gear.getAttribute('aria-label'),
    gearStroke: gear && gear.querySelector('svg') ? (cs => cs.strokeWidth + ' ' + cs.strokeLinecap + ' ' + cs.strokeLinejoin + ' ' + cs.fill)(getComputedStyle(gear.querySelector('svg'))) : null, gearFill: gear && gear.querySelector('svg') ? getComputedStyle(gear.querySelector('svg')).fill : null,
    envStroke: env && env.querySelector('svg') ? (cs => cs.strokeWidth + ' ' + cs.strokeLinecap + ' ' + cs.strokeLinejoin + ' ' + cs.fill)(getComputedStyle(env.querySelector('svg'))) : null,
    envLbl: env && env.getAttribute('aria-label'),
    badge: !!cnt && getComputedStyle(cnt).display !== 'none' && cnt.textContent.trim() === '1' && cnt.getBoundingClientRect().left >= env.getBoundingClientRect().left - 6 && cnt.getBoundingClientRect().right <= env.getBoundingClientRect().right + 6,
  };
});

async function taps(p) {
  await p.evaluate(() => {
    window.__calls = []; window.__nav = [];
    const wrap = (nm, run) => { const o = window[nm]; if (typeof o !== 'function') return; window[nm] = function () { window.__calls.push(nm + '(' + [...arguments].map(a => JSON.stringify(a)).join(',') + ')'); return run ? o.apply(this, arguments) : undefined; }; };
    ['openStatRounds', 'openBestRound', 'openBetHistory', 'openEditProfile', 'openAvatarZoom', 'bgOpenInbox', 'bgToggleMeMenu'].forEach(n => wrap(n, true));
    wrap('pickMyProfilePhoto', false);
    const _sw = window.switchTab; window.switchTab = function (t) { window.__nav.push(t); window.__calls.push('switchTab(' + JSON.stringify(t) + ')'); return _sw.apply(this, arguments); };
  });
  const R = {};
  const cleanup = async () => p.evaluate(async () => {
    try { bgCloseMeMenu(); } catch (e) {}
    if (window.__pre) [...document.body.children].forEach(x => { if (!window.__pre.has(x)) x.remove(); });
    document.querySelectorAll('.modal-overlay.show').forEach(x => { if (!(window.__preShow || new Set()).has(x)) x.classList.remove('show'); });
    document.body.style.overflow = '';
    try { const d = document.getElementById('shots-details'); if (d) d.open = false; } catch (e) {}
    try { window.switchTab('home'); } catch (e) {}
    await new Promise(r => setTimeout(r, 250));
    window.__pre = new Set(document.body.children); window.__preShow = new Set(document.querySelectorAll('.modal-overlay.show'));
    window.__calls = []; window.__nav = [];
  });
  const outcome = async (navMode) => {
    await p.waitForTimeout(900);
    return p.evaluate((navMode) => {
      const vis = x => { const cs = getComputedStyle(x); return cs.display !== 'none' && cs.visibility !== 'hidden' && x.getBoundingClientRect().height > 0; };
      const calls = window.__calls.filter(c => navMode || !/^switchTab/.test(c));
      if (navMode) {
        const panel = [...document.querySelectorAll('[id^="panel-"]')].find(x => vis(x));
        const d = document.getElementById('shots-details');
        return (calls.length ? calls.join(' + ') : 'none') + ' => ' + (panel ? 'panel:' + panel.id.replace('panel-', '') : 'none') + (d && d.open ? ' shots-open' : '') + (document.querySelector('.bg-me-menu') ? ' MENU-STILL-OPEN' : '');
      }
      const shown = [...document.body.children].filter(x => !window.__pre.has(x) && vis(x) && !/bg-me-(menu|scrim)|toast/.test(x.className || '')).map(x => 'sheet:' + (x.id || String(x.className).split(' ')[0] || x.tagName));
      document.querySelectorAll('.modal-overlay.show').forEach(x => { if (!window.__preShow.has(x) && vis(x)) shown.push('sheet:' + x.id); });
      const m = document.querySelector('.bg-me-menu'); if (m) shown.push('menu:' + [...m.querySelectorAll('button')].map(x => x.textContent.trim()).join('|'));
      return (calls.length ? calls.join(' + ') : 'none') + ' => ' + (shown.length ? [...new Set(shown)].sort().join(',') : (window.__nav.length ? 'nav:' + window.__nav[0] : 'none'));
    }, navMode);
  };
  const clickEl = async h => { const bb = await h.boundingBox(); if (!bb) return false; await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); return true; };
  for (const lbl of TILES) {
    await cleanup(); await p.waitForTimeout(1200);
    const h = await p.evaluateHandle(lbl => { const lab = [...document.querySelectorAll('#home-my-hcp .bg-hk-t *')].find(e => !e.children.length && e.textContent.trim() === lbl); return lab ? lab.closest('.bg-hk-t') : null; }, lbl);
    const el = h.asElement(); R['tile:' + lbl] = el && await clickEl(el) ? await outcome(false) : 'not found';
  }
  await cleanup(); await p.waitForTimeout(1200);
  { const el = await p.$('#home-my-hcp .bg-hk-ph'); R['photo'] = el && await clickEl(el) ? await outcome(false) : 'not found'; }
  await cleanup(); await p.waitForTimeout(1200);
  { await p.click('#bg-inbox-btn'); R['envelope'] = await outcome(false); }
  await cleanup(); await p.waitForTimeout(1200);
  { await p.click('#bg-me-btn'); R['me'] = await outcome(false); }
  for (const item of ['My clubs', 'My shots', 'Profile']) {
    await cleanup(); await p.waitForTimeout(1200);
    await p.click('#bg-me-btn'); await p.waitForTimeout(1200);
    await p.evaluate(() => { window.__calls = []; window.__nav = []; });
    const it = p.locator('.bg-me-menu button', { hasText: item });
    if (await it.count()) { await it.first().click(); R['me:' + item] = await outcome(true); } else R['me:' + item] = 'not found';
  }
  return R;
}

(async () => {
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  // assets: bundled for the web root AND the iOS www/ bundle
  for (const d of ['', 'www']) for (const f of ['bg_mascot_logo.png', 'bg_mascot_logo.webp']) {
    const fp = path.join(ROOT, d, f); ok(fs.existsSync(fp) && fs.statSync(fp).size > 1000, 'A1 asset ' + path.join(d, f) + ' is bundled');
  }
  for (const [W, dark, shot] of [[390, false, 'home_logo_390_light.png'], [390, true, 'home_logo_390_dark.png'], [320, true, 'home_logo_320_dark.png']]) {
    const tag = W + (dark ? ' dark' : ' light');
    const N = await open(b, FILE, W, dark);
    const L = await layout(N.p);
    if (SHOT) await N.p.locator('#home-hcp-card').screenshot({ path: path.join(SHOT, shot) }).catch(() => {});
    // the photo can never come back into the top right: repaint everything that used to paint it
    const L2 = await N.p.evaluate(async () => { try { await bgPaintMeBtn(); } catch (e) {} try { if (typeof bgRefreshHeaderAvatar === 'function') bgRefreshHeaderAvatar(); } catch (e) {}
      const el = document.getElementById('home-my-hcp'); delete el.dataset.bgKpiReady; await renderHome(); await new Promise(r => setTimeout(r, 900)); try { await bgPaintMeBtn(); } catch (e) {}
      const a = document.getElementById('home-card-actions'); return { imgs: a.querySelectorAll('img').length, av: !!document.getElementById('bg-me-av'), gearHtml: document.getElementById('bg-me-btn').innerHTML.includes('bn2-gear'), lbl: document.getElementById('bg-me-btn').getAttribute('aria-label'), logo: !!document.querySelector('#home-my-hcp .bg-hk-logo img') }; });
    const R = await taps(N.p);
    let oldH = V2182_H, O = null;
    if (BASE) { O = await open(b, BASE, W, dark); oldH = (await layout(O.p)).h; O.R = await taps(O.p); }
    // taps: same as v2182
    for (const k of Object.keys(EXPECT)) {
      ok(R[k] === EXPECT[k], tag + ' TAP ' + k + ' -> ' + EXPECT[k], R[k]);
      if (O) ok(R[k] === O.R[k], tag + ' TAP ' + k + ' same as the live v2182 build', { v2182: O.R[k], now: R[k] });
    }
    // layout
    ok(L.h <= oldH + (W < 360 ? 10 : 2), tag + ' L1 card not taller than v2182 (' + oldH + 'px; under 360 up to 10px for the logo under the icons, v2185)', L.h);
    ok(!L.over.length && !L.clip.length, tag + ' L2 nothing runs past the card or is clipped', { over: L.over, clip: L.clip });
    ok(L.logo && L.logo.ok && L.logo.nw === 360 && /^bg_mascot_logo\.(webp|png)$/.test(L.logo.src) && L.logo.alt === '' && L.logo.hidden === 'true', tag + ' L3 mascot logo loaded (naturalWidth 360), decorative', L.logo);
    if (W >= 360) {
      ok(L.logo.vis && L.logo.box.w >= 60 && L.logo.box.h <= 76 && L.logo.box.l >= L.txt.r && L.logo.box.r <= L.env.l + 1 && L.logo.box.t >= L.head.t - 1 && L.logo.box.b <= L.head.b + 1,
        tag + ' L4 logo visible, between the index block and the icons, inside the header', { logo: L.logo.box, txt: L.txt, env: L.env, head: L.head });
      const freeL = L.txt.r, freeR = L.env.l, mid = (L.logo.box.l + L.logo.box.r) / 2;
      ok(Math.abs(mid - (L.logo.slot.l + L.logo.slot.r) / 2) <= 1 && L.logo.slot.l >= freeL - 7 && L.logo.slot.r <= freeR + 1, tag + ' L4b logo centred in the free space', { logo: L.logo.box, slot: L.logo.slot, freeL, freeR });
      ok(L.logo.bg === 'rgba(0, 0, 0, 0)', tag + ' L4c logo has no box behind it (transparent PNG/webp on the card surface)', L.logo.bg);
    } else ok(L.logo.vis && L.logo.box.t >= L.gear.b - 1 && L.logo.box.l >= L.env.l - 2 && L.logo.box.r <= L.gear.r + 2 && L.logo.box.l >= L.txt.r && L.logo.box.b <= L.tile0.t && L.logo.box.w >= 50,
      tag + ' L4 (v2185) under 360px a small logo sits under the envelope + gear, clear of the text and the tiles', { logo: L.logo.box, env: L.env, gear: L.gear, txt: L.txt, tile0: L.tile0 });
    ok(L.idxRow && Math.abs(L.idxRow.rowH - L.idxRow.idxH) <= 2 && L.idxRow.trB <= L.idxRow.idxB + 1, tag + ' L5 index + trend pill on one line (not squeezed / wrapped)', L.idxRow);
    ok(L.basisLines === 1, tag + ' L6 basis line on one line', L.basisLines);
    ok(L.actsBtns.join(',') === 'bg-inbox-btn,bg-me-btn' && L.actsImgs === 0 && !L.meAv && !L.brand, tag + ' L7 top right = envelope + gear only: no photo bubble, no BG logo icon', { btns: L.actsBtns, imgs: L.actsImgs, meAv: L.meAv, brand: L.brand });
    ok(L2.imgs === 0 && !L2.av && L2.gearHtml && L2.lbl === 'Settings' && L2.logo, tag + ' L8 still no photo after bgPaintMeBtn + a full Home repaint', L2);
    ok(L.gearUse === '#bn2-gear' && L.gearSym && L.gearLbl === 'Settings' && L.envLbl && /messages? (and|or) request/i.test(L.envLbl) && L.gearFill === 'none' && L.gearStroke === L.envStroke, tag + ' L9 gear = outline #bn2-gear, same outline stroke (width / caps / joins, no fill) as the envelope; aria-labels', { use: L.gearUse, sym: L.gearSym, lbl: L.gearLbl, env: L.envLbl, gs: L.gearStroke, es: L.envStroke, gf: L.gearFill });
    ok(L.env.w >= 44 && L.env.h >= 44 && L.gear.w >= 44 && L.gear.h >= 44 && L.env.r <= L.gear.l + 1 && Math.abs((L.env.t + L.env.b) - (L.gear.t + L.gear.b)) <= 2, tag + ' L10 [envelope][gear] one row, envelope left, centred, 44px each', { env: L.env, gear: L.gear });
    ok(L.badge, tag + ' L11 unread badge still on the envelope');
    ok(L.photo && L.photo.w >= 44 && L.tile0 && L.gear.b <= L.tile0.t, tag + ' L12 left photo bubble 44px; icons clear the tiles', { photo: L.photo, tile0: L.tile0, gear: L.gear });
    ok(!N.errs.length, tag + ' no page errors', N.errs);
    console.log('  ' + tag + ': card ' + (O ? oldH + ' -> ' : '') + L.h + 'px, logo ' + (L.logo && L.logo.vis ? L.logo.box.w + 'x' + L.logo.box.h + ' (' + L.logo.src + ')' : 'hidden'));
    await N.ctx.close(); if (O) await O.ctx.close();
  }
  // width sweep: the logo never squeezes the header; hidden only under 360
  for (const W of [340, 360, 375, 414, 430]) {
    const N = await open(b, FILE, W, false); const L = await layout(N.p);
    ok(L.h <= V2182_H + (W < 360 ? 10 : 2) && !L.over.length && !L.clip.length && L.basisLines === 1 && L.idxRow && Math.abs(L.idxRow.rowH - L.idxRow.idxH) <= 2, W + ' S1 card height / no overflow / header on its lines', { h: L.h, over: L.over, clip: L.clip, b: L.basisLines, row: L.idxRow });
    ok(W < 360 ? (L.logo.vis && L.logo.box.t >= L.gear.b - 1 && L.logo.box.b <= L.tile0.t && L.logo.box.l >= L.txt.r) : (L.logo.vis && L.logo.box.l >= L.txt.r && L.logo.box.r <= L.env.l + 1 && L.logo.box.w >= 40), W + ' S2 logo ' + (W < 360 ? 'small, under the icons (v2185)' : 'visible between text and icons'), { logo: L.logo && L.logo.box, txt: L.txt, env: L.env });
    if (W === 430 && SHOT) await N.p.locator('#home-hcp-card').screenshot({ path: path.join(SHOT, 'home_logo_430_light.png') }).catch(() => {});
    await N.ctx.close();
  }
  // Stats tab card + Friends player card: no logo, no change from v2182 (same builder, Home-only opt-in)
  {
    const N = await open(b, FILE, 390, false);
    const S = await N.p.evaluate(async () => {
      const pl = window.__pl;
      const stats = buildHomeKpiHtml(pl, true), friend = buildHomeKpiHtml(pl, false, { name: 'Tyler OConnor' }), home = buildHomeKpiHtml(pl, true, { homeLogo: true });
      try { switchTab('stats'); } catch (e) {}
      await new Promise(r => setTimeout(r, 1500));
      const sc = document.getElementById('stats-kpi-card') || document.getElementById('stats-my-hcp');
      return { stats, friend, home, statsDomLogo: document.querySelectorAll('#panel-stats .bg-hk-logo, #panel-crew .bg-hk-logo, #panel-friends .bg-hk-logo').length, statsHasCard: !!(sc && sc.querySelector('.bg-hk-head')) };
    });
    if (SHOT) { await N.p.evaluate(() => { const h = [...document.querySelectorAll('#panel-stats .bg-hk-head')].find(x => x.getBoundingClientRect().height > 0); if (h) (h.closest('.card') || h.parentElement).setAttribute('data-qa-shot', '1'); });
      await N.p.locator('[data-qa-shot="1"]').first().screenshot({ path: path.join(SHOT, 'home_logo_stats_card_390.png'), timeout: 3000 }).catch(() => {}); }
    ok(!/bg-hk-logo/.test(S.stats) && !/bg-hk-logo/.test(S.friend) && /bg-hk-logo/.test(S.home), 'C1 only Home asks for the logo (Stats / Friends builder output has none)');
    ok(S.statsDomLogo === 0 && S.statsHasCard, 'C2 the Stats tab card renders with no logo', S);
    if (BASE) {
      const O = await open(b, BASE, 390, false);
      const OS = await O.p.evaluate(() => ({ stats: buildHomeKpiHtml(window.__pl, true), friend: buildHomeKpiHtml(window.__pl, false, { name: 'Tyler OConnor' }) }));
      ok(OS.stats === S.stats && OS.friend === S.friend, 'C3 Stats + Friends cards are byte-identical to v2182');
      await O.ctx.close();
    }
    ok(!N.errs.length, 'C no page errors', N.errs);
    await N.ctx.close();
  }
  // the iOS bundle: www/index.html resolves the logo from www/
  {
    const W = path.join(ROOT, 'www', 'index.html');
    if (fs.existsSync(W)) {
      const N = await open(b, W, 390, false); const L = await layout(N.p);
      ok(L.logo && L.logo.ok && L.logo.vis, 'I1 www/index.html (iOS bundle) loads the logo from www/', L.logo);
      await N.ctx.close();
    }
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n + '  qa_v2183_home_logo_gear'); process.exit(fails.length ? 1 : 0);
})();
