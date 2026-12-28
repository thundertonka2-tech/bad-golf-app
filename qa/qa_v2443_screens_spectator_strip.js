// qa/qa_v2443_screens_spectator_strip.js -- v2443 (overnight full test, "screens"): GPS while spectating a friend's round.
//   P1  every player chip in the "who to follow" strip can be brought on screen (at 320 wide the strip is narrower than the
//       names; the first chips used to hang off the left end of a flex-end row, where a scroller cannot go)
//   P2  when the chips fit (430 wide) the strip still sits against the right edge
//   P3  every chip is at least 44 x 44; the Score button still does nothing for a spectator; no page errors
//   node qa/qa_v2443_screens_spectator_strip.js golf-app.html        (fake Supabase, nothing live)
'use strict';
const X = require('./screens_v2443_lib.js'), L = X.L, { MARK_BOOT } = require('./mobile_surfaces.js');
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
(async () => {
  const { srv, base } = await X.startServer(process.argv[2] || 'golf-app.html'); const b = await L.launch();
  for (const vp of [[320, 568], [430, 932]]) {
    const p = await X.newPage(b, base, vp, { role: 'spectator' }); await L.boot(p, base); await p.evaluate(MARK_BOOT); const tag = vp[0] + ': ';
    await p.evaluate(() => { document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show')); openSpectateGps('SPEC1QA'); });
    await p.waitForSelector('#gps-spectate-bar .gps-spectate-chip', { timeout: 30000 }).catch(() => {});
    await p.waitForFunction(() => { const l = document.getElementById('gps-loading'); return !l || !l.classList.contains('show'); }, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const bar = document.getElementById('gps-spectate-bar'); if (!bar) return null; const br = bar.getBoundingClientRect(); const chips = [...bar.querySelectorAll('.gps-spectate-chip')];
      const see = c => { c.scrollIntoView({ inline: 'nearest', block: 'nearest' }); const q = c.getBoundingClientRect(); return q.left >= br.left - 1 && q.right <= br.right + 1; };
      const reach = chips.map(c => ({ t: c.innerText.trim(), ok: see(c), w: Math.round(c.getBoundingClientRect().width), h: Math.round(c.getBoundingClientRect().height) }));
      bar.scrollLeft = 0; const last = chips[chips.length - 1].getBoundingClientRect(); bar.scrollLeft = 1e6; const lastEnd = chips[chips.length - 1].getBoundingClientRect();
      return { reach, fits: bar.scrollWidth <= bar.clientWidth + 1, gapRight: Math.round(br.right - lastEnd.right), spect: (() => { try { return bgIsSpectating(); } catch (e) { return null; } })() }; });
    ok(!!r && r.reach.length >= 3, tag + 'the spectator strip shows a chip per player', r);
    if (r) {
      ok(r.reach.every(x => x.ok), tag + 'P1 every player chip can be brought on screen', r.reach);
      ok(r.reach.every(x => x.w >= 44 && x.h >= 44), tag + 'P3 every chip is at least 44 x 44', r.reach);
      if (r.fits) ok(r.gapRight <= 8, tag + 'P2 the chips sit against the right edge when they fit', r.gapRight);
      ok(r.spect === true, tag + 'this is spectate mode', r.spect);
    }
    const before = await p.evaluate(() => (document.querySelector('.panel.active') || {}).id + '|' + document.body.classList.contains('gps-open'));
    await p.evaluate(() => { const s = document.getElementById('gps-score'); if (s) s.click(); try { switchTab('score'); } catch (e) {} }); await p.waitForTimeout(700);
    const after = await p.evaluate(() => (document.querySelector('.panel.active') || {}).id + '|' + document.body.classList.contains('gps-open'));
    ok(before === after && !/panel-score/.test(after), tag + 'P3 Score does nothing for a spectator', { before, after });
    ok(!p.__errs.length, tag + 'no page errors', p.__errs.slice(0, 3));
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log((fails.length ? fails.length + ' FAILED' : 'All passed') + ' -- ' + n + ' checks (qa_v2443_screens_spectator_strip)'); fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
