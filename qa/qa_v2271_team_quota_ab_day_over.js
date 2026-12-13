// qa_v2271_team_quota_ab_day_over.js -- v2271 (tourney 30), Tyler 12/12 decision 1: the A-vs-B Team Quota pool settles
// once the day is over (_t2DayFieldComplete(day, true)); players on a cart that never finished are judged on the holes
// they played (quota x holes / holes of the round -- the "player left" rule); everyone else on the full round. While
// the day is live nothing pays and the pool reads "still live" on Unit totals (it used to be absent).
//   node qa_v2271_team_quota_ab_day_over.js golf-app.html
const D = require('./qa_v2271_dayover_lib.js'); const path = require('path');
(async () => {
  const T = D.runner('qa_v2271_team_quota_ab_day_over'); const o = await D.open(path.resolve(process.argv[2] || 'golf-app.html')); const LBL = 'Team games (A vs B)';
  await D.golden(T, o.run, o.p);
  const team = (r, k) => Object.keys(r.q).filter(n => r.q[n].team === k);
  // expected team totals worked out here, not by the engine's settle: stuck-cart players on the holes they played
  const want = (r, k, prorate) => team(r, k).reduce((a, n) => { const x = r.q[n]; const short = prorate && !x.fin && x.n < 18; return a + x.pts - (short ? Math.round(x.full * x.n / 18) : x.full); }, 0);
  const nk = n => n.toLowerCase();
  // 1. the bug: cart 2 (two A + two B players) stopped at the turn, never tapped Finish, the day is past
  const r1 = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-tq1'), { mode: 'past' }); const g1 = r1.games[LBL];
  const a1 = want(r1, 'A', true), b1 = want(r1, 'B', true);
  T.ok(a1 === -2 && b1 === 15, 'expected totals with the stuck cart judged on its nine holes: A -2, B +15', [a1, b1, want(r1, 'A', false), want(r1, 'B', false)]);
  T.ok(!!g1 && !g1.pending && Object.keys(g1.money).length === 8, 'past day, cart 2 thru 9: the Team Quota pool has paid (it waited forever)', g1);
  T.ok(!!g1 && team(r1, 'B').every(n => g1.money[nk(n)] === 10) && team(r1, 'A').every(n => g1.money[nk(n)] === -10), 'Team B (+15 v -2) takes the pool: +10 each, Team A -10 each', g1 && g1.money);
  T.ok(!!g1 && Math.abs(D.sumOf(g1.money)) < 1e-9 && Math.abs(r1.sum) < 0.01, 'the pool and the whole event are zero-sum', [g1 && D.sumOf(g1.money), r1.sum]);
  const ts1 = (r1.teamStandings || [])[0];
  T.ok(!!ts1 && ts1.pending === false && ts1.sides.find(s => s.key === 'A').total === a1 && ts1.sides.find(s => s.key === 'B').total === b1, 'the standings that ride with the units show the same prorated totals', ts1 && ts1.sides.map(s => [s.key, s.total]));
  // 2. only the short cards are prorated: one stuck-cart player who did finish his 18 keeps his full quota
  const r2 = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-tq2'), { mode: 'past', full: ['Tim Payne'] }); const ts2 = (r2.teamStandings || [])[0];
  T.ok(r2.q['Tim Payne'].n === 18 && !!ts2 && ts2.sides.find(s => s.key === 'A').total === want(r2, 'A', true) && ts2.sides.find(s => s.key === 'B').total === want(r2, 'B', true) && want(r2, 'A', true) !== a1, 'a player on the stuck cart with a full card is judged on his full quota; his three cart mates on their nine holes', ts2 && ts2.sides.map(s => [s.key, s.total]));
  T.ok(Math.abs(r2.sum) < 0.01, 'still zero-sum', r2.sum);
  // 3. still today, cart 2 on the course: nothing pays, and the pool reads "still live" on Unit totals
  const r3 = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-tq3'), { mode: 'today' }); const g3 = r3.games[LBL];
  T.ok(!!g3 && g3.pending === true && !Object.keys(g3.money).some(k => g3.money[k]), 'still today: the pool is listed, pending, and no units have moved', g3);
  T.ok(/Team games \(A vs B\)(<[^>]+>| )*still live/.test(r3.html), 'still today: Unit totals breakdown says "Team games (A vs B) still live" (it was absent)', r3.html.slice(0, 300));
  T.ok(Math.abs(r3.sum) < 0.01, 'still today: zero-sum', r3.sum);
  // 4. the day boundary is the one the other pools use
  { const m = D.midnight(), old = { 1: { fin: m - 30 * 3600e3 } };
    const late = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-tq4'), { mode: 'past', stamps: Object.assign({}, old, { 2: { upd: m - 10 * 60000 } }) });
    const early = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-tq4'), { mode: 'past', stamps: Object.assign({}, old, { 2: { upd: m + 10 * 60000 } }) });
    T.ok(!!late.games[LBL] && !late.games[LBL].pending && late.games[LBL].money['rambo'] === 10, 'newest activity 11:50 pm yesterday: paid', late.games[LBL]);
    T.ok(!!early.games[LBL] && early.games[LBL].pending === true, 'a cart touched at 12:10 am today: still live', early.games[LBL]);
    T.ok(late.games['Best Ball Pool'] && early.games['Best Ball Pool'] && late.games['Best Ball Pool'].pending === false && early.games['Best Ball Pool'].pending === true, 'the Best Ball Pool (already on the shared gate) agrees in both cases', [late.games['Best Ball Pool'], early.games['Best Ball Pool']]); }
  // 5. the late cart finishes the same day: paid on full cards, exactly as an all-finished event
  { const done = await o.run(D.mk(D.FX.cupD('done'), 1, 'T-tq5'), { mode: 'today' }); const fin = await o.run(D.mk(D.FX.cupD('thru9'), 1, 'T-tq5'), { mode: 'today', full: ['Rolo Castillo', 'Tim Payne', 'Heath Stanley', 'Paul Husebo'] });
    T.ok(JSON.stringify(fin.games[LBL]) === JSON.stringify(done.games[LBL]) && !fin.games[LBL].pending, 'today, last cart now has every hole in: paid on full quotas, same as when everyone taps Finish', [fin.games[LBL], done.games[LBL]]); }
  // 6. a second seed, and a cart that never teed off
  { const r = await o.run(D.mk(D.FX.cupD('thru9'), 2, 'T-tq6'), { mode: 'past' }); const g = r.games[LBL]; const a = want(r, 'A', true), b = want(r, 'B', true); const w = a > b ? 'A' : (b > a ? 'B' : null);
    T.ok(!!g && !g.pending && Math.abs(D.sumOf(g.money)) < 1e-9 && (w ? team(r, w).every(n => g.money[nk(n)] === 10) : Object.keys(g.money).every(k => !g.money[k])), 'seed 2: the team ahead on prorated totals takes it (or a tie returns the entries); zero-sum', [a, b, g && g.money]);
    const z = await o.run(D.mk(D.FX.cupD('none'), 1, 'T-tq7'), { mode: 'past' }); T.ok(Math.abs(z.sum) < 0.01, 'cart 2 never teed off, day past: zero-sum', z.sum); }
  T.ok(!o.errs.length, 'no page errors', o.errs); await o.b.close(); T.done();
})();
