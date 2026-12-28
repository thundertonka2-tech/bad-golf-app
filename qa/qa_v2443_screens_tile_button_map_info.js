// qa/qa_v2443_screens_tile_button_map_info.js -- v2443 (overnight full test, "screens"):
//   T1  the small buttons inside a game tile ("Show all 11 holes (5 earlier)", "Show only last 6 holes") are 44 px tall on a phone
//       (they were 36: the button-system small size beat the tile's own 44 px rule), on the Score screen and on the GPS card
//   T2  on the GPS map the map library's (i) credit button is still there and tappable beside the bottom buttons ...
//   T3  ... but with the Scorecard sheet open it is UNDER the sheet: a tap on the right end of "Back to map" closes the card
//   node qa/qa_v2443_screens_tile_button_map_info.js golf-app.html        (fake Supabase, nothing live)
'use strict';
const L = require('./lib_mobile.js'), { SURFACES, PRE, RESET, MARK_BOOT } = require('./mobile_surfaces.js');
const S = {}; SURFACES.forEach(s => { S[s.name] = 'await (' + s.open.toString() + ')();'; });
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
(async () => {
  const { srv, base } = await L.startServer(process.argv[2] || 'golf-app.html'); const b = await L.launch();
  const shut = p => p.evaluate(() => document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show')));   // the seeded friend request pops up by itself
  const go = async (p, body) => { await p.evaluate('(' + RESET.toString() + ')()').catch(() => {}); await p.evaluate('(async()=>{' + PRE + body + '})()'); await p.waitForTimeout(300); await shut(p); };
  for (const vp of [L.VIEWPORTS.main, L.VIEWPORTS.small]) {
    const p = await L.newPage(b, base, vp, {}); await L.boot(p, base); await p.evaluate(MARK_BOOT); const tag = vp.width + ': ';
    // T1 -- Score screen, every game tile open
    await go(p, S['score: game tiles all open']);
    const t1 = await p.evaluate(() => [...document.querySelectorAll('#score-game-tiles .bg-gt-card .bg-gt-btn')].filter(e => e.getClientRects().length).map(e => ({ t: e.innerText.trim().slice(0, 34), h: Math.round(e.getBoundingClientRect().height) })));
    ok(t1.length > 0, tag + 'T1 a "Show all holes" button is on an open game tile (Score)', t1);
    ok(t1.every(x => x.h >= 44), tag + 'T1 every small tile button is at least 44 px tall (Score)', t1);
    // T2 -- the map: the (i) is there and gets its own tap
    await go(p, S['gps: map']);
    await p.waitForFunction(() => { const l = document.getElementById('gps-loading'); return !l || !l.classList.contains('show'); }, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(300);
    const probe = () => p.evaluate(() => { const i = document.querySelector('#gps-overlay .maplibregl-ctrl-bottom-right .maplibregl-ctrl-attrib-button'); if (!i) return { none: true }; const r = i.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), hitI: !!(h && h.closest('.maplibregl-ctrl-attrib')), hit: h ? (h.id || String(h.className)).slice(0, 50) : '' }; });
    const m = await probe();
    if (m.none) { ok(true, tag + 'T2 (no map credit button in this build of the map library: nothing to overlap)'); }
    else {
      ok(m.w > 0 && m.hitI, tag + 'T2 the map credit (i) is tappable on the map', m);
      // T3 -- the Scorecard sheet lies over it
      await p.evaluate(() => document.getElementById('gps-scorecard').click()); await p.waitForTimeout(1000); await shut(p);
      const c = await probe(); const open = await p.evaluate(() => { const e = document.getElementById('gps-scorecard-panel'); return !!e && getComputedStyle(e).display !== 'none'; });
      ok(open, tag + 'T3 the Scorecard sheet opened');
      ok(!c.hitI, tag + 'T3 the (i) is under the Scorecard sheet, not on top of "Back to map"', c);
      const t3 = await p.evaluate(() => [...document.querySelectorAll('#gps-game-tiles .bg-gt-card .bg-gt-btn')].filter(e => e.getClientRects().length).map(e => ({ t: e.innerText.trim().slice(0, 34), h: Math.round(e.getBoundingClientRect().height) })));
      ok(t3.every(x => x.h >= 44), tag + 'T1 every small tile button is at least 44 px tall (GPS card)', t3);
      // a real tap where the (i) is drawn closes the card
      await shut(p); await p.touchscreen.tap(c.x, c.y); await p.waitForTimeout(700);
      const still = await p.evaluate(() => { const e = document.getElementById('gps-scorecard-panel'); return !!e && getComputedStyle(e).display !== 'none'; });
      const pop = await p.evaluate(() => !!document.querySelector('#gps-overlay .maplibregl-ctrl-attrib.maplibregl-compact-show'));
      ok(!pop, tag + 'T3 a tap there does not open the map credit');
      ok(!still, tag + 'T3 a tap on the right end of "Back to map" closes the card');
    }
    ok(!p.__errs.length, tag + 'no page errors', p.__errs.slice(0, 3));
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log((fails.length ? fails.length + ' FAILED' : 'All passed') + ' -- ' + n + ' checks (qa_v2443_screens_tile_button_map_info)'); fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
