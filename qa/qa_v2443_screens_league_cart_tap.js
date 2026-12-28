// qa/qa_v2443_screens_league_cart_tap.js -- v2443 (overnight full test, "screens"): League > Configure carts.
//   C1  the scorekeeper dot beside each player can be hit in a 44 x 44 area (it was the 20 px dot only), at 390 and 320
//   C2  a press 14 px off the dot's centre sets the scorekeeper (and the dot itself still looks 20 px)
//   C3  nothing on the sheet is wider than the phone
//   node qa/qa_v2443_screens_league_cart_tap.js golf-app.html        (fake Supabase, nothing live)
'use strict';
const L = require('./lib_mobile.js'), { PRE, RESET, MARK_BOOT } = require('./mobile_surfaces.js'), install = require('./mobile_audit_page.js'), ALLOW = require('./mobile_allow.js');
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
(async () => {
  const { srv, base } = await L.startServer(process.argv[2] || 'golf-app.html'); const b = await L.launch();
  for (const vp of [L.VIEWPORTS.main, L.VIEWPORTS.small]) {
    const p = await L.newPage(b, base, vp, {}); await L.boot(p, base); await p.evaluate(MARK_BOOT); await p.evaluate(install, ALLOW); const tag = vp.width + ': ';
    await p.evaluate('(' + RESET.toString() + ')()').catch(() => {});
    await p.evaluate('(async()=>{' + PRE + " switchTab('league'); await W(800); await lgOpenCarts('ls1', 'lw2', {}); await W(1500); document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show')); })()");
    await p.waitForSelector('.lg-cart-cap', { timeout: 20000 }).catch(() => {});
    const r = await p.evaluate(() => [...document.querySelectorAll('.lg-cart-cap')].map(e => { const t = window.__mq.tapBox(e); const q = e.getBoundingClientRect(); return { w: t.w, h: t.h, dot: Math.round(q.width) + 'x' + Math.round(q.height) }; }));
    ok(r.length >= 4, tag + 'C1 the carts sheet shows a scorekeeper dot per player', r.length);
    ok(r.every(x => x.w >= 43 && x.h >= 43), tag + 'C1 every scorekeeper dot has a 44 x 44 tap area', r);
    ok(r.every(x => x.dot === '20x20'), tag + 'C2 the dot still looks the same (20 px)', r);
    const pt = await p.evaluate(() => { const e = document.querySelector('.lg-cart-cap'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2 + 14, y: q.top + q.height / 2 + 14 }; });
    const c0 = await p.evaluate(() => (window.__fakeLog.rpcs.league_set_carts || 0));
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(1800);   // an exact point (a touch tap is nudged to the nearest control by the browser, which hides the problem)
    const c1 = await p.evaluate(() => (window.__fakeLog.rpcs.league_set_carts || 0));   // the fake backend does not keep the carts, so count the save
    ok(c1 === c0 + 1, tag + 'C2 a tap 14 px off the dot sets the scorekeeper (one save sent)', { before: c0, after: c1 });
    const wide = await p.evaluate(() => { const m = document.querySelector('#lg-carts-modal .modal'); return { page: document.documentElement.scrollWidth - innerWidth, sheet: m ? m.scrollWidth - m.clientWidth : 0 }; });
    ok(wide.page <= 1 && wide.sheet <= 1, tag + 'C3 nothing is wider than the phone', wide);
    ok(!p.__errs.length, tag + 'no page errors', p.__errs.slice(0, 3));
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log((fails.length ? fails.length + ' FAILED' : 'All passed') + ' -- ' + n + ' checks (qa_v2443_screens_league_cart_tap)'); fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
