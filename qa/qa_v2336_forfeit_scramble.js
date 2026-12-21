// qa/qa_v2336_forfeit_scramble.js -- Tyler 12/21: whoever leaves mid-round forfeits his cross bet / team match (a match
// already closed out stands), the rest play on; whole-event pools skip a scramble day.   node qa/qa_v2336_forfeit_scramble.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 700)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => {
    const PARS = [4,4,3,5,4,4,3,5,4,4,4,3,5,4,4,3,5,4], SIS = PARS.map((_, i) => i + 1), O = {};
    const PL = [['a', 'Al Ace'], ['b', 'Bo Bee'], ['c', 'Cy Cee'], ['d', 'Di Dee']];
    // over: per-player strokes over par (number or fn(h)); left: {id: hole}
    const mk = (over, left, games, x) => Object.assign({ code: 'R1', pars: PARS, sis: SIS, hcpRules: { pct: 100 }, finishedAt: 1, players: PL.slice(0, Object.keys(over).length).map(q => ({ id: q[0], name: q[1], hcp: 0 })), games: games || {},
      leftRound: { byId: left || {} }, scores: Object.fromEntries(Object.keys(over).map(k => [k, PARS.map((pp, h) => (left && left[k] && h >= left[k]) ? null : pp + (typeof over[k] === 'function' ? over[k](h) : over[k]))])) }, x || {});
    const T = { value: 10, net: false, teamA: ['a', 'b'], teamB: ['c', 'd'] };
    const money = (r) => r && r.money;
    const ov = { a: h => h % 4 === 0 ? -1 : 0, b: 0, c: 0, d: 0 };   // A ahead by a hole every fourth hole
    ['teamMatch', 'comboScore', 'shamble', 'teamLowball'].forEach(k => { const f = { teamMatch: calcTeamMatch, comboScore: calcComboScore, shamble: calcShamble, teamLowball: calcTeamLowball }[k];
      const g = mk(ov, { a: 9, b: 9 }, { [k]: Object.assign({}, T) }); const r = f(g); O[k] = { m: money(r), left: r.result.leftSide, line: bgGameResultLine(g, k, { [k]: r }) };
      O[k + '1'] = money(f(mk(ov, { a: 9 }, { [k]: Object.assign({}, T) })));      // one partner
      O[k + '0'] = money(f(mk(ov, {}, { [k]: Object.assign({}, T) })));            // nobody
      O[k + '4'] = money(f(mk(ov, { a: 9, b: 9, c: 9, d: 9 }, { [k]: Object.assign({}, T) }))); });   // all four
    const closed = mk({ a: -1, b: 0, c: 0, d: 0 }, { a: 12, b: 12 }, { teamMatch: Object.assign({}, T) }); O.closed = calcTeamMatch(closed).money;   // 12 up after 12: over
    O.tq = calcTeamQuota(mk(ov, { a: 9, b: 9 }, { teamQuota: { mode: 'pool', buyin: 10, teamA: ['a', 'b'], teamB: ['c', 'd'] } })).money;
    const mu = calcTeamQuota(mk(ov, { a: 9 }, { teamQuota: { mode: 'pool', buyin: 10, payout: '7030', teams: { A: ['a'], B: ['b'], C: ['c'] } } })); O.tqm = mu.money; O.tqmLast = mu.ranked[mu.ranked.length - 1].key;
    const el = mk(ov, { a: 9, b: 9 }, { teamElevens: Object.assign({}, T, { net: false }) }); const er = calcTeamElevens(el); O.el = er && er.money; O.elLine = er && bgGameResultLine(el, 'teamElevens', { teamElevens: er });
    // cross bets
    const seat = (key, over, left, fin) => { const byHole = {}, planned = [], active = {}; PARS.forEach((pp, h) => { planned.push(h + 1); active[h + 1] = !(left && h >= left); if (active[h + 1] && !(over == null)) { const v = pp + (typeof over === 'function' ? over(h) : over); if (isFinite(v)) byHole[h + 1] = { g: v, n: v, slot: h }; } });
      return { key: key, first: key, name: key, byHole: byHole, planned: planned, active: active, forgot: {}, left: !!left, leftAfterHole: left || null, fin: fin !== false }; };
    const half = h => h < 9 ? 0 : NaN;
    const q = P => ({ pts: Object.fromEntries(Object.keys(P.byHole).map(h => [h, quotaPointsForHole(P.byHole[h].g, PARS[h - 1])])), full: 36, rh: 18 });
    const tot = (A, B, o) => _t2SettleCrossTotal(A, B, Object.assign({ value: 5, net: true, xkind: 'stroke' }, o.xkind === 'quota' ? { qa: q(A), qb: q(B) } : {}, o));
    const pick = r => r && ({ a: r.aNet, b: r.bNet, set: r.segments[0].settled, w: r.segments[0].winnerKey, st: r.segments[0].status, ff: r.segments[0].forfeit, line: _t2CrossSegLine(r.segments[0], r, { first: k => k }).text });
    O.st = pick(tot(seat('A', -1, 9), seat('B', 0), {})); O.stLive = pick(tot(seat('A', -1, 9), seat('B', half, 0, false), {}));
    O.stPerAhead = pick(tot(seat('A', -1, 9), seat('B', 0), { per: true })); O.stPerBehind = pick(tot(seat('A', 1, 9), seat('B', 0), { per: true }));
    O.qu = pick(tot(seat('A', -1, 9), seat('B', 1), { xkind: 'quota' })); O.both = pick(tot(seat('A', -1, 9), seat('B', 0, 9), {})); O.none = pick(tot(seat('A', -1), seat('B', 0), {}));
    O.short = pick(tot(seat('A', -1, 5), seat('B', half), {}));   // his day finished after nine
    const grp = (Ps, o) => _t2SettleCrossGroupTotal(Ps, Object.assign({ value: 5, net: true, xkind: 'stroke', q: Ps.map(q) }, o || {}));
    const lateW = h => h < 2 ? 1 : -1;
    const G = grp([seat('A', -1, 2), seat('B', 0), seat('C', lateW), seat('D', 0)]); O.g = G.money; O.gPlayed = G.played; O.gSt = G.segments[0].status; O.gLv = G.segments[0].leavers;
    O.gTie = grp([seat('A', -1, 2), seat('B', 0), seat('C', 0)]).money; O.gQ = grp([seat('A', -1, 2), seat('B', 0), seat('C', lateW)], { xkind: 'quota' }).money; O.gOne = grp([seat('A', -1, 2), seat('B', -1, 5), seat('C', 3)]).money;
    O.gLive = grp([seat('A', -1, 2), seat('B', half, 0, false), seat('C', half, 0, false)]).segments[0].settled;
    O.mShort = (r => r && [r.settled, r.winnerKey])(_t2SettleCrossPair(seat('A', 0, 5), seat('B', half), true));
    // whole-event pools with a scramble on Day 2
    const day = (d, scr) => { const g = mk({ a: 0, b: 1, c: 2 }, {}, scr ? { scramble: { teamA: ['a'], teamB: ['b'] } } : {}, { code: 'D' + d, t2: { day: d } }); if (scr) { g.scores = {}; g.scrambleData = {}; } return { data: g }; };
    const t = { num_days: 3, settings: { eventPools: { lowNet: { on: true, value: 10 } }, dayGames: { 2: { scramble: { value: 5 } } } } };
    const ep = r => r && ({ done: r.done, nDays: r.nDays, skip: r.skipDays, m: r.pools[0].rows.map(x => [x.name, x.money, x.days, x.all]), txt: bgEventPoolsStandingsHtml(r).replace(/<[^>]+>/g, ' ') });
    O.ep = ep(bgComputeEventPools([day(1), day(2, true), day(3)], t)); O.epNotYet = ep(bgComputeEventPools([day(1)], t)); O.epOwn = ep(bgComputeEventPools([day(1), day(2), day(3)], Object.assign({}, t, { settings: { eventPools: t.settings.eventPools } })));
    O.dayList = [1, 2].map(d => bgEventPoolsDayHtml(Object.assign({ __numDays: 3 }, t.settings), d).length > 0);
    O.rcOwn = bgSharedBall({ ryderCup: { seg1: 'bestball', seg2: 'bestball', seg3: 'bestball' } }); O.rcShare = bgSharedBall({ ryderCup: { seg1: 'bestball', seg2: 'scramble', seg3: 'altshot' } });
    return O;
  });
  const J = JSON.stringify, zero = m => Math.abs(Object.values(m || { x: 9 }).reduce((s, v) => s + v, 0)) < 1e-9, eq = (m, w) => m && J(Object.keys(w).map(k => m[k])) === J(Object.values(w));
  const lose = { a: -10, b: -10, c: 10, d: 10 }, win = { a: 10, b: 10, c: -10, d: -10 };
  ['teamMatch', 'comboScore', 'shamble', 'teamLowball'].forEach(k => {
    ok(eq(R[k].m, lose) && R[k].left === 'A', k + ': the pair that left while ahead loses', R[k]); ok(/forfeit/.test(R[k].line) && /^(?!.*Al).*Cy|Cy & Di won/.test(R[k].line), k + ': the result line says who won by forfeit', R[k].line);
    ok(eq(R[k + '1'], k === 'comboScore' ? lose : (k === 'teamMatch' || k === 'teamLowball' || k === 'shamble') ? R[k + '1'] : win) && zero(R[k + '1']), k + ': one partner leaving', R[k + '1']);
    ok(eq(R[k + '0'], win), k + ': nobody leaves, unchanged', R[k + '0']); ok(eq(R[k + '4'], win), k + ': everyone stops, unchanged', R[k + '4']); });
  ok(eq(R.teamMatch1, win), 'best ball: one partner leaving, the other plays on and still wins', R.teamMatch1);
  ok(eq(R.closed, win), 'closed out before they left: the match stands', R.closed);
  ok(eq(R.tq, { a: -10, b: -10, c: 10, d: 10 }), 'Team Quota pool', R.tq); ok(R.tqmLast === 'A' && R.tqm.a === -10 && zero(R.tqm), 'Team Quota, three teams: the one that left ranks last', [R.tqm, R.tqmLast]);
  ok(eq(R.el, lose) && /Cy & Di won \(forfeit\)/.test(R.elLine), "Team 11's: the pair that stayed is paid", [R.el, R.elLine]);
  ok(R.st.a === -5 && R.st.b === 5 && R.st.set && R.st.ff && /B won \(forfeit\)/.test(R.st.line), 'Stroke cross bet: the leaver was ahead and loses', R.st);
  ok(!R.stLive.set && R.stLive.a === 0 && R.stLive.w === 'B', 'still pending while the other man plays', R.stLive);
  ok(R.stPerAhead.b === 5 && R.stPerBehind.b === 45, 'per stroke: one stroke at least, or the gap he was behind', [R.stPerAhead, R.stPerBehind]);
  ok(R.qu.b === 5, 'Quota cross bet', R.qu); ok(R.both.a === 5 && R.none.a === 5 && !R.none.ff, 'both left / nobody left: as before', [R.both, R.none]); ok(R.short.b === 5, 'the other man finished a short day: settled', R.short);
  ok(eq(R.g, { A: -5, B: -5, C: 15, D: -5 }) && R.gPlayed === 18 && /A left early/.test(R.gSt) && R.gLv[0] === 'A', 'four-man bet: one leaves after 2, the rest play all 18', [R.g, R.gPlayed, R.gSt]);
  ok(eq(R.gTie, { A: -5, B: 2.5, C: 2.5 }), 'the rest tie: they split what he pays', R.gTie); ok(eq(R.gQ, { A: -5, B: -5, C: 10 }), 'four-man quota', R.gQ); ok(eq(R.gOne, { A: -5, B: -5, C: 10 }), 'two leave: the last man wins', R.gOne); ok(R.gLive === false, 'not settled while they play', R.gLive);
  ok(J(R.mShort) === J([true, 'B']), 'Match cross bet: settles when the other man finished a short day', R.mShort);
  ok(R.ep && R.ep.done && R.ep.nDays === 2 && J(R.ep.skip) === '[2]' && R.ep.m[0][0] === 'Al Ace' && R.ep.m[0][1] === 20 && R.ep.m[0][2] === 2 && /Scramble days are skipped \(Day 2\)/.test(R.ep.txt), 'whole-event pool pays with a scramble day in the middle', R.ep);
  ok(R.epNotYet && !R.epNotYet.done && R.epNotYet.nDays === 2, 'before the scramble starts it is already left out', R.epNotYet); ok(R.epOwn.nDays === 3 && !/skipped/.test(R.epOwn.txt), 'no scramble: all three days', R.epOwn);
  ok(R.dayList[0] && !R.dayList[1], "the scramble day's list does not show the all-days pools", R.dayList); ok(!R.rcOwn && R.rcShare, 'Ryder Cup: own-ball segments still count', [R.rcOwn, R.rcShare]);
  ok(!errs.length, 'no page errors', errs);
  console.log(fails.length ? 'FAIL ' + fails.length + '/' + n + '\n' + fails.join('\n') : 'PASS ' + n); await b.close(); process.exit(fails.length ? 1 : 0);
})();
