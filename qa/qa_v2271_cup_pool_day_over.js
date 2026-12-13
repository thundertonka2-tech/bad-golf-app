// qa_v2271_cup_pool_day_over.js -- v2271 (tourney 31), Tyler 12/12 decision 2: the tournament (cup) prize pool settles
// once every day is over, and an unfinished match counts as it stood (the bracketed figure on Cup standings). While a
// day is still being played it stays pending; when every cart finished nothing changes.
//   node qa_v2271_cup_pool_day_over.js golf-app.html
const D = require('./qa_v2271_dayover_lib.js'); const path = require('path');
(async () => {
  const T = D.runner('qa_v2271_cup_pool_day_over'); const o = await D.open(path.resolve(process.argv[2] || 'golf-app.html')); const LBL = 'Tournament prize pool';
  await D.golden(T, o.run, o.p);
  const team = (r, k) => Object.keys(r.q).filter(n => r.q[n].team === k); const nk = n => n.toLowerCase();
  const judge = (T2, r, tag) => { const g = r.games[LBL], A = r.cup.A.proj, B = r.cup.B.proj, w = A > B ? 'A' : (B > A ? 'B' : null);
    T2.ok(!!g && !g.pending, tag + ': the prize pool has paid', g);
    T2.ok(!!g && Math.abs(D.sumOf(g.money)) < 1e-9 && Math.abs(r.sum) < 0.01, tag + ': the pool and the event are zero-sum', [g && D.sumOf(g.money), r.sum]);
    T2.ok(!!g && (w ? (team(r, w).every(n => g.money[nk(n)] === 20) && team(r, w === 'A' ? 'B' : 'A').every(n => g.money[nk(n)] === -20)) : Object.keys(g.money).every(k => !g.money[k])), tag + ': the team ahead with unfinished matches counted as they stood (' + A + ' v ' + B + ') takes it: +20 / -20' + (w ? '' : ' (level: entries returned)'), g && g.money); return w; };
  // 1. cart 2's match is unfinished (thru 9), the day is past: decided points are B 1 - A 0, as it stood B 1.5 - A 0.5
  const r1 = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-cp1'), { mode: 'past' });
  T.ok(r1.cup.A.final === 0 && r1.cup.B.final === 1 && r1.cup.A.proj === 0.5 && r1.cup.B.proj === 1.5, 'cup score: decided B 1 - A 0; with the unfinished match as it stood B 1.5 - A 0.5', r1.cup);
  judge(T, r1, 'past day, cart 2 thru 9');
  T.ok(r1.games[LBL].note === 'Unfinished matches counted as they stood' && !r1.pending.includes(LBL), 'the line says "Unfinished matches counted as they stood" and is no longer pending', [r1.games[LBL].note, r1.pending]);
  // 2. it really is "as it stood": both carts stopped at the turn -> no match is decided at all (0 - 0), the standing decides
  for (const seed of [1, 2, 3]) { const s = D.mk(D.FX.cupD('thru9'), seed, 'T-cp2' + seed); s.days[1].groups[0].stage = 'thru9'; const r = await o.run(s, { mode: 'past', stamps: { 1: { upd: D.midnight() - 40 * 3600e3 }, 2: { upd: D.midnight() - 39 * 3600e3 } } });
    T.ok(r.cup.A.final === 0 && r.cup.B.final === 0, 'seed ' + seed + ', both carts thru 9: no match is decided (0 - 0)', r.cup); judge(T, r, 'seed ' + seed + ', both carts thru 9, day past'); }
  // 3. still today, a cart out: pending, no units
  const r3 = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-cp3'), { mode: 'today' }); const g3 = r3.games[LBL];
  T.ok(!!g3 && g3.pending === true && !Object.keys(g3.money).some(k => g3.money[k]) && r3.pending.includes(LBL), 'still today, cart 2 on the course: the prize pool stays pending, no units', g3);
  // 4. day boundary
  { const m = D.midnight(), old = { 1: { fin: m - 30 * 3600e3 } };
    const late = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-cp4'), { mode: 'past', stamps: Object.assign({}, old, { 2: { upd: m - 10 * 60000 } }) });
    const early = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-cp4'), { mode: 'past', stamps: Object.assign({}, old, { 2: { upd: m + 10 * 60000 } }) });
    T.ok(late.games[LBL].pending === false && early.games[LBL].pending === true, '11:50 pm yesterday -> paid; 12:10 am today -> pending (the pools\' midnight rule)', [late.games[LBL], early.games[LBL]]); }
  // 5. every cart finished: decided points only, no note (also pinned byte-for-byte by the golden rows above)
  const r5 = await o.run(D.mk(D.FX.cupD('done'), 1, 'T-cp5'), { mode: 'past' });
  T.ok(r5.games[LBL] && !r5.games[LBL].pending && r5.games[LBL].note !== 'Unfinished matches counted as they stood', 'every cart finished: settles on decided points, no "as they stood" note', r5.games[LBL]);
  T.ok(!o.errs.length, 'no page errors', o.errs); await o.b.close(); T.done();
})();
