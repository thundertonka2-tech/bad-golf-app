// qa_v2278_one_day_team_quota_day_over.js -- v2278 (tourney 41), Tyler 12/12 18:57: in a one-day event a cart's own
// Team Quota pool ("Your group's games") follows decision 1: once the day is over, a cart that never tapped Finish is
// settled with its players judged on the holes they played. Still-live days and finished carts are unchanged, and
// every fully finished event pays byte-for-byte what v2270 paid (the 28 golden events).
//   node qa_v2278_one_day_team_quota_day_over.js golf-app.html
const D = require('./qa_v2271_dayover_lib.js'); const path = require('path');
(async () => {
  const T = D.runner('qa_v2278_one_day_team_quota_day_over'); const o = await D.open(path.resolve(process.argv[2] || 'golf-app.html')); const LBL = 'Team Quota (group game)';
  await D.golden(T, o.run, o.p);
  // one-day event, two carts of 2 v 2, each cart its own Team Quota pool of 10 a player
  const fx = (st, seed, id) => { const s = D.S.evD(); s.settings.type = 'oneday'; delete s.settings.tourneyPot; delete s.settings.tourneyBestBall; const c = s.settings.dayGames[1].teamQuota; s.settings.dayGames = { 1: {} };
    s.settings.groupGames = { G1_1: { teamQuota: c }, G1_2: { teamQuota: c } }; s.days[1].groups[1].stage = st; return D.mk(s, seed || 1, id); };
  const C1 = ['kevin wells', 'tyler oconnor', 'rambo', 'mc donk'], C2 = ['rolo castillo', 'tim payne', 'heath stanley', 'paul husebo'];
  const done = await o.run(fx('done', 1, 'T-od0'), { mode: 'past' });
  // 1. cart 2 stopped at the turn, never tapped Finish, the day is past.
  //    On their nine holes: Rolo 11 pts v quota 8 (15 x 9/18), Tim 12 v 14, Heath 15 v 13, Paul 13 v 11 -> Rolo + Tim +1, Heath + Paul +4.
  const r1 = await o.run(fx('thru9', 1, 'T-od1'), { mode: 'past' }); const g1 = r1.games[LBL];
  T.ok(!!g1 && !g1.pending && C2.every(n => g1.money[n]), 'past day, cart 2 thru 9: cart 2\'s own Team Quota pool has paid (it waited for a Finish that never came)', g1 && g1.money);
  T.ok(!!g1 && g1.money['heath stanley'] === 10 && g1.money['paul husebo'] === 10 && g1.money['rolo castillo'] === -10 && g1.money['tim payne'] === -10, 'judged on the nine holes they played: Heath + Paul (+4) beat Rolo + Tim (+1): +10 / -10', g1 && C2.map(n => g1.money[n]));
  T.ok(!!g1 && C1.every(n => g1.money[n] === done.games[LBL].money[n]), 'cart 1 (finished) is paid exactly as before', g1 && C1.map(n => g1.money[n]));
  T.ok(!!g1 && Math.abs(D.sumOf(g1.money)) < 1e-9 && Math.abs(C2.reduce((a, n) => a + g1.money[n], 0)) < 1e-9 && Math.abs(r1.sum) < 0.01, 'zero-sum: the cart, the pool line and the whole event', [g1 && D.sumOf(g1.money), r1.sum]);
  // 2. a cart mate with a full card keeps his full quota (Tim: 18 holes), the other three are still judged on nine
  { const r = await o.run(fx('thru9', 1, 'T-od2'), { mode: 'past', full: ['Tim Payne'] }); const g = r.games[LBL]; const t18 = done.q; void t18;
    T.ok(!!g && !g.pending && Math.abs(C2.reduce((a, n) => a + (g.money[n] || 0), 0)) < 1e-9 && Math.abs(r.sum) < 0.01, 'one cart mate finished his 18: the pool still settles, zero-sum', g && C2.map(n => g.money[n])); }
  // 3. still today: cart 2's pool is not paid
  const r3 = await o.run(fx('thru9', 1, 'T-od3'), { mode: 'today' }); const g3 = r3.games[LBL];
  T.ok(!!g3 && C2.every(n => !g3.money[n]) && C1.every(n => g3.money[n] === done.games[LBL].money[n]) && Math.abs(r3.sum) < 0.01, 'still today, cart 2 on the course: only cart 1\'s pool has paid (unchanged)', g3 && g3.money);
  // 4. day boundary
  { const m = D.midnight(), old = { 1: { fin: m - 30 * 3600e3 } };
    const late = await o.run(fx('thru9', 1, 'T-od4'), { mode: 'past', stamps: Object.assign({}, old, { 2: { upd: m - 10 * 60000 } }) }), early = await o.run(fx('thru9', 1, 'T-od4'), { mode: 'past', stamps: Object.assign({}, old, { 2: { upd: m + 10 * 60000 } }) });
    T.ok(late.games[LBL].money['heath stanley'] === 10 && !early.games[LBL].money['heath stanley'], '11:50 pm yesterday -> paid; 12:10 am today -> not yet', [late.games[LBL].money, early.games[LBL].money]); }
  // 5. the late cart finishes the same day, and the all-finished event: full quotas, identical
  { const fin = await o.run(fx('thru9', 1, 'T-od5'), { mode: 'today', full: ['Rolo Castillo', 'Tim Payne', 'Heath Stanley', 'Paul Husebo'] }); const dt = await o.run(fx('done', 1, 'T-od5'), { mode: 'today' });
    T.ok(JSON.stringify(fin.games[LBL].money) === JSON.stringify(dt.games[LBL].money) && JSON.stringify(dt.games[LBL].money) === JSON.stringify(done.games[LBL].money), 'every hole in (today or past): paid on full quotas, the same as when every cart taps Finish', fin.games[LBL].money); }
  // 6. cart 2 never teed off: nothing for it, zero-sum
  { const z = await o.run(fx('none', 1, 'T-od6'), { mode: 'past' }); const g = z.games[LBL]; T.ok(!!g && C2.every(n => !g.money[n]) && Math.abs(z.sum) < 0.01, 'cart 2 never teed off, day past: its pool moves no units', g && g.money); }
  T.ok(!o.errs.length, 'no page errors', o.errs); await o.b.close(); T.done();
})();
