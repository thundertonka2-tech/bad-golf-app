// qa/qa_v2182_homecard_b.js -- v2182 Tyler 12/03 home card B: the Home stats card restyle (photo bubble + "Handicap index"
// + big blue index + trend pill + basis; [envelope] [logo] top right with the Me bubble under the logo; 2 rows of 4 compact tiles).
// Tyler: "make sure all the buttons work and are not affected by this change."
//   For every tap target on the card (8 stat tiles, the photo bubble with and without a photo, the envelope, the Me
//   bubble) a REAL click is made and the result recorded: which handler ran (with its arguments) and which sheet / menu /
//   tab opened. The result must equal the result the pre-B build gives (recorded below in EXPECT; pass a pre-B build as a
//   second argument to compare live as well).  Plus layout: 390 light / 320 dark, no overflow, card not taller than
//   before (+2px), 44px buttons, the logo image loaded, the unread badge still on the envelope.
//   node qa/qa_v2182_homecard_b.js golf-app.html [golf-app.v2182base.html]
const { chromium } = require('playwright'), path = require('path');
const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const BASE = process.argv[3] ? path.resolve(process.argv[3]) : null;
const SHOT = process.env.QA_SHOTS || '';
// Card heights the pre-B build measured with this exact data (390 light / 320 dark), used when no base build is passed.
const OLD_H = { '390 photo': 341, '390 nophoto': 344, '320 photo': 383, '320 nophoto': 386 };
// label in the pre-B build -> label in B
const TILES = [['Rounds', 'Rounds'], ['Avg Score', 'Avg'], ['Best Round', 'Best'], ['Best Diff.', 'Best diff'], ['Lifetime units', 'Units'],
  ['Putts / Round', 'Putts'], ['GIR %', 'GIR'], ['Fairway %', 'FW']];
// what each tap does (pre-B build). fn + args + what is on screen afterwards.
const EXPECT = {
  'tile:Rounds': 'openStatRounds("Tyler OConnor","score") => sheet:stat-rounds-ov',
  'tile:Avg Score': 'openStatRounds("Tyler OConnor","score") => sheet:stat-rounds-ov',
  'tile:Best Round': 'openBestRound("Tyler OConnor","gross") => sheet:round-card-ov',
  'tile:Best Diff.': 'openBestRound("Tyler OConnor","diff") => sheet:round-card-ov',
  'tile:Lifetime units': 'openBetHistory("bh_tyleroconnor") => sheet:bet-hist-modal',
  'tile:Putts / Round': 'openStatRounds("Tyler OConnor","putts") => sheet:stat-rounds-ov',
  'tile:GIR %': 'openStatRounds("Tyler OConnor","gir") => sheet:stat-rounds-ov',
  'tile:Fairway %': 'openStatRounds("Tyler OConnor","fairway") => sheet:stat-rounds-ov',
  'photo:photo': 'openEditProfile() => sheet:edit-profile-modal',
  'photo:nophoto': 'pickMyProfilePhoto() => none',
  // the index number is not a button (with a photo it never was; with no photo it used to sit INSIDE the blue bubble,
  // which is now the initials bubble beside it and still opens the photo picker -- photo:nophoto above)
  'index': 'none => none',
  'envelope': 'bgOpenInbox() => sheet:bg-inbox-modal',
  'me': 'bgToggleMeMenu() => menu:My clubs|My shots|Profile',
  'me:Profile': 'none => nav:profile',
};

function fixture(withPhoto) {
  const diffs = [6.1, 3.4, 15.3, 11.6, 8.7, 3.1, 4.6, -0.2, 7.7, 3.8, 7.8, 6.1, 10.2, 12.0, 6.9, 11.1, 11.4, 10.4, 6.1, 4.4];
  const now = Date.UTC(2026, 11, 2, 15);
  const pars = new Array(18).fill(4);
  const hist = diffs.map((d, i) => ({ date: now - i * 3 * 864e5, differential: d, gross: Math.round(72 + d), course: 'Buffalo Creek Golf Club', rating: 71, slope: 125, pars,
    holesScored: 18, complete: true, money: (i % 3 === 0 ? -12 : 75) + i, putts: 31 + (i % 4), puttHoles: 18, trackedPutts: true, girs: 7 + (i % 3), girHoles: 18,
    fairways: 6 + (i % 4), fairwayHoles: 14, trackedFairways: true, trackedGirs: true }));
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAJ0lEQVR4nGNgYGD4z4AKGJE5/xkYGJj+M2AFjMgS/zEVIEuQZgcA3RkFBa0n+rQAAAAASUVORK5CYII=';
  return { name: 'Tyler OConnor', email: 'qa@x.com', hcp: 4.2, scoreHistory: hist, avatar: withPhoto ? PNG : null };
}

async function run(b, file, W, dark, withPhoto, shotName) {
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + file); await p.waitForTimeout(2300);
  await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const pl = fixture(withPhoto);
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
    await new Promise(r => setTimeout(r, 400)); try { await bgPaintMeBtn(); } catch (e) {}   // the name -> photo map fills a beat later
    // spies: record the handler + its arguments, then run the real thing
    window.__calls = []; window.__nav = [];
    const wrap = (nm, run) => { const o = window[nm]; if (typeof o !== 'function') return; window[nm] = function () { window.__calls.push(nm + '(' + [...arguments].map(a => JSON.stringify(a)).join(',') + ')'); return run ? o.apply(this, arguments) : undefined; }; };
    ['openStatRounds', 'openBestRound', 'openBetHistory', 'openEditProfile', 'openAvatarZoom', 'bgOpenInbox', 'bgToggleMeMenu'].forEach(n => wrap(n, true));
    wrap('pickMyProfilePhoto', false);   // would open the OS file picker
    const _sw = window.switchTab; window.switchTab = function (t) { window.__nav.push(t); return _sw.apply(this, arguments); };
  }, { dark, pl });
  await p.waitForTimeout(300);
  const L = await p.evaluate(() => {
    const roster0 = () => (window.__pl && window.__pl.scoreHistory) || [];
    const card = document.getElementById('home-hcp-card'), cr = card.getBoundingClientRect();
    const over = [...card.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 0.5 || r.left < cr.left - 0.5); }).map(e => (e.id || e.className || e.tagName) + '');
    const clip = [...card.querySelectorAll('#home-my-hcp div')].filter(e => e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').map(e => e.textContent);
    const box = id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top - cr.top), left: Math.round(r.left), right: Math.round(r.right), vis: r.width > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' }; };
    const logo = document.getElementById('bg-brand-mark');
    const cnt = document.getElementById('bg-inbox-count'), env = document.getElementById('bg-inbox-btn');
    const cntR = cnt.getBoundingClientRect(), envR = env.getBoundingClientRect();
    const ph = document.querySelector('#home-my-hcp [onclick*="openEditProfile"], #home-my-hcp [onclick*="pickMyProfilePhoto"]');
    const phR = ph ? ph.getBoundingClientRect() : null;
    const idx = document.querySelector('#home-my-hcp .bg-hk-idx');
    const tr = document.querySelector('#home-my-hcp .bg-hk-tr');
    const units = [...document.querySelectorAll('#home-my-hcp *')].find(e => !e.children.length && e.textContent.trim() === 'Units');
    const uVal = units && units.previousElementSibling;
    const tiles = [...document.querySelectorAll('#home-my-hcp .bg-hk-t')];
    const headTxt = (document.querySelector('#home-my-hcp .bg-hk-head') || {}).innerText || '';
    const bs = document.querySelector('#home-my-hcp .bg-hk-basis'); const basisLines = bs ? Math.round(bs.getBoundingClientRect().height / parseFloat(getComputedStyle(bs).lineHeight)) : 0;
    let want = ''; try { want = fmtHcp(calcHandicapIndex(roster0()).index); } catch (e) {}
    return { want, h: Math.round(cr.height), over, clip, env: box('bg-inbox-btn'), me: box('bg-me-btn'), logo: box('bg-brand-mark'),
      logoOk: !!(logo && logo.complete && logo.naturalWidth > 0), logoSrc: logo && logo.getAttribute('src'),
      badge: getComputedStyle(cnt).display !== 'none' && cnt.textContent.trim() === '1' && cntR.left >= envR.left - 6 && cntR.right <= envR.right + 6,
      photo: phR ? { w: Math.round(phR.width), h: Math.round(phR.height) } : null,
      idx: idx ? { t: idx.textContent, fs: getComputedStyle(idx).fontSize, c: getComputedStyle(idx).color } : null,
      tr: tr ? { t: tr.textContent, c: getComputedStyle(tr).color, bg: getComputedStyle(tr).backgroundColor } : null,
      units: uVal ? { t: uVal.textContent, c: getComputedStyle(uVal).color, fs: getComputedStyle(uVal).fontSize } : null,
      tiles: tiles.map(t => { const r = t.getBoundingClientRect(); return { top: Math.round(r.top), w: Math.round(r.width), lbl: t.lastElementChild.textContent }; }),
      headTxt, basisLines, cardTop: Math.round(cr.top) };
  });
  if (shotName && SHOT) await p.locator('#home-hcp-card').screenshot({ path: path.join(SHOT, shotName) }).catch(() => {});
  // ---- the taps ----
  const R = {};
  // before each tap: remember what is on the page, so whatever the tap opens can be named (and removed again)
  const cleanup = async () => p.evaluate(async () => {
    try { bgCloseMeMenu(); } catch (e) {}
    if (window.__pre) [...document.body.children].forEach(x => { if (!window.__pre.has(x)) x.remove(); });
    document.querySelectorAll('.modal-overlay.show').forEach(x => { if (!(window.__preShow || new Set()).has(x)) x.classList.remove('show'); });
    document.body.style.overflow = '';
    try { window.switchTab('home'); } catch (e) {}
    await new Promise(r => setTimeout(r, 200));
    window.__pre = new Set(document.body.children); window.__preShow = new Set(document.querySelectorAll('.modal-overlay.show'));
    window.__calls = []; window.__nav = [];
  });
  const outcome = async () => {
    await p.waitForTimeout(900);
    return p.evaluate(() => {
      const vis = x => { const cs = getComputedStyle(x); return cs.display !== 'none' && cs.visibility !== 'hidden' && x.getBoundingClientRect().height > 0; };
      const shown = [...document.body.children].filter(x => !window.__pre.has(x) && vis(x) && !/bg-me-(menu|scrim)|toast/.test(x.className || '')).map(x => 'sheet:' + (x.id || String(x.className).split(' ')[0] || x.tagName));
      document.querySelectorAll('.modal-overlay.show').forEach(x => { if (!window.__preShow.has(x) && vis(x)) shown.push('sheet:' + x.id); });
      const m = document.querySelector('.bg-me-menu'); if (m) shown.push('menu:' + [...m.querySelectorAll('button')].map(x => x.textContent.trim()).join('|'));
      return (window.__calls.length ? window.__calls.join(' + ') : 'none') + ' => ' + (shown.length ? [...new Set(shown)].sort().join(',') : (window.__nav.length ? 'nav:' + window.__nav[0] : 'none'));
    });
  };
  const clickEl = async (handle) => { const bb = await handle.boundingBox(); if (!bb) return false; await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); return true; };
  for (const [oldL, newL] of TILES) {
    await cleanup(); await p.waitForTimeout(1200);
    const h = await p.evaluateHandle(({ oldL, newL }) => { const lab = [...document.querySelectorAll('#home-my-hcp *')].find(e => !e.children.length && (e.textContent.trim() === newL || e.textContent.trim() === oldL)); if (!lab) return null; let t = lab; while (t && t.id !== 'home-my-hcp' && !t.getAttribute('onclick')) t = t.parentElement; return (t && t.id !== 'home-my-hcp') ? t : lab.parentElement; }, { oldL, newL });
    const el = h.asElement(); R['tile:' + oldL] = el && await clickEl(el) ? await outcome() : 'not found';
  }
  await cleanup(); await p.waitForTimeout(1200);
  { const el = await p.$('#home-my-hcp [onclick*="openEditProfile"], #home-my-hcp [onclick*="pickMyProfilePhoto"]'); R['photo:' + (withPhoto ? 'photo' : 'nophoto')] = el && await clickEl(el) ? await outcome() : 'not found'; }
  await cleanup(); await p.waitForTimeout(1200);
  { const el = await p.evaluateHandle(() => document.querySelector('#home-my-hcp .bg-hk-idx') || [...document.querySelectorAll('#home-my-hcp *')].find(e => !e.children.length && /^\d+\.\d$/.test(e.textContent.trim())));
    const e2 = el.asElement(); R['index'] = e2 && await clickEl(e2) ? await outcome() : 'not found'; }
  await cleanup(); await p.waitForTimeout(1200);
  { await p.click('#bg-inbox-btn'); R['envelope'] = await outcome(); }
  await cleanup(); await p.waitForTimeout(1200);
  { await p.click('#bg-me-btn'); R['me'] = await outcome();
    await p.waitForTimeout(1200); const it = await p.$('.bg-me-menu button[data-act="profile"]'); if (it) { await p.evaluate(() => { window.__calls = []; window.__nav = []; window.__pre = new Set(document.body.children); }); await it.click(); R['me:Profile'] = await outcome(); } else R['me:Profile'] = 'not found'; }
  await ctx.close();
  return { L, R, errs };
}

(async () => {
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    for (const withPhoto of [true, false]) {
      const tag = W + (dark ? ' dark' : '') + (withPhoto ? ' photo' : ' nophoto'), hk = W + (withPhoto ? ' photo' : ' nophoto');
      const N = await run(b, FILE, W, dark, withPhoto, 'homecard_after_' + W + (dark ? '_dark' : '') + (withPhoto ? '' : '_nophoto') + '.png');
      if (process.env.QA_DUMP) console.log(tag, JSON.stringify(N, null, 1));
      let oldH = OLD_H[hk], O = null;
      if (BASE) { O = await run(b, BASE, W, dark, withPhoto, 'homecard_before_' + W + (dark ? '_dark' : '') + (withPhoto ? '' : '_nophoto') + '.png'); oldH = O.L.h; }
      // buttons: every tap does exactly what it did before
      for (const k of Object.keys(N.R)) {
        const want = EXPECT[k];
        ok(N.R[k] === want, tag + ' TAP ' + k + ' -> ' + want, N.R[k]);
        if (O && !(k === 'index' && !withPhoto)) ok(N.R[k] === O.R[k], tag + ' TAP ' + k + ' same as the pre-B build', { before: O.R[k], after: N.R[k] });
      }
      ok(Object.keys(N.R).length === 8 + 5, tag + ' all 13 tap targets were exercised', Object.keys(N.R));
      // layout
      const L = N.L;
      ok(L.h <= oldH + 2, tag + ' L1 card is not taller than before (' + oldH + 'px)', L.h);
      ok(!L.over.length && !L.clip.length, tag + ' L2 nothing runs past the card or is clipped', { over: L.over, clip: L.clip });
      ok(L.env && L.env.vis && L.env.w >= 44 && L.env.h >= 44 && L.me && L.me.vis && L.me.w >= 44 && L.me.h >= 44, tag + ' L3 envelope and Me menu button (gear since v2183) are 44px buttons', { env: L.env, me: L.me });
      ok(L.photo && L.photo.w >= 44 && L.photo.h >= 44, tag + ' L4 the photo bubble is a 44px target', L.photo);
      // v2183 Tyler 12/03 home logo: ON PURPOSE -- the BG logo icon (#bg-brand-mark) and the Me bubble are gone from the top
      // right; #bg-me-btn is now a settings gear on the envelope's row (the mascot logo is tested in qa_v2183_home_logo_gear).
      ok(!L.logo, tag + ' L5 the BG logo icon is gone from the top right (v2183)', { logo: L.logo });
      ok(L.env && L.me && Math.abs((L.me.top + L.me.h / 2) - (L.env.top + L.env.h / 2)) <= 2 && L.env.right <= L.me.left + 2,
        tag + ' L6 [envelope] [gear] on one line, centred with each other, envelope on the left (v2183)', { env: L.env, me: L.me });
      ok(L.me && L.tiles.length && L.me.top + L.me.h <= L.tiles[0].top - L.cardTop + 2, tag + ' L6b the Me menu button clears the tiles', { me: L.me, tile0: L.tiles[0], cardTop: L.cardTop });
      ok(L.badge, tag + ' L7 the unread count still shows on the envelope');
      ok(L.idx && L.idx.t === L.want && Math.abs(parseFloat(L.idx.fs) - 34) <= 2 && (dark ? /63, 143, 214/.test(L.idx.c) : /24, 95, 165/.test(L.idx.c)), tag + ' L8 index big and blue (#185FA5 / dark #3F8FD6)', L.idx);
      ok(L.tr && /^▲ \d\.\d$/.test(L.tr.t), tag + ' L9 the trend is a small pill "▲ n.n" (index went up = worse)', L.tr);
      ok(/Handicap index/.test(L.headTxt) && /avg of lowest 8 of 20/.test(L.headTxt) && L.basisLines === 1, tag + ' L10 "Handicap index" + "avg of lowest 8 of 20"', L.headTxt);
      ok(L.tiles.length === 8 && new Set(L.tiles.map(t => t.top)).size === 2 && L.tiles.map(t => t.lbl).join('|') === TILES.map(t => t[1]).join('|'), tag + ' L11 2 rows of 4 tiles: Rounds Avg Best Best diff / Units Putts GIR FW', L.tiles);
      ok(L.units && /^\+\d+$/.test(L.units.t) && /^rgb\((23, 122, 49|74, 222, 128)\)$/.test(L.units.c) && Math.abs(parseFloat(L.units.fs) - 17) <= 1, tag + ' L12 Units keeps its green sign colour, ~17px', L.units);
      ok(!N.errs.length, tag + ' no page errors', N.errs);
      console.log('  ' + tag + ': card ' + (O ? O.L.h + ' -> ' : '') + L.h + 'px');
    }
  }
  // trend pill: better (green ▼), worse (red ▲), stable (neutral) -- direction + amount from the same calc as before
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(2000);
    const T = await p.evaluate(() => {
      const mk = diffs => ({ name: 'Q', scoreHistory: diffs.map((d, i) => ({ date: Date.UTC(2026, 10, 30) - i * 864e5, differential: d, gross: 80, complete: true })) });
      const out = {};
      const cases = { worse: [1, 1, 1, 1, 1, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9].map((d, i) => i < 5 ? 2 : 6), better: [], stable: new Array(20).fill(5) };
      cases.worse = [6.1, 3.4, 15.3, 11.6, 8.7, 3.1, 4.6, -0.2, 7.7, 3.8, 7.8, 6.1, 10.2, 12.0, 6.9, 11.1, 11.4, 10.4, 6.1, 4.4];   // the card fixture: index went up
      cases.better = [2, 2, 2, 2, 2].concat(new Array(15).fill(6));                  // newest 5 are better
      for (const k in cases) {
        const pl = mk(cases[k]); const h = document.createElement('div'); h.innerHTML = buildHomeKpiHtml(pl, false);
        const tr = h.querySelector('.bg-hk-tr'); const calc = calcHandicapIndex(pl.scoreHistory), older = calcHandicapIndex([...pl.scoreHistory].sort((a, b) => b.date - a.date).slice(5));
        out[k] = { t: tr ? tr.textContent : null, cls: tr ? tr.className : null, title: tr ? tr.getAttribute('title') : null, delta: +(calc.index - older.index).toFixed(1) };
      }
      return out;
    });
    ok(T.worse.t === '▲ ' + Math.abs(T.worse.delta).toFixed(1) && /--up/.test(T.worse.cls) && /worse/.test(T.worse.title), 'T1 worse: red "▲ n.n" pill', T.worse);
    ok(T.better.t === '▼ ' + Math.abs(T.better.delta).toFixed(1) && /--down/.test(T.better.cls) && /better/.test(T.better.title), 'T2 better: green "▼ n.n" pill', T.better);
    ok(/--flat/.test(T.stable.cls || '') && /Stable/.test(T.stable.t || ''), 'T3 no change: neutral pill', T.stable);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n + '  qa_v2182_homecard_b'); process.exit(fails.length ? 1 : 0);
})();
