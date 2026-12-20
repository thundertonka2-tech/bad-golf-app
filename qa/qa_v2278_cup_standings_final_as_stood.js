// qa_v2278_cup_standings_final_as_stood.js -- v2278 (tourney 40), Tyler 12/12 18:57: once the cup pool has paid "as it
// stood" (day over, a match never finished), Cup standings shows that standing as the final cup score -- not decided
// points with the standing in brackets. Live days and fully finished events are unchanged. Display only.
//   node qa_v2278_cup_standings_final_as_stood.js golf-app.html
const D = require('./qa_v2271_dayover_lib.js'); const path = require('path');
(async () => {
  const T = D.runner('qa_v2278_cup_standings_final_as_stood'); const o = await D.open(path.resolve(process.argv[2] || 'golf-app.html'));
  const view = (spec, opt) => o.p.evaluate(async ([spec, opt]) => { let E = __qaBuild(spec); if (opt.mode === 'today') E = __qaToday(E);
    if (opt.stamps) E.rows.forEach(r => { const s = opt.stamps[r.data.t2.group]; if (!s) return; delete r.data.finishedAt; delete r.data.updatedAt; if (s.fin) r.data.finishedAt = s.fin; if (s.upd) r.data.updatedAt = s.upd; });
    __qaInstall(E, spec.me); const Tn = E.T; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
    const cs = await t2LoadCupStandings(Tn); const st = cs.standings; const d = document.createElement('div'); d.innerHTML = _t2CupDayTableHtml(Tn, st, cs.days);
    let head = ''; try { head = N((function (h) { const x = document.createElement('div'); x.innerHTML = h; return x.textContent; })(await _t2CupStandingsHtml(Tn))); } catch (e) {}
    const pay = await t2ComputeCombinedPayouts(Tn); const pot = pay.byGame.find(g => g.key === 'Tournament prize pool');
    return { asStood: !!st.asStood, points: st.points, tiles: [...d.querySelectorAll('.bg-cup-t')].map(r => ({ team: r.dataset.team, name: N(r.querySelector('strong').textContent), days: N(r.querySelector('.bg-cup-days').textContent), big: N(r.querySelector('.bg-fs-amt').textContent), small: N(r.querySelector('.bg-fst-big small').textContent) })),
      text: N(d.textContent), head, potPending: !!(pot && pot.pending), potNote: (pot && pot.note) || '' }; }, [spec, opt || { mode: 'past' }]);
  // 1. cart 2's match never finished, day past: decided B 1 - A 0, as it stood B 1.5 - A 0.5 -> shown as the score
  const r1 = await view(D.mk(D.FX.cupD('thru9'), 1, 'T-cs1'));
  T.ok(r1.asStood && !r1.potPending && r1.potNote === 'Unfinished matches counted as they stood', 'day past, cart 2 thru 9: the prize pool has paid as it stood', [r1.asStood, r1.potPending, r1.potNote]);
  T.ok(r1.tiles.length === 2 && r1.tiles[0].team === 'B' && r1.tiles[0].big === '1.5' && r1.tiles[1].team === 'A' && r1.tiles[1].big === '0.5', 'Cup standings shows the standing as the score: B 1.5, A 0.5 (B first)', r1.tiles);
  T.ok(r1.tiles.every(t => t.small === 'Total' && !/\(/.test(t.days)) && !/\(live\)/.test(r1.text) && !/Numbers in \( \)/.test(r1.text), 'no brackets, no "(live)", no "still on the course" note', r1.tiles.map(t => [t.days, t.small]));
  T.ok(/Unfinished matches counted as they stood/.test(r1.text), 'the note says "Unfinished matches counted as they stood"', r1.text.slice(-120));
  T.ok(r1.points.A.final === 0 && r1.points.B.final === 1 && r1.points.A.proj === 0.5 && r1.points.B.proj === 1.5, 'the engine\'s own decided / standing numbers are untouched (display only)', r1.points);
  T.ok(!r1.head || /leads/.test(r1.head), 'the heading line names the leader on that score', r1.head);
  // 2. both carts stopped at the turn: nothing is decided, the standing is the whole score
  { const s = D.mk(D.FX.cupD('thru9'), 2, 'T-cs2'); s.days[1].groups[0].stage = 'thru9'; const m = D.midnight(); const r = await view(s, { mode: 'past', stamps: { 1: { upd: m - 40 * 3600e3 }, 2: { upd: m - 39 * 3600e3 } } });
    T.ok(r.asStood && r.points.A.final === 0 && r.points.B.final === 0 && r.tiles.every(t => t.big === String(Math.round(r.points[t.team].proj * 2) / 2)) && !/No points decided yet/.test(r.head || ''), 'both carts thru 9, day past: each tile shows that team\'s standing', [r.tiles, r.points]); }
  // 3. still today: unchanged -- decided points, the standing in brackets
  const r3 = await view(D.mk(D.FX.cupD('thru9'), 1, 'T-cs3'), { mode: 'today' });
  T.ok(!r3.asStood && r3.potPending && r3.tiles.find(t => t.team === 'B').big === '1' && r3.tiles.find(t => t.team === 'B').small === '(1.5) Total' && /Numbers in \( \) include matches still on the course/.test(r3.text) && !/counted as they stood/.test(r3.text), 'still today: decided points with the standing in brackets, pool pending (unchanged)', r3.tiles);
  // 4. 12:10 am today -> still live
  { const m = D.midnight(); const r = await view(D.mk(D.FX.cupD('thru9'), 1, 'T-cs4'), { mode: 'past', stamps: { 1: { fin: m - 30 * 3600e3 }, 2: { upd: m + 10 * 60000 } } }); T.ok(!r.asStood && r.potPending, 'a cart touched at 12:10 am today: not final yet', [r.asStood, r.potPending]); }
  // 5. every cart finished: unchanged
  const r5 = await view(D.mk(D.FX.cupD('done'), 1, 'T-cs5'));
  T.ok(!r5.asStood && !/counted as they stood/.test(r5.text) && r5.tiles.every(t => t.small === 'Total' && t.big === String(r5.points[t.team].final)), 'every cart finished: decided points, no note (unchanged)', r5.tiles);
  T.ok(!o.errs.length, 'no page errors', o.errs); await o.b.close(); T.done();
})();
