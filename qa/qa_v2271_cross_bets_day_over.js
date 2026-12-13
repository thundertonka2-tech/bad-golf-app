// qa_v2271_cross_bets_day_over.js -- v2271 (tourney 33), Tyler 12/12 decision 4: a cross bet with a player on a cart
// that never tapped Finish is closed out as it stands once the day is over -- settled on the holes both sides have in
// common, not returned and not left open forever. Still-live days are unchanged; Nassau keeps its standing rule
// (a side not played out is no bet).
//   node qa_v2271_cross_bets_day_over.js golf-app.html
const D = require('./qa_v2271_dayover_lib.js'); const path = require('path');
(async () => {
  const T = D.runner('qa_v2271_cross_bets_day_over'); const o = await D.open(path.resolve(process.argv[2] || 'golf-app.html')); const LBL = 'Cross-group games';
  await D.golden(T, o.run, o.p);
  // event B: cart 3 (Paul, Robert) stopped at the turn. Bets against it: Match Tyler v Paul (5), Stroke Heath v Robert (4),
  // Nassau Tim v Robert (3 a side), Quota Rolo v Paul (6), plus the event's own 3-player Quota (Kevin, Tim, Paul).
  const r = await o.run(D.mk(D.FX.evBx('thru9'), 1, 'T-xb1'), { mode: 'past' }); const g = r.games[LBL], X = r.cross;
  const m = X.matches.find(x => /Paul/.test(x.a + x.b) && /Tyler/.test(x.a + x.b));
  const nz = X.nassaus.find(x => x.kind === 'nassau'), st = X.nassaus.find(x => x.kind === 'stroke' && /Robert/.test(x.a + x.b)), qz = X.nassaus.find(x => x.kind === 'quota');
  T.ok(!!g && !g.pending && !X.pendingAny && !r.pending.includes(LBL), 'past day, cart 3 thru 9: no cross bet is left pending', [g && g.pending, X.pendingAny, r.pending]);
  T.ok(!!m && m.settled === true && !m.pending && m.played === 9, 'Match play Tyler v Paul: closed out on the nine holes both played', m);
  { const a = m ? (m.holes.match(/A/g) || []).length : 0, b = m ? (m.holes.match(/B/g) || []).length : 0; T.ok(!!m && (a === b ? (m.push && !m.win) : !!m.win), 'Match play: whoever was ahead on those holes wins (level is a push)', m); }
  T.ok(!!st && !st.pending && st.segs.length === 1 && st.segs[0][1] === true && st.segs[0][5] === 9, 'Stroke play Heath v Robert: settled on the nine holes both scored', st);
  T.ok(!!qz && !qz.pending && qz.segs[0][1] === true && qz.segs[0][5] === 9, 'Quota Rolo v Paul: settled on the nine holes both scored', qz);
  T.ok(!!nz && !nz.pending && nz.segs.find(s => s[0] === 'Front')[1] === true && nz.segs.find(s => s[0] === 'Back')[2] === true && (function () { const t = nz.segs.find(s => s[0] === 'Total'); return !t || t[2] || t[3] || !t[1]; })(), 'Nassau Tim v Robert: the Front (played by both) is paid; the Back that was never played is no bet (the standing Nassau rule)', nz);
  T.ok(X.groups.length === 1 && !X.groups[0].pending, 'the 3-player Quota (Kevin, Tim, Paul): closed out too', X.groups);
  T.ok(!!g && Math.abs(D.sumOf(g.money)) < 1e-9 && Math.abs(r.sum) < 0.01, 'cross bets and the whole event are zero-sum', [g && D.sumOf(g.money), r.sum]);
  // the bet between two finished carts (Rambo v Rolo, stroke) is exactly what it is when every cart finished
  { const dn = await o.run(D.mk(D.FX.evBx('done'), 1, 'T-xb1'), { mode: 'past' }); const f = x => JSON.stringify(x.cross.nassaus.find(n => /Rambo/.test(n.a + n.b) && /Rolo/.test(n.a + n.b)));
    T.ok(f(r) === f(dn) && !!f(r), 'a bet between two finished carts is untouched', f(r)); }
  // still today: pending, no units
  const t = await o.run(D.mk(D.FX.evBx('thru9'), 1, 'T-xb2'), { mode: 'today' }); const mt = t.cross.matches.find(x => /Paul/.test(x.a + x.b) && /Tyler/.test(x.a + x.b));
  T.ok(t.cross.pendingAny === true && t.games[LBL] && t.games[LBL].pending === true && !!mt && mt.settled === false, 'still today, cart 3 on the course: the bets stay pending (the match is "in progress")', [t.cross.pendingAny, mt]);
  T.ok(Math.abs(t.sum) < 0.01, 'still today: zero-sum', t.sum);
  // day boundary
  { const mid = D.midnight(), old = { 1: { fin: mid - 30 * 3600e3 }, 2: { fin: mid - 29 * 3600e3 } };
    const late = await o.run(D.mk(D.FX.evBx('thru9'), 1, 'T-xb3'), { mode: 'past', stamps: Object.assign({}, old, { 3: { upd: mid - 10 * 60000 } }) });
    const early = await o.run(D.mk(D.FX.evBx('thru9'), 1, 'T-xb3'), { mode: 'past', stamps: Object.assign({}, old, { 3: { upd: mid + 10 * 60000 } }) });
    T.ok(late.cross.pendingAny === false && early.cross.pendingAny === true, '11:50 pm yesterday -> closed out; 12:10 am today -> still pending', [late.cross.pendingAny, early.cross.pendingAny]); }
  // the stuck cart finishes the same day: settles on all 18, the same as an all-finished event
  { const fin = await o.run(D.mk(D.FX.evBx('thru9'), 1, 'T-xb4'), { mode: 'today', full: ['Paul Husebo', 'Robert Homan'] }); const mm = fin.cross.matches.find(x => /Paul/.test(x.a + x.b) && /Tyler/.test(x.a + x.b));
    T.ok(!!mm && mm.settled === true && mm.played > 9, 'today, the stuck cart now has every hole in: the match settles on the full round', mm); }
  // a cross bet against a cart that never teed off: no units move, nothing left pending
  { const z = await o.run(D.mk(D.FX.evBx('none'), 1, 'T-xb5'), { mode: 'past' }); T.ok(Math.abs(z.sum) < 0.01, 'cart 3 never teed off, day past: zero-sum', z.sum); }
  T.ok(!o.errs.length, 'no page errors', o.errs); await o.b.close(); T.done();
})();
