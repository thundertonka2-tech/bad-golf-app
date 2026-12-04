'use strict';
// qa/qa_v2219_banker_par3_variations.js -- v2219 Banker options: automatic par-3 triple, presses on par 3s only,
// Closest to the pin takes the bank (rotation resumes), banker pays double. Everything multiplies.
const path = require('path');
const { w, doc, bootErr, FILE, SRC } = require('./dom.js');
let fails = 0, checks = 0;
const ok = (n, c, d) => { checks++; if (!c) { fails++; console.log('  FAIL  ' + n + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); } else if (process.env.V) console.log('  PASS  ' + n); };
console.log('== ' + path.basename(FILE) + '   boot: ' + (bootErr ? bootErr.message : 'clean'));
const fn = n => w.__fn(n);
const calc = fn('calcBanker'), who = fn('getBankerForHole'), pm = fn('_bgBankerPressMult');
// hole 1 par 4, hole 2 par 3, hole 3 par 4 ... (par 3s at 2, 5, 11, 16)
const PARS = [4,3,4,5,3,4,4,5,4,4,3,4,5,4,4,3,4,5], SIS = [1,17,3,5,15,7,9,11,13,2,18,4,6,8,10,16,12,14];
const mk = (cfg, sc, extra) => {
  const players = ['Ann', 'Bob', 'Cal'].map((n, i) => ({ id: 'p' + i, name: n + ' Q', firstName: n, lastName: 'Q', hcp: 0, rawHcp: 0, baseHcp: 0, teeLabel: 'Blue' }));
  const scores = {}; players.forEach((p, i) => { scores[p.id] = PARS.map((par, h) => (sc && sc[i] && sc[i][h] != null) ? sc[i][h] : null); });
  return Object.assign({ code: 'BK', players, scores, pars: PARS.slice(), sis: SIS.slice(), tees: [{ label: 'Blue', rating: 72, slope: 113 }], hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18 },
    games: { banker: Object.assign({ net: false, mode: 'rotation', loserStart: 99, birdieDouble: 'off', defaultBet: 1, order: 'setup' }, cfg) }, bankerData: { holes: {}, picks: {}, bankerOrder: ['p0', 'p1', 'p2'] }, createdAt: 1, updatedAt: 1 }, extra || {});
};
// hole 2 (par 3): banker = Bob (rotation p1). Ann 3 beats Bob 4; Cal 4 ties.
const sc2 = [[5, 3], [5, 4], [5, 4]];
const h2 = r => (r.holeResults || []).find(x => x.hole === 2);
// 1) automatic triple
{
  const off = calc(mk({}, sc2)), on = calc(mk({ par3Auto: true }, sc2));
  ok('auto triple off: Ann wins 1 from Bob on the par 3', h2(off).matchups.find(m => m.playerId === 'p0').wager === 1, h2(off));
  ok('auto triple on: the par 3 is worth 3 before anyone presses', h2(on).matchups.find(m => m.playerId === 'p0').wager === 3 && on.money.p0 === 3 && on.money.p1 === -3, { m: on.money, h: h2(on) });
  ok('...and only on par 3s (a par 4 stays 1x)', pm({ par3Auto: true }, 4, null, 0) === 1 && pm({ par3Auto: true }, 3, null, 0) === 3);
  ok('...a press on top multiplies (3 x 2 = 6), a press-back too (x2 = 12)', pm({ par3Auto: true }, 3, { pressed: true }, 0) === 6 && pm({ par3Auto: true }, 3, { pressed: true }, 1) === 12);
  ok('mid-air triple press: a player press on a par 3 triples (3); the banker press-back doubles it (6)', pm({ par3TriplePress: true }, 3, { pressed: true }, 0) === 3 && pm({ par3TriplePress: true }, 3, { pressed: true }, 1) === 6);
  ok('v2220: a banker press-back on a game nobody pressed is x2, not x3 (Tyler: "for the press back it would be x2")', pm({ par3TriplePress: true }, 3, null, 1) === 2 && pm({ par3TriplePress: true }, 3, null, 2) === 4);
  ok('v2220: two player presses on a par 3 = 3 x 2 = 6; plus a press-back = 12', pm({ par3TriplePress: true }, 3, { pressCount: 2 }, 0) === 6 && pm({ par3TriplePress: true }, 3, { pressCount: 2 }, 1) === 12);
}
// 2) presses on par 3s only
{
  ok('presses-par-3-only: a press on a par 4 does nothing', pm({ pressPar3Only: true }, 4, { pressed: true }, 1) === 1);
  ok('...a press on a par 3 doubles as usual', pm({ pressPar3Only: true }, 3, { pressed: true }, 0) === 2);
  const g = mk({ pressPar3Only: true }, [[3, 3], [4, 4], [4, 4]]);
  g.bankerData.holes[1] = { presses: [{ playerId: 'p1', pressed: true }], blindPress: true };   // banker Ann on hole 1 (par 4)
  const r = calc(g); const h1 = r.holeResults.find(x => x.hole === 1);
  ok('...a blind press on a par 4 is ignored too (Bob loses 1, not 6)', h1.matchups.find(m => m.playerId === 'p1').wager === 1, h1);
}
// 3) banker pays double
{
  const all = calc(mk({ paysDouble: 'all' }, sc2));
  ok('banker pays double: Ann beats banker Bob on the par 3 -> Bob pays 2', all.money.p0 === 2 && all.money.p1 === -2, all.money);
  const win = calc(mk({ paysDouble: 'all' }, [[5, 5], [5, 4], [5, 4]]));
  ok('...but the banker only WINS 1 (Ann 5 vs Bob 4 on hole 2)', win.money.p0 === -1 && win.money.p1 === 1, win.money);
  const p3 = calc(mk({ paysDouble: 'par3' }, [[3, 3], [4, 4], [4, 4]]));   // hole 1: banker Ann wins (par 4); hole 2: banker Bob loses to Ann (par 3)
  ok('"par 3s" only doubles the par 3 loss', p3.money.p1 === -1 - 2 && p3.money.p0 === 1 + 1 + 2, p3.money);
  const stack = calc(mk({ paysDouble: 'par3', par3Auto: true }, sc2));
  ok('stacks: auto triple x banker-pays-double on a par 3 = 6', stack.money.p0 === 6 && stack.money.p1 === -6, stack.money);
}
// 4) CTP takes the bank
{
  const g = mk({ ctpBank: true }, [[4, 3, 4], [4, 3, 4], [4, 3, 4]]);
  ok('rotation without a CTP mark: hole 3 is Cal\'s', who(g, 3).id === 'p2');
  g.bankerData.holes[2] = { ctpPid: 'p0' };
  ok('Ann closest on par-3 hole 2 -> Ann banks hole 3', who(g, 3).id === 'p0');
  ok('...and the rotation resumes: hole 4 is Ann\'s turn (p0) as before, hole 5 Bob\'s', who(g, 4).id === 'p0' && who(g, 5).id === 'p1');
  const g2 = mk({ ctpBank: true }, [[4, 3, 4], [4, 3, 4], [4, 3, 4]], { ctpData: { 2: { pid: 'p1' } } });
  ok('the CTP game\'s winner counts when the group made no mark', who(g2, 3).id === 'p1');
  const g3 = mk({}, [[4, 3, 4]], { ctpData: { 2: { pid: 'p1' } } });
  ok('off: the CTP does not touch the rotation', who(g3, 3).id === 'p2');
  ok('the mark merges between phones (stamped field)', fn('_bgBkGet')({ ctpPid: 'p0' }, 'ctp') === 'p0' && (() => { const h = {}; fn('_bgBkSet')(h, 'ctp', 'p2'); return h.ctpPid === 'p2'; })());
}
// 5) setup saves and restores the options
ok('setup reads and restores all four options', /par3Auto: !!\(\$\('banker-par3-press'\) && \$\('banker-par3-press'\)\.value === 'auto'\)/.test(SRC) && /pressPar3Only:/.test(SRC) && /ctpBank:/.test(SRC) && /paysDouble:/.test(SRC)
  && !!doc.querySelector('#banker-par3-press option[value="auto"]') && !!doc.getElementById('banker-press-holes') && !!doc.getElementById('banker-ctp-bank') && !!doc.getElementById('banker-pays-double'));
console.log((fails ? 'FAIL' : 'PASS') + '  qa_v2219_banker_par3_variations ' + (checks - fails) + '/' + checks);
process.exit(fails ? 1 : 0);
