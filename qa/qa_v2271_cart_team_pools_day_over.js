// qa_v2271_cart_team_pools_day_over.js -- v2271 (tourney 32), Tyler 12/12 decision 3: the 4-man Team Quota, 4-man Best
// Ball, Shamble and Scramble pools settle when the day is over. A cart / team short of the day's holes pays its entry
// but cannot win (each pool's existing early-Finish rule); in Team Quota a short CARD on an unfinished cart is judged
// on the holes it played. While the day is live they stay "still live".
//   node qa_v2271_cart_team_pools_day_over.js golf-app.html
const D = require('./qa_v2271_dayover_lib.js'); const path = require('path');
(async () => {
  const T = D.runner('qa_v2271_cart_team_pools_day_over'); const o = await D.open(path.resolve(process.argv[2] || 'golf-app.html'));
  await D.golden(T, o.run, o.p);
  const C3 = ['robert homan', 'josh varnado', 'larry perkins', 'gregory jackson'];
  const POOLS = [['tq4', 'Team Quota (teams)', 10, '4-man Team Quota'], ['bb4', 'Best Ball (teams)', 10, '4-man Best Ball'], ['sh4', 'Shamble (teams)', 10, 'Shamble'], ['scr', 'Scramble (field)', 20, 'Scramble']];
  for (const [k, LBL, buy, name] of POOLS) {
    // cart 3 stopped at the turn, never tapped Finish, day past
    const r = await o.run(D.mk(D.FX[k]('thru9'), 1, 'T-ct-' + k), { mode: 'past' }); const g = r.games[LBL];
    T.ok(!!g && !g.pending && Object.keys(g.money).length === 12, name + ', past day, cart 3 thru 9: the pool has paid (it waited forever)', g);
    T.ok(!!g && C3.every(n => g.money[n] === -buy), name + ': the cart that did not finish pays its entry and cannot win (-' + buy + ' each)', g && C3.map(n => g.money[n]));
    T.ok(!!g && Math.abs(D.sumOf(g.money)) < 1e-9 && Math.abs(r.sum) < 0.01 && Object.keys(g.money).some(n => g.money[n] > 0), name + ': zero-sum, a finished cart wins', [g && D.sumOf(g.money), r.sum]);
    // the winner is the same cart that wins when cart 3 is simply left out of the ranking
    const dn = await o.run(D.mk(D.FX[k]('done'), 1, 'T-ct-' + k + 'd'), { mode: 'past' }); const gd = dn.games[LBL]; const P = r[k] && r[k].perDay[0];
    T.ok(!!P && P.complete === true && P.sides.length === 3 && P.sides[2].names.map(x => x.toLowerCase()).sort().join() === C3.slice().sort().join(), name + ': the short cart is ranked last of three', P && P.sides.map(s => [s.key, s.total, s.holes]));
    // still today: live, no units, and listed as still live
    const t = await o.run(D.mk(D.FX[k]('thru9'), 1, 'T-ct-' + k + 't'), { mode: 'today' }); const gt = t.games[LBL];
    T.ok(!!gt && gt.pending === true && !Object.keys(gt.money).some(n => gt.money[n]) && Math.abs(t.sum) < 0.01, name + ', still today: listed as still live, no units', gt);
    T.ok(new RegExp(LBL.replace(/[()]/g, '\\$&') + '(<[^>]+>| )*still live').test(t.html), name + ', still today: Unit totals breakdown says "still live"', t.html.slice(0, 200));
    // day boundary (Scramble: by date only)
    const m = D.midnight(), old = { 1: { fin: m - 30 * 3600e3 }, 2: { fin: m - 29 * 3600e3 } };
    const late = await o.run(D.mk(D.FX[k]('thru9'), 1, 'T-ct-' + k + 'l'), { mode: 'past', stamps: Object.assign({}, old, { 3: { upd: m - 10 * 60000 } }) });
    const early = await o.run(D.mk(D.FX[k]('thru9'), 1, 'T-ct-' + k + 'e'), { mode: 'past', stamps: Object.assign({}, old, { 3: { upd: m + 10 * 60000 } }) });
    T.ok(late.games[LBL] && late.games[LBL].pending === false && early.games[LBL] && early.games[LBL].pending === true, name + ': 11:50 pm yesterday -> paid; 12:10 am today -> still live', [late.games[LBL] && late.games[LBL].pending, early.games[LBL] && early.games[LBL].pending]);
    void gd;
  }
  // 4-man Team Quota: three cart mates finished, one card stopped at nine, the cart never tapped Finish -> that card is judged on its nine holes
  { const s = D.mk(D.FX.tq4('thru9'), 1, 'T-ct-pr'); const r = await o.run(s, { mode: 'past', full: ['Robert Homan', 'Josh Varnado', 'Larry Perkins'] });
    const q = r.q, c3 = ['Robert Homan', 'Josh Varnado', 'Larry Perkins', 'Gregory Jackson']; const plain = c3.reduce((a, n) => a + q[n].pts - q[n].full, 0), pro = c3.reduce((a, n) => a + q[n].pts - (q[n].n < 18 ? Math.round(q[n].full * q[n].n / 18) : q[n].full), 0);
    const side = r.tq4.perDay[0].sides.find(x => x.names.indexOf('Gregory Jackson') >= 0);
    T.ok(q['Gregory Jackson'].n === 9 && q['Robert Homan'].n === 18 && pro !== plain && !!side && side.total === pro, '4-man Team Quota: the one short card on the unfinished cart is judged on its nine holes (team ' + pro + ', not ' + plain + ')', side);
    T.ok(r.games['Team Quota (teams)'].pending === false && Math.abs(r.sum) < 0.01, '4-man Team Quota with that cart: paid, zero-sum', r.sum); }
  // a team that never posted a score is not in the pool and is not charged
  for (const [k, LBL, buy, name] of POOLS) { const s = D.mk(D.FX[k]('none'), 1, 'T-ct-n' + k); if (k === 'scr') s.days[1].groups[2].extra = {}; const r = await o.run(s, { mode: 'past' }); const g = r.games[LBL];
    T.ok(!!g && !g.pending && C3.every(n => !g.money[n]) && Math.abs(D.sumOf(g.money)) < 1e-9 && Math.abs(r.sum) < 0.01, name + ': a cart that never teed off (day past) is not charged; the other two settle; zero-sum', g); void buy; }
  T.ok(!o.errs.length, 'no page errors', o.errs); await o.b.close(); T.done();
})();
