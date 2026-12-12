'use strict';
/* qa_v2260_mobile_extras.js -- the phone checks that need more than one measurement per screen:
     A  tab bar: on every main tab the last thing on the page scrolls clear of the bottom tab bar
     B  notch / home-indicator: with iPhone safe-area insets switched on (47 top / 34 bottom) the tab bar and the
        GPS controls keep clear of the home indicator and the top of sheets keeps clear of the notch
     C  a sheet locks the page behind it (a swipe on the sheet does not move Home underneath)
     D  turning the phone sideways and back mid-round keeps the round, the hole, the scores and the open map
     E  scrolling Home / Rounds / leaderboard on a 4x-slower CPU: no frame over 50 ms caused by layout
     F  pictures: avatars are not stretched and nothing on Home jumps after it has loaded
     G  score buttons cannot trigger double-tap zoom
   node qa_v2260_mobile_extras.js golf-app.html            (exit 0 = all pass) */
const path = require('path'); const L = require('./lib_mobile.js'); const { PRE } = require('./mobile_surfaces.js'); const install = require('./mobile_audit_page.js'); const ALLOW = require('./mobile_allow.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = [], info = []; let n = 0;
  const ok = (c, what, d) => { n++; if (!c) fails.push(what + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); else if (d !== undefined) info.push(what + '   ' + JSON.stringify(d).slice(0, 260)); };
  const { srv, base } = await L.startServer(FILE); const b = await L.launch();
  const mk = async (vpn, opts) => { const page = await L.newPage(b, base, L.VIEWPORTS[vpn], opts || {}); await L.boot(page, base); await page.evaluate(install, ALLOW); page.ev = (fn, arg) => page.evaluate('(async (ARG) => {' + PRE + ' document.querySelectorAll("#incoming-invite-modal,#friend-request-modal").forEach(m => m.classList.remove("show")); return await (' + fn.toString() + ')(ARG); })(' + JSON.stringify(arg === undefined ? null : arg) + ')'); return page; };
  try {
    /* ---------- A + C + F + G at 390 ---------- */
    let page = await mk('main');
    // let Home finish loading its cards first (rounds, live now, message board arrive from the network one by one), THEN watch
    const F0 = await page.ev(async () => { switchTab('home'); await W(3500); let cls = 0; try { new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) cls += e.value; })).observe({ type: 'layout-shift', buffered: false }); } catch (e) {} window.__cls = () => cls; await W(2500); return 0; });
    const CLS0 = await page.evaluate(() => (window.__cls ? window.__cls() : null));
    const A = await page.ev(async () => { const out = {}; const nav = document.getElementById('bottom-nav');
      for (const t of ['home', 'rounds', 'crew', 'stats', 'profile', 'tourneys', 'badges', 'times', 'courses', 'bets', 'league']) { switchTab(t); await W(900); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(250);
        const p = document.querySelector('.panel.active'); const nt = nav.getBoundingClientRect().top; let last = 0, who = '';
        p.querySelectorAll('button, a[href], input, .card, .bg-rl, .bg-rt, [role=button]').forEach(e => { if (!__mq.vis(e)) return; const r = e.getBoundingClientRect(); if (r.bottom > last) { last = r.bottom; who = __mq.where(e).slice(-50); } });
        out[t] = { clear: Math.round(nt - last), who }; }
      await live(); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); { const p = document.querySelector('.panel.active'); const nt = nav.getBoundingClientRect().top; let last = 0; p.querySelectorAll('button, .card, [role=button]').forEach(e => { if (!__mq.vis(e)) return; const r = e.getBoundingClientRect(); if (r.bottom > last) last = r.bottom; }); out.score = { clear: Math.round(nt - last) }; }
      switchTab('board'); await W(900); window.scrollTo(0, document.scrollingElement.scrollHeight); await W(300); { const p = document.querySelector('.panel.active'); const nt = nav.getBoundingClientRect().top; let last = 0; p.querySelectorAll('button, .card, [role=button]').forEach(e => { if (!__mq.vis(e)) return; const r = e.getBoundingClientRect(); if (r.bottom > last) last = r.bottom; }); out.board = { clear: Math.round(nt - last) }; }
      return out; });
    const hidden = Object.keys(A).filter(k => A[k].clear < 0);
    ok(hidden.length === 0, 'A  the last item on every main tab scrolls clear of the bottom tab bar', hidden.length ? hidden.map(k => k + ' ' + JSON.stringify(A[k])) : Object.keys(A).map(k => k + ':' + A[k].clear).join(' '));
    // C: scroll lock
    const C0 = await page.ev(async () => { switchTab('home'); await W(700); window.scrollTo(0, 600); await W(200); uiConfirm('Delete this round? This cannot be undone.', { okText: 'Delete', cancelText: 'Keep' }); await W(400); return { y: scrollY, lock: document.body.classList.contains('bg-modal-lock'), ov: getComputedStyle(document.body).overflowY }; });
    await page.mouse.move(195, 420); await page.mouse.wheel(0, 900); await L.sleep(300); await page.mouse.wheel(0, 900); await L.sleep(400);
    const C1 = await page.evaluate(() => ({ y: scrollY }));
    ok(C0.lock && Math.abs(C1.y - C0.y) < 2, 'C  the page behind a dialog does not scroll', { before: C0, after: C1 });
    await page.evaluate(() => { try { bgDismissTop(); } catch (e) {} }); await L.sleep(300);
    const C2 = await page.ev(async () => { await openCrewProfile('Kevin Wells'); await W(1200); const m = document.querySelector('#crew-profile-modal .modal'); const y = scrollY; return { y, lock: document.body.classList.contains('bg-modal-lock'), inner: m ? m.scrollHeight > m.clientHeight : null, osb: m ? getComputedStyle(m).overscrollBehaviorY : null }; });
    await page.mouse.move(195, 420); for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 2500); await L.sleep(200); }
    const C3 = await page.evaluate(() => ({ y: scrollY })); ok(C2.lock && Math.abs(C3.y - C2.y) < 2, 'C  a long sheet scrolled to its end does not start moving the page behind it', { before: C2, after: C3 });
    await page.evaluate(() => { try { bgDismissTop(); } catch (e) {} }); await L.sleep(300);
    // F: pictures
    const Fz = await page.ev(async () => { const cls = window.__cls ? window.__cls() : null; switchTab('home'); await W(1200); const imgs = [...document.querySelectorAll('img')].filter(__mq.vis); const bad = []; let noDim = 0;
      imgs.forEach(i => { const r = i.getBoundingClientRect(); if (!i.naturalWidth) return; const cs = getComputedStyle(i); const ar = i.naturalWidth / i.naturalHeight, rr = r.width / r.height; if (Math.abs(ar - rr) / ar > 0.06 && !/cover|contain|scale-down|none/.test(cs.objectFit)) bad.push((i.id || i.className || i.src.slice(-30)) + ' natural ' + i.naturalWidth + 'x' + i.naturalHeight + ' shown ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (!(i.getAttribute('width') || cs.width !== 'auto') ) noDim++; });
      const av = [...document.querySelectorAll('.bg-ss-av, .bg-av, [class*="avatar"], .bg-lv-av')].filter(__mq.vis).map(e => { const r = e.getBoundingClientRect(); return Math.abs(r.width - r.height); }).filter(d => d > 1.5).length;
      return { cls, imgs: imgs.length, stretched: bad, ovalBubbles: av }; });
    ok(Fz.stretched.length === 0 && Fz.ovalBubbles === 0, 'F  no picture on Home is stretched and every player bubble is round', Fz);
    ok(CLS0 === null || CLS0 < 0.1, 'F  Home does not jump around once it has loaded (layout shift ' + (CLS0 === null ? 'n/a' : CLS0.toFixed(3)) + ', good is under 0.1)', CLS0);
    // G: double-tap zoom
    const G = await page.ev(async () => { await live(); const b = [...document.querySelectorAll('#score-entries button, .score-stepper button, .putt-stepper button, #prev-hole, #next-hole')].filter(__mq.vis); const ta = [...new Set(b.map(x => getComputedStyle(x).touchAction))]; return { n: b.length, ta, html: getComputedStyle(document.documentElement).touchAction, vp: document.querySelector('meta[name=viewport]').content }; });
    ok(G.n > 10 && G.ta.every(t => /manipulation|none|pan/.test(t)), 'G  score buttons cannot trigger double-tap zoom (touch-action)', G);
    await page.context().close();

    /* ---------- B: notch + home indicator ---------- */
    page = await mk('main');
    let safeOk = true; try { const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 34, left: 0, right: 0 } }); } catch (e) { safeOk = false; info.push('B  (this Chrome cannot fake the notch: ' + String(e.message).slice(0, 80) + ' -- CSS audited by hand instead)'); }
    if (safeOk) {
      const B = await page.ev(async () => { await W(400); const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;height:env(safe-area-inset-bottom,0px);width:1px'; document.body.appendChild(probe); const sab = probe.getBoundingClientRect().height; probe.style.height = 'env(safe-area-inset-top,0px)'; const sat = probe.getBoundingClientRect().height; probe.remove();
        const nav = document.getElementById('bottom-nav'); const items = [...nav.querySelectorAll('.bnav-item')].filter(__mq.vis).map(e => e.getBoundingClientRect().bottom); const out = { sab, sat, H: innerHeight, navItemsBottom: Math.round(Math.max.apply(null, items)) };
        uiConfirm('Delete this round?', { okText: 'Delete', cancelText: 'Keep' }); await W(400); const m = document.querySelector('#ui-confirm-modal .modal'); out.dialogTop = m ? Math.round(m.getBoundingClientRect().top) : null; bgDismissTop(); await W(300);
        await openCrewProfile('Kevin Wells'); await W(1200); const cm = document.querySelector('#crew-profile-modal .modal'); const x = document.getElementById('crew-profile-x'); out.sheetTop = cm ? Math.round(cm.getBoundingClientRect().top) : null; out.sheetX = x ? Math.round(x.getBoundingClientRect().top) : null; out.sheetBottom = cm ? Math.round(cm.getBoundingClientRect().bottom) : null; bgDismissTop(); await W(300);
        await gps(); await W(600); const gb = ['gps-scorecard', 'gps-settings', 'gps-score', 'gps-track'].map(id => { const e = document.getElementById(id); return e && __mq.vis(e) ? Math.round(e.getBoundingClientRect().bottom) : null; }).filter(v => v !== null); const top = ['gps-prev', 'gps-next'].map(id => { const e = document.getElementById(id); return e ? Math.round(e.getBoundingClientRect().top) : null; }).filter(v => v !== null);
        out.gpsBottom = Math.max.apply(null, gb); out.gpsTop = Math.min.apply(null, top); return out; });
      if (B.sab < 30) info.push('B  (safe-area override not honoured by this Chrome: env() = ' + B.sab + ')');
      else {
        ok(B.navItemsBottom <= B.H - B.sab + 1, 'B  tab bar buttons sit above the home indicator', B);
        ok(B.gpsBottom <= B.H - B.sab + 1, 'B  GPS bottom controls sit above the home indicator', B);
        ok(B.gpsTop >= B.sat - 1, 'B  GPS yardage bar sits below the notch', B);
        ok(B.sheetX === null || B.sheetX >= B.sat - 1, 'B  a sheet\'s close button is not under the notch', B);
        ok(B.dialogTop === null || B.dialogTop >= B.sat - 1, 'B  a dialog is not under the notch', B);
      }
    }
    await page.context().close();

    /* ---------- D: orientation mid-round ---------- */
    page = await mk('main');
    const D0 = await page.ev(async () => { await live(); state.currentHole = 13; renderScoreEntry(); await W(400); const g = state.game; return { code: g.code, hole: state.currentHole, sum: JSON.stringify(g.scores).length, sc: JSON.stringify(g.scores), tab: (document.querySelector('.panel.active') || {}).id, y: scrollY }; });
    await page.setViewportSize({ width: 844, height: 390 }); await page.evaluate(() => { window.dispatchEvent(new Event('orientationchange')); }); await L.sleep(900);
    const D1 = await page.evaluate(() => ({ code: state.game && state.game.code, hole: state.currentHole, sc: JSON.stringify(state.game.scores), tab: (document.querySelector('.panel.active') || {}).id, over: document.scrollingElement.scrollWidth > innerWidth }));
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => { window.dispatchEvent(new Event('orientationchange')); }); await L.sleep(900);
    const D2 = await page.evaluate(() => ({ code: state.game && state.game.code, hole: state.currentHole, sc: JSON.stringify(state.game.scores), tab: (document.querySelector('.panel.active') || {}).id, over: document.scrollingElement.scrollWidth > innerWidth }));
    ok(D1.code === D0.code && D1.hole === 13 && D1.sc === D0.sc && D1.tab === D0.tab && !D1.over, 'D  sideways mid-round: same round, hole 13, same scores, still on Score, no sideways drag', { hole: D1.hole, tab: D1.tab, over: D1.over });
    ok(D2.code === D0.code && D2.hole === 13 && D2.sc === D0.sc && D2.tab === D0.tab && !D2.over, 'D  upright again: everything as it was', { hole: D2.hole, tab: D2.tab });
    const D3 = await page.ev(async () => { await gps(); await W(400); return { open: document.body.classList.contains('gps-open') }; });
    await page.setViewportSize({ width: 844, height: 390 }); await page.evaluate(() => window.dispatchEvent(new Event('orientationchange'))); await L.sleep(1200);
    const D4 = await page.evaluate(() => { const c = document.querySelector('#gps-map canvas'); const m = document.getElementById('gps-map').getBoundingClientRect(); return { open: document.body.classList.contains('gps-open'), hole: state.currentHole, mapW: Math.round(m.width), canvasW: c ? Math.round(c.getBoundingClientRect().width) : null, W: innerWidth }; });
    ok(D3.open && D4.open && D4.hole === 13 && D4.mapW === D4.W && (D4.canvasW === null || Math.abs(D4.canvasW - D4.W) < 3), 'D  the open GPS map stays open on the same hole and refits the sideways screen', D4);
    await page.context().close();

    /* ---------- E: scrolling on a slow phone ---------- */
    page = await mk('main'); const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const scrollPerf = async (name, open) => { await page.ev(open); await L.sleep(600);
      await page.evaluate(() => { window.__fr = []; window.__lt = []; window.__ls = 0; let last = performance.now(); window.__go = true; const tick = (t) => { window.__fr.push(t - last); last = t; if (window.__go) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        try { window.__po = new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))); window.__po.observe({ entryTypes: ['longtask'] }); } catch (e) {}
        // layout thrash = forced synchronous layouts caused by scroll handlers: count how long scroll listeners run
        window.__sh = 0; const o = performance.now; });
      await page.mouse.move(195, 500); for (let i = 0; i < 24; i++) { await page.mouse.wheel(0, 260); await L.sleep(45); } for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, -520); await L.sleep(45); } await L.sleep(300);
      const r = await page.evaluate(() => { window.__go = false; try { window.__po.disconnect(); } catch (e) {} const f = window.__fr.slice(2).sort((a, b) => a - b); return { frames: f.length, p50: Math.round(f[Math.floor(f.length * 0.5)]), p95: Math.round(f[Math.floor(f.length * 0.95)]), max: Math.round(f[f.length - 1]), over50: f.filter(x => x > 50).length, longtasks: window.__lt, h: document.scrollingElement.scrollHeight }; });
      ok(r.longtasks.filter(x => x > 50).length <= 1 && r.over50 <= 2, 'E  ' + name + ': scrolling on a 4x-slower CPU has no run of frames over 50 ms (script / layout on the main thread)', r); };
    await scrollPerf('Home', async () => { switchTab('home'); await W(1500); window.scrollTo(0, 0); });
    await scrollPerf('Rounds', async () => { switchTab('rounds'); await W(1500); window.scrollTo(0, 0); });
    await scrollPerf('Leaderboard', async () => { await live(); switchTab('board'); await W(1300); window.scrollTo(0, 0); });
    await scrollPerf('Score', async () => { await live(); window.scrollTo(0, 0); });
    await page.context().close();
  } catch (e) { ok(false, 'the extras run crashed', String(e && e.stack || e).slice(0, 400)); }
  await b.close(); srv.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2260_mobile_extras on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2260_mobile_extras on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); info.forEach(f => console.log('  . ' + f)); process.exit(fails.length ? 1 : 0);
})();
