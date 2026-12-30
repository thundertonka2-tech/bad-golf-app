// qa/qa_v2179_tourney_fixes.js -- v2179 overnight QA (tourney): one check per bug fixed by patches/01..08 (each fails on
// v2178 and passes with the patch). Synthetic events from qa_v2179_tourney_specs.js.
//   node qa/qa_v2179_tourney_fixes.js golf-app.html
const L = require('./qa_v2179_tourney_lib.js'); const S = require('./qa_v2179_tourney_specs.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const run = async (key, W, dark, fn) => { const { ctx, p, errs } = await L.openPage(b, W, dark, FILE); const spec = L.withGross(S[key](), 1);
    const r = await p.evaluate(`(async () => { const spec = ${JSON.stringify(spec)}; const E = __qaBuild(spec); __qaInstall(E, spec.me); const T = E.T; const raw = E.rows;
      const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\\s+/g, ' ').trim(); ${fn} })()`);
    await ctx.close(); return { r, errs }; };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    // 01 -- Board, Tournament total, Best Ball Pool event: the per-game breakdown tiles are the players, not the pool table
    { const { r, errs } = await run('evD', W, dark, `state.game = raw[0].data; _t2BoardFilterScope[raw[0].code] = 'total'; switchTab('board'); renderBoard(); await wait(2600);
        const bd = document.getElementById('money-breakdown'); return { cards: [...bd.querySelectorAll('.bg-bd-card .bg-bd-nm')].map(x => N(x.textContent)), tot: [...bd.querySelectorAll('.bg-bd-card .bg-bd-tot b')].map(x => N(x.textContent)),
          ini: [...bd.querySelectorAll('.bg-bd-card [data-av-ini]')].map(x => x.getAttribute('data-av-ini')) };`);
      ok(r.cards.length === 8 && r.cards.includes('MC') && !r.cards.some(c => /Winner|\//.test(c)) && !r.tot.includes('F') && r.ini.every(i => /^[A-Z]{1,2}$/.test(i)), '01 ' + tag + ' Board breakdown: a tile per player (not the Best Ball Pool table: no "F Units", no broken bubble)', r);
      ok(!errs.length, '01 ' + tag + ' no page errors', errs); }
    // 02 -- a 2-day event, scramble pool on day 2 only: it pays
    if (!dark) { const { r } = await run('evE', W, dark, `const pay = await t2ComputeCombinedPayouts(T); const sc = pay.byGame.find(x => x.key === 'Scramble (field)'); return { sc: sc && sc.money, sum: pay.rows.reduce((a, x) => a + x.net, 0) };`);
      ok(r.sc && r.sc['kevin wells'] === 20 && r.sc['robert homan'] === -20 && Math.abs(r.sum) < 0.01, '02 multi-day: the day-2 Scramble pool pays (winners +20, the rest -20)', r); }
    // 03 -- the field Birdie Bump tile has the field's birdies and units, not "No units yet"
    { const { r } = await run('evA', W, dark, `state.game = raw[0].data; state.currentHole = 18; switchTab('score'); renderScoreEntry(); bgFieldLive(state.game); await wait(500); bgFieldLiveRepaint(); await wait(900);
        const t = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(x => /Birdie Bump/.test(x.querySelector('.bg-gt-name').textContent)); if (!t) return { none: true };
        if (!t.classList.contains('bg-gt-open')) { t.querySelector('.bg-gt-row').click(); await wait(200); }
        const t2 = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(x => /Birdie Bump/.test(x.querySelector('.bg-gt-name').textContent));
        return { txt: N(t2.innerText), rows: t2.querySelectorAll('.bg-gt-pl').length, pill: N((t2.querySelector('.bg-gt-pill') || {}).textContent), firstPool: N(document.querySelectorAll('#score-game-tiles .bg-gt-card .bg-gt-name')[1].textContent), names: [...document.querySelectorAll('#score-game-tiles .bg-gt-card .bg-gt-name')].map(x => N(x.textContent)) };`);
      ok(r.rows === 8 && !/No units yet/.test(r.txt) && /MC Donk/.test(r.txt) && /\+26/.test(r.txt) && /3 birdies/.test(r.txt) && /Tied \+26/.test(r.txt), '03 ' + tag + ' Score: the field Birdie Bump tile lists the field with birdies + units (Tied +26)', r);
      // v2182 Tyler decision Q13: every field pool has a tile, in the Tournament Summary's order -- Birdie Bump sits after Skins / CTP / Low Net
      ok(r.names[0] === 'Quota pool' && r.names.indexOf('Birdie Bump') > 0 && r.names.slice(0, r.names.indexOf('Birdie Bump')).every(n => /Quota pool|Skins|Long Putt|Closest|Greenie|Low Net|GIRs|Putts/.test(n)), '03 ' + tag + ' it sits with the pools (Quota pool first, the Summary order after it)', r.names); }
    // 04 + 05 + 07 -- Event Leaderboard: Birdie Bump tie names both; Quota pool places each get their own bubble; Who pays who
    { const { r } = await run('evA', W, dark, `state.game = raw[0].data; await openEventLeaderboard(T); await wait(2600); const ov = [...document.querySelectorAll('.modal-overlay.show')].pop();
        const tiles = [...ov.querySelectorAll('.bg-pot-tile')]; const bb = tiles.find(x => /Birdie Bump/.test(x.textContent)), q = tiles.find(x => /^Quota/.test(N(x.querySelector('.bg-pot-nm').textContent)));
        return { bb: bb ? [...bb.querySelectorAll('.bg-pot-wn')].map(x => N(x.textContent)) : null, q: q ? [...q.querySelectorAll('.bg-pot-win .bg-pot-cw')].map(x => N(x.querySelector('.bg-pot-hole').textContent) + ' ' + N(x.querySelector('.bg-pot-wn > span').textContent)) : null, qi: q ? [...q.querySelectorAll('.bg-pot-win .bg-pot-w [data-av-ini]')].map(x => x.getAttribute('data-av-ini')) : null,
          heads: [...ov.querySelectorAll('h3')].map(h => N(h.textContent)) };`);
      ok(r.bb && r.bb.includes('MC Donk') && r.bb.includes('Tim Payne'), '04 ' + tag + ' Tournament Summary: the Birdie Bump tie names MC Donk & Tim Payne', r.bb);
      ok(r.q && r.q.length >= 2 && r.q[0] === "1 MC Donk" && r.q[1] === "2 Tim Payne" && r.qi.length === r.q.length && r.qi.slice(0, 2).join() === 'MD,TP' && !r.qi.some(x => /^\d/.test(x)) /* v2467: the opened tile lists the whole field, the paid places first */, '05 ' + tag + ' Quota pool row: one bubble per place (MD, TP), not one "1P" bubble', [r.q, r.qi]);
      ok(r.heads.includes('Final units') && !r.heads.includes('Unit Totals'), '07 ' + tag + ' Event Leaderboard: the transfer cards are headed Final units', r.heads); }
    // 06 -- a $0 cross bet tile reads "no stakes"
    { const { r } = await run('evA', W, dark, `state.game = raw[0].data; switchTab('score'); renderScoreEntry(); await wait(900);
        return [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].map(x => N(x.querySelector('.bg-gt-name').textContent) + '|' + N((x.querySelector('.bg-gt-terms') || {}).textContent));`);
      ok(r.some(x => /^Quota: Kevin vs Rolo\|cross game · no units$/.test(x)) && !r.some(x => /cross game · 0\b/.test(x)), '06 ' + tag + ' $0 cross bet: "cross game · no units" (not "0 flat")', r);
      ok(r.some(x => /^Match: Tyler vs Tim\|cross game · 10 · net$/.test(x)), '06 ' + tag + ' a staked cross game keeps its terms', r); }
  }
  // 09 + 10 -- event B (one cart thru 9): settled cross bets are not "still live"; nobody carries another pair's bet; a $0 match says its result
  { const { r } = await run('evB', 390, false, `raw.forEach(x => { if (!x.data.finishedAt) x.data.updatedAt = Date.now(); }); /* v2271 (Tyler 12/12 decisions 1-4): a cart that is still playing was touched today -- a cart last touched on an earlier day is now closed out */ state.game = raw[0].data; _t2BoardFilterScope[raw[0].code] = 'total'; switchTab('board'); renderBoard(); await wait(2600);
      const cards = {}; [...document.querySelectorAll('#money-breakdown .bg-bd-card')].forEach(c => { cards[N(c.querySelector('.bg-bd-nm').textContent)] = [...c.querySelectorAll('.bg-bd-ln')].map(l => N(l.textContent)); });
      switchTab('score'); renderScoreEntry(); await wait(900); const t = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(x => /Match: Tyler vs Heath/.test(x.textContent));
      if (t && !t.classList.contains('bg-gt-open')) { t.querySelector('.bg-gt-row').click(); await wait(200); }
      const t2 = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(x => /Match: Tyler vs Heath/.test(x.textContent));
      return { cards, match: t2 ? N(t2.innerText) : null };`);
    const kev = r.cards.Kevin || [], ram = r.cards.Rambo || [];
    ok(!kev.some(l => /Heath vs Tyler|Rambo vs Rolo/.test(l)) && kev.some(l => /^Quota: Kevin, Tim, Paul.*not settled/.test(l)), '09 breakdown: Kevin carries only his own open game (not other pairs\' games)', kev);
    ok(ram.some(l => /^Stroke play: Rambo vs Rolo ?\+1$/.test(l)), '09 breakdown: the settled Rambo v Rolo game is not "still live"', ram);
    ok(r.match && /Heath won \(6&4\) · no units on this game/.test(r.match) && !/Nothing to show yet/.test(r.match), '10 $0 cross match tile: the result, no units -- not "Nothing to show yet"', r.match); }
  // 08 -- GPS chips for the field games
  { const { r } = await run('evA', 390, false, `const g = raw[0].data, g2 = raw[1].data; state.game = g; supa = supa || {};
      window._t2FieldLead = {}; window._t2FieldLead[T.id] = { _inflight: true, at: Date.now() };   // the first read is in flight
      window._gpsT2StatCache = null; const inflight = _gpsTourneyStatuses(g, 'd1g1d').map(s => s.label + ' ' + s.text);
      window._t2FieldLead = {}; await _t2RefreshFieldLead(T.id); const o = { inflight };
      for (const [c, id] of [[g, 'd1g1a'], [g, 'd1g1c'], [g, 'd1g1d'], [g2, 'd1g2c']]) { window._gpsT2StatCache = null; o[id] = _gpsTourneyStatuses(c, id).map(s => s.label + ' ' + s.text); }
      return o;`);
    const has = (id, re) => (r[id] || []).some(x => re.test(x));
    ok(!r.inflight.some(x => /0 birdies/.test(x)), '08 GPS: no "0 birdies" while the first field read is in flight', r.inflight);
    ok(has('d1g1a', /🏆 Tied 3rd$/) && has('d1g1c', /🏆 Tied 3rd$/) && has('d1g2c', /🏆 7th$/) && has('d1g1d', /🏆 1st$/)   /* v2239: no " of N" */, '08 GPS: Low Net pool chip ranks by net (Kevin/Rambo tied 3rd, Heath 7th)', r);
    ok(has('d1g1a', /5 skins \+12/) && has('d1g1d', /5 skins \+12/), '08 GPS: event Skins chip counts the skins paid (x5), not holes', [r.d1g1a, r.d1g1d]);
    const dup = ['d1g1a', 'd1g1c', 'd1g1d'].filter(id => new Set(r[id]).size !== r[id].length);
    ok(!dup.length, '08 GPS: no chip twice for a cart with its own group games', dup.map(id => r[id])); }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_tourney_fixes ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
