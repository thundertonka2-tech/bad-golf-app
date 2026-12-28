// qa/qa_v2443_games_handchecks.js -- numbers worked out by hand from the rules, held against the app's own functions (qa/app.js):
// the handicap engine (differentials, the index table, tee-adjusted course handicap, play without course handicap, a typed handicap
// standing until 5 rounds, switched-off rounds), the whole-unit settle rule, Unit restrictions, the finish notification, and a few
// of the rules Tyler decided (Niners Blitz sweep, skins carry, a 3-way split).   node qa/qa_v2443_games_handchecks.js golf-app.html
'use strict';
const path = require('path'), vm = require('vm'); const { loadApp } = require(path.join(__dirname, 'app.js')); const LIB = require('./qa_v2179_games_lib.js');
const app = loadApp(path.resolve(process.argv[2] || 'golf-app.html'));
vm.runInContext('console.warn = () => {}; var __G = (' + LIB.toString() + ')();', app.ctx);
function T() {
  const out = { n: 0, fails: [] }; const eq = (got, want, what) => { out.n++; if (JSON.stringify(got) !== JSON.stringify(want)) out.fails.push(what + ': app says ' + JSON.stringify(got) + ', by hand ' + JSON.stringify(want)); };
  // ---- differentials: (113 / slope) x (gross - rating), to a tenth, an exact .x5 goes up ----
  eq(calcDifferential(85, 72.0, 113), 13.0, 'differential 85 on 72.0/113');
  eq(calcDifferential(90, 71.3, 127), 16.6, 'differential 90 on 71.3/127 (16.639)');
  eq(calcDifferential(77.65, 72, 113), 5.7, 'differential exact 5.65 rounds up to 5.7');
  eq(calcDifferential(80, 72.5, 120), 7.1, 'differential 80 on 72.5/120 (7.0625)');
  eq(calcDifferential(70, 72.4, 130), -2.1, 'differential under the rating 70 on 72.4/130 (-2.086)');
  eq(calcDifferential(80, null, 120), null, 'no rating, no differential'); eq(calcDifferential(80, 72, 0), null, 'no slope, no differential');
  // ---- the index table ----
  const H = ds => ds.map((d, i) => ({ differential: d, date: 1000 + i, complete: true, holesScored: 18 }));
  eq(calcHandicapIndex(H([10, 12])).index, null, '2 rounds: no index');
  eq(calcHandicapIndex(H([10.4, 12, 15])).index, 8.4, '3 rounds: lowest - 2.0');
  eq(calcHandicapIndex(H([10.4, 12, 15, 9.9])).index, 8.9, '4 rounds: lowest - 1.0');
  eq(calcHandicapIndex(H([10.4, 12, 15, 9.9, 20])).index, 9.9, '5 rounds: lowest');
  eq(calcHandicapIndex(H([10.4, 12, 15, 9.9, 20, 11])).index, 9.2, '6 rounds: avg lowest 2 (10.15) - 1.0 = 9.15 -> 9.2');
  eq(calcHandicapIndex(H([10.4, 12, 15, 9.9, 20, 11, 30])).index, 10.2, '7 rounds: avg lowest 2 = 10.15 -> 10.2');
  eq(calcHandicapIndex(H([10.4, 12, 15, 9.9, 20, 11, 30, 31, 32])).index, 10.4, '9 rounds: avg lowest 3 = 10.433');
  eq(calcHandicapIndex(H([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).index, 2.5, '12 rounds: avg lowest 4');
  eq(calcHandicapIndex(H([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])).index, 3, '15 rounds: avg lowest 5');
  eq(calcHandicapIndex(H([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17])).index, 3.5, '17 rounds: avg lowest 6');
  eq(calcHandicapIndex(H([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19])).index, 4, '19 rounds: avg lowest 7');
  const d20 = [4.7, 7.5, 10.5, 11.4, 11.4, 12.3, 14.1, 14.1, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
  eq(calcHandicapIndex(H(d20)).index, 10.8, '20 rounds: avg lowest 8 = 10.75 -> 10.8 (rounded, the 11/18 decision)');
  eq(calcHandicapIndex(H([0.1].concat(d20))).index, 10.8, '21 rounds: only the latest 20 count (the oldest, a 0.1, is out)');
  eq(calcHandicapIndex(H(d20.slice(0, 19)).concat([{ differential: 0.2, date: 5000, complete: true, holesScored: 18, hcpOff: true }])).index, 10.3, 'a switched-off round never counts (19 rounds: lowest 7 = 71.9/7 = 10.27; with the 0.2 it would be lower)');
  eq(calcHandicapIndex([{ differential: 5, date: 1, holesScored: 9 }, { differential: 6, date: 2, holesScored: 9 }, { differential: 7, date: 3, holesScored: 9 }]).index, null, 'three 9-hole rounds (27 holes): no index yet');
  eq(calcHandicapIndex(H([-1.3, -1.2, 5, 6, 7, 8, 9])).index, -1.2, 'a plus index: avg -1.25 rounds up to -1.2');
  eq(bgRoundIndex(10.05), 10.1, 'index 10.05 -> 10.1'); eq(bgRoundIndex(10.04), 10, 'index 10.04 -> 10.0'); eq(bgRoundIndex(-0.04), 0, 'never -0');
  // ---- a typed handicap stands until 5 rounds ----
  const e4 = { name: 'Zed Qa', hcp: 14, scoreHistory: H([10.4, 12, 15, 9.9]) }, e5 = { name: 'Zed Qa', hcp: 14, scoreHistory: H([10.4, 12, 15, 9.9, 20]) }, n4 = { name: 'Zed Qa', scoreHistory: H([10.4, 12, 15, 9.9]) };
  const h4 = bgHcpFor(e4), h5 = bgHcpFor(e5), hn = bgHcpFor(n4);
  eq([h4.index, h4.held, h4.heldIndex], [null, true, 8.9], 'typed 14 with 4 rounds: the typed number stands'); eq(h5.index, 9.9, 'typed 14 with 5 rounds: the worked-out index takes over'); eq(hn.index, 8.9, 'nothing typed, 4 rounds: the worked-out index');
  // ---- course handicap: index x slope/113 + (rating - par), .5 up ----
  eq(computeCourseHcp(10.2, { rating: 72.2, slope: 135 }, 72), 12, 'CH 10.2 at 135 / 72.2 / par 72 (12.39)');
  eq(computeCourseHcp(10.2, { rating: 69.8, slope: 119 }, 72), 9, 'CH 10.2 at 119 / 69.8 / par 72 (8.54)');
  eq(computeCourseHcp(11.3, { rating: 72, slope: 113 }, 71.8 + 0.7), 11, 'CH exact 10.8'); eq(computeCourseHcp(10, { rating: 72.5, slope: 113 }, 72), 11, 'CH exact 10.5 goes up to 11');
  eq(computeCourseHcp(-10, { rating: 71.5, slope: 113 }, 72), -10, 'plus: -10.5 goes up to -10 (+10)');
  eq(computeCourseHcp(0.2, { rating: 71.3, slope: 113 }, 71), 1, 'CH 0.2 + 0.3 = exact 0.5 -> 1 (no float noise)');
  eq(computeCourseHcp(10, { rating: 68.4, slope: 113 }, 35), 4, 'a nine with an 18-hole rating: 5 x 1 + (34.2 - 35) = 4.2');
  eq(computeCourseHcp(10, { rating: 35.1, slope: 120 }, 36), 4, 'a nine with a 9-hole rating: 5 x 120/113 + (35.1 - 36) = 4.41');
  eq(computeCourseHcp(12.4, null, 72), 12, 'no tee: the index, rounded'); eq(computeCourseHcp(null, { rating: 72, slope: 120 }, 72), null, 'no index, no course handicap');
  eq(computeCourseHcp(10, { rating: 72, slope: 113, ratingW: 74.5, slopeW: 130 }, 72, 'F'), 14, "the women's rating / slope: 11.50 + 2.5 = 14.0");
  // ---- play without course handicap: the index rounded, halved on a nine ----
  eq([bgPlainHcp(12.4), bgPlainHcp(12.5), bgPlainHcp(12.6), bgPlainHcp(-1.5), bgPlainHcp(12.4, true), bgPlainHcp(13, true), bgPlainHcp('')], [12, 13, 13, -1, 6, 7, 0], '12.4 plays as 12 (12.5 -> 13, +1.5 -> +1, nine: 6.2 -> 6, 6.5 -> 7)');
  eq([bgHcpPct(13, 80), bgHcpPct(15, 50), bgHcpPct(-3, 50), bgHcpPct(10, null)], [10, 8, -1, 10], 'allowance %: 10.4 -> 10, 7.5 -> 8, +1.5 -> +1');
  eq(bgApplyHcpBasis([18, 9, 4], 'lowest', 80).map(x => x.hcp), [11, 4, 0], 'off the lowest at 80%: 14, 7, 3 then minus 3');
  eq(bgApplyHcpBasis([18, 9, 4], 'full', 100).map(x => x.hcp), [18, 9, 4], 'full handicaps');
  // strokes: 12 over 18 (SI 1-12), 20 over 18 (two on SI 1-2), +2 gives back on SI 18, 17; par-3 and max-one options
  eq([1, 12, 13].map(si => strokesOnHole(12, si, 4, {}, 18)), [1, 1, 0], 'a 12 gets a stroke on SI 1-12'); eq([2, 3].map(si => strokesOnHole(20, si, 4, {}, 18)), [2, 1], 'a 20 gets two on SI 1-2');
  eq([18, 17, 16].map(si => strokesOnHole(-2, si, 4, {}, 18)), [-1, -1, 0], 'a +2 gives one back on SI 18 and 17'); eq(strokesOnHole(20, 1, 3, { noPar3Strokes: true }, 18), 0, 'no strokes on par 3s');
  eq(strokesOnHole(20, 1, 4, { maxOneStroke: true }, 18), 1, 'max of 1 stroke per hole'); eq([3, 4].map(si => strokesOnHole(12, si, 4, {}, 9)), [2, 1], 'a 12 over nine holes: two on SI 1-3');
  // ---- whole units: one figure everywhere, adds to zero ----
  const P = ids => ids.map(id => ({ id, name: id }));
  eq(bgSettleNets({ a: 3.33, b: 3.33, c: 3.34, d: -10 }, P(['a', 'b', 'c', 'd'])), { a: 3, b: 3, c: 4, d: -10 }, 'a 10 split three ways: +3 +3 +4 -10');
  eq(bgSettleNets({ a: 12.5, b: -12.5 }, P(['a', 'b'])), { a: 12, b: -12 }, '12.5 each way: one whole figure for both (12, the fixed-order rule)'); eq(bgSettleNets({ a: -12.5, b: 12.5 }, P(['a', 'b'])), { a: -13, b: 13 }, '12.5 the other way: one whole figure for both (13)');
  eq(bgSettleNets({ a: 0.5, b: 0.5, c: -1 }, P(['a', 'b', 'c'])), { a: 0, b: 1, c: -1 }, 'two halves and a one: adds to zero, the fixed-order rule decides who gets the unit');
  eq(bgSettleNets({ a: 0.25, b: 0.25, c: -0.5 }, P(['a', 'b', 'c'])), { a: 0, b: 0, c: 0 }, 'quarters wash out');
  eq(calculateSettlements({ a: 30, b: -10, c: -20 }, [{ id: 'a', name: 'A A' }, { id: 'b', name: 'B B' }, { id: 'c', name: 'C C' }]).map(x => [x.fromId, x.toId, x.amount]), [['c', 'a', 20], ['b', 'a', 10]], 'who pays who: the biggest debt first');
  // ---- Unit restrictions: nobody loses more than the cap; the winners give back in proportion ----
  eq(bgUnitCapAdjust({ a: 30, b: 10, c: -40 }, ['a', 'b', 'c'], 20), { a: -15, b: -5, c: 20 }, 'cap 20: the 40 loser pays 20; 20 comes off the winners 3:1');
  eq(bgUnitCapAdjust({ a: 30, b: -10, c: -20 }, ['a', 'b', 'c'], 20), null, 'cap 20: nobody over it, nothing changes');
  eq(bgUnitCapAdjust({ a: 50, b: -25, c: -25 }, ['a', 'b', 'c'], 10), { a: -30, b: 15, c: 15 }, 'cap 10: both losers held at 10');
  // ---- games through the real settle ----
  const { mk, cat } = __G; const money = (g, key) => { const ag = computeAllGameMoney(g), r = ag.byGame.find(b => b.key === key); return g.players.map(p => r ? Math.round((r.money[p.id] || 0) * 100) / 100 : null); };
  const base = (n, sc) => { const g = mk({ n, holes: 18, finished: true, hcps: new Array(n).fill(0) }); g.players.forEach((p, i) => { g.scores[p.id] = g.pars.map((par, h) => par + (sc[i][h] || 0)); }); return g; };
  { // Niners Blitz (Tyler 11/2): winning a hole outright by 2 or more sweeps all 9; a 3-5-5 hole pays 9-0-0. Everything else level (3-3-3).
    const z = new Array(18).fill(0), a = z.slice(), g = base(3, [a, z.map((v, h) => h === 3 ? 2 : 0), z.map((v, h) => h === 3 ? 2 : 0)]); const c = cat(g).niners; c.blitz = true; c.net = false; c.value = 1; g.games.niners = c;
    eq(money(g, 'niners'), [6, -3, -3], 'Niners Blitz: a 3-5-5 hole pays 9-0-0 (60 v 51 v 51 points, against the average 54)');
    const g2 = base(3, [a, z.map((v, h) => h === 3 ? 1 : 0), z.map((v, h) => h === 3 ? 1 : 0)]); const c2 = cat(g2).niners; c2.blitz = true; c2.net = false; c2.value = 1; g2.games.niners = c2;
    eq(money(g2, 'niners'), [2, -1, -1], 'Niners Blitz: winning by 1 is a plain 5-2-2 hole (56 v 53 v 53, average 54)'); }
  { // skins, carry over: holes 1-2 halved, hole 3 won -> 3 skins at 5 from each of the other three; nobody wins another hole
    const z = new Array(18).fill(0), g = base(4, [z.map((v, h) => h === 2 ? -1 : 0), z.map((v, h) => h === 17 ? -1 : 0), z, z]); const c = cat(g).skins; c.value = 5; c.net = false; c.tieRule = 'carry'; g.games.skins = c;
    eq(money(g, 'skins'), [-30, 210, -90, -90], 'skins with carry overs: hole 3 is worth 3 skins, hole 18 is worth 15');
    const g2 = base(4, [z.map((v, h) => h === 2 ? -1 : 0), z, z, z]); const c2 = cat(g2).skins; c2.value = 5; c2.net = false; c2.tieRule = 'none'; g2.games.skins = c2; const m2 = money(g2, 'skins');
    out.n++; if (!(m2[0] === 15 && m2[1] === -5)) out.fails.push('skins with no carry over: one skin, 5 from each: app says ' + JSON.stringify(m2)); }
  { // the finish notification prints the settled whole figure (12.5 each way reads +13 / -13, like the Board)
    const z = new Array(18).fill(0), g = base(2, [z, z.map((v, h) => h < 5 ? -1 : 0)]); const c = cat(g).skins; c.value = 2.5; c.net = false; c.tieRule = 'none'; g.games.skins = c; const ag = computeAllGameMoney(g), nets = bgSettleNets(ag.combined, g.players), t = bgFinishSummaryLines(g);
    eq([ag.combined.P0, ag.combined.P1], [-12.5, 12.5], 'five skins at 2.5'); eq(nets, { P0: -13, P1: 13 }, 'settles 13');
    out.n++; if (!(/ · \+13$/m.test(t) && / · -13$/m.test(t))) out.fails.push('the finish notification should print the settled +13 / -13: ' + JSON.stringify(t));
    const g3 = base(2, [z, z.map((v, h) => h < 1 ? -1 : 0)]); const c3 = cat(g3).skins; c3.value = 0.5; c3.net = false; c3.tieRule = 'none'; g3.games.skins = c3; const t3 = bgFinishSummaryLines(g3), n3 = bgSettleNets(computeAllGameMoney(g3).combined, g3.players);
    out.n++; if (/[+-]0\b/.test(t3)) out.fails.push('the finish notification printed "+0": ' + JSON.stringify(t3)); out.n++; if (!(/ · \+1$/m.test(t3) === (n3.P1 === 1))) out.fails.push('finish notification v settle on a half unit: ' + JSON.stringify([t3, n3])); }
  return out;
}
const R = vm.runInContext('(' + T.toString() + ')()', app.ctx);
R.fails.forEach(f => console.log('  FAIL ' + f));
console.log(R.fails.length ? 'FAILED ' + R.fails.length + ' of ' + R.n : 'ALL ' + R.n + ' HAND-CHECKS PASSED');
process.exit(R.fails.length ? 1 : 0);
