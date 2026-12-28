// qa/qa_v2443_screens_scheduled_pill.js -- v2443 (overnight full test, "screens"): the "SCHEDULED" pill on the card of a scheduled
// round you were invited to (Rounds tab) stays on one line at 320 and 390 wide, and the card is not wider than the phone.
//   node qa/qa_v2443_screens_scheduled_pill.js golf-app.html        (fake Supabase, nothing live)
'use strict';
const L = require('./lib_mobile.js');
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 300)); };
(async () => {
  const { srv, base } = await L.startServer(process.argv[2] || 'golf-app.html'); const b = await L.launch();
  for (const vp of [L.VIEWPORTS.small, L.VIEWPORTS.main]) {
    const p = await L.newPage(b, base, vp, {}); await L.boot(p, base); const tag = vp.width + ': ';
    const r = await p.evaluate(() => { try { switchTab('rounds'); } catch (e) {} const host = document.getElementById('tourney-list') || document.querySelector('.panel.active'); host.style.display = 'block';
      const card = renderScheduledGameCard({ code: 'QAPILL', course: 'The Tribute Golf Links & Guest House at The Colony', players: 'Christopher Montgomery-Fitzgerald, Bartholomew Vandersloot, Kevin Wells, IDrive Bombs', createdAt: Date.now() }); host.prepend(card); card.scrollIntoView({ block: 'center' });
      const pill = [...card.querySelectorAll('span')].find(s => s.textContent === 'SCHEDULED'); const rg = document.createRange(); rg.selectNodeContents(pill.firstChild); const lines = new Set([...rg.getClientRects()].map(q => Math.round(q.top))).size;
      return { lines, h: Math.round(pill.getBoundingClientRect().height), wide: document.documentElement.scrollWidth - innerWidth, cardRight: Math.round(card.getBoundingClientRect().right), w: innerWidth }; });
    ok(r.lines === 1, tag + 'the SCHEDULED pill is on one line', r);
    ok(r.wide <= 1 && r.cardRight <= r.w + 1, tag + 'the card is not wider than the phone', r);
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log((fails.length ? fails.length + ' FAILED' : 'All passed') + ' -- ' + n + ' checks (qa_v2443_screens_scheduled_pill)'); fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
