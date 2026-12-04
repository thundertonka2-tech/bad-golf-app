'use strict';
// qa/qa_v2216_gps_quota_extra_bubbles.js -- v2216: every extra Quota bet gets its own GPS bubble.
//   node qa/qa_v2216_gps_quota_extra_bubbles.js [golf-app.html|www/index.html]
const path = require('path');
const { w, doc, bootErr, FILE, SRC } = require('./dom.js');
let fails = 0, checks = 0;
const ok = (n, c, d) => { checks++; if (!c) { fails++; console.log('  FAIL  ' + n + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); } else if (process.env.V) console.log('  PASS  ' + n); };
console.log('== ' + path.basename(FILE) + '   boot: ' + (bootErr ? bootErr.message : 'clean'));
const fn = n => w.__fn(n);
const PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], SIS = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
const names = [['Tyler', 'OConnor', 4], ['Kevin', 'Wells', 9], ['Rolo', 'Castillo', 18], ['Beau', 'Jackson', 16]];
const players = names.map((n, i) => ({ id: 'p' + i, name: n[0] + ' ' + n[1], firstName: n[0], lastName: n[1], hcp: n[2], rawHcp: n[2], baseHcp: n[2], teeLabel: 'Blue' }));
// 9 holes played: Tyler pars everything, Kevin bogeys everything, Rolo double-bogeys, Beau bogeys
const off = [0, 1, 2, 1];
const scores = {}; players.forEach((p, i) => { scores[p.id] = PARS.map((par, h) => h < 9 ? par + off[i] : null); });
const g = { code: 'QX1', players, scores, pars: PARS.slice(), sis: SIS.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18 },
  course: 'Buffalo Creek', courseId: 'qa', createdAt: 1, updatedAt: 1,
  games: { quota: { mode: 'pool', buyin: 5, payout: 'winner', net: true, basis: 'auto', participants: players.map(p => p.id) },
    quotaMore: [
      { mode: 'perpoint', value: 1, net: true, basis: 'auto', participants: ['p0', 'p1'], participantNames: ['Tyler OConnor', 'Kevin Wells'] },
      { mode: 'perpoint', value: 1, net: true, basis: 'auto', participants: ['p1', 'p2'], participantNames: ['Kevin Wells', 'Rolo Castillo'] }] } };
const info = fn('bgQuotaExtraBubbleInfo');
ok('helper exists', typeof info === 'function');
const T = info(g, 'p0');
ok('Tyler sees two extra bubbles (one per extra bet)', Array.isArray(T) && T.length === 2, T);
ok('bet 1 (Tyler v Kevin), Tyler in it: his margin over "vs Kevin"', T[0] && T[0].sub === 'vs Kevin' && /^(\+\d+|−\d+|AS)$/.test(T[0].val), T[0]);
ok('bet 2 (Kevin v Rolo), Tyler not in it: the lead and who is up (or all square)', T[1] && (/ up$/.test(T[1].sub) || T[1].sub === 'Kevin v Rolo') && /^(\+\d+|AS)$/.test(T[1].val), T[1]);
ok('the tooltip names the bet and both players', /Quota: Tyler vs Kevin/.test(T[0].title) && /Kevin .*Rolo|Rolo .*Kevin/.test(T[1].title), T.map(x => x.title));
const K = info(g, 'p1');
ok('Kevin is in both: "vs Tyler" and "vs Rolo"', K.length === 2 && K[0].sub === 'vs Tyler' && K[1].sub === 'vs Rolo', K);
ok('the two sides of one bet mirror each other', (T[0].val === 'AS' && K[0].val === 'AS') || (T[0].val.replace('+', '') === K[0].val.replace('−', '')), [T[0], K[0]]);
ok('no extra bets -> no extra bubbles', info(Object.assign({}, g, { games: { quota: g.games.quota } }), 'p0').length === 0);
ok('before anyone scores: all square', info(Object.assign({}, g, { scores: {} }), 'p0').every(x => x.val === 'AS'), info(Object.assign({}, g, { scores: {} }), 'p0'));
// three-player extra bet: place
const g3 = JSON.parse(JSON.stringify(g)); g3.games.quotaMore = [{ mode: 'pool', buyin: 5, net: true, basis: 'auto', participants: ['p0', 'p1', 'p2'], participantNames: ['Tyler OConnor', 'Kevin Wells', 'Rolo Castillo'] }];
const T3 = info(g3, 'p0');
ok('three-player extra bet: my place over "of 3"', T3.length === 1 && /^(1st|2nd|3rd)$/.test(T3[0].val) && T3[0].sub === 'of 3', T3);
const B3 = info(g3, 'p3');
ok('...and Beau (not in it) sees the leader\'s lead', B3.length === 1 && (/ up$/.test(B3[0].sub) || /players$/.test(B3[0].sub)), B3);
// pace: after 9 holes Tyler (pars, 4 hcp) should lead Kevin (bogeys, 9 hcp) on points-vs-quota pace? compute by hand
{
  const qT = w.quotaTargetFor(g, g.games.quotaMore[0], players[0]), qK = w.quotaTargetFor(g, g.games.quotaMore[0], players[1]);
  const cp = w.computeQuotaPoints(Object.assign({}, g, { games: { quota: Object.assign({}, g.games.quotaMore[0]) } }), g.games.quotaMore[0], [players[0], players[1]]);
  const oT = cp.points.p0 - Math.round(qT * 9 / 18), oK = cp.points.p1 - Math.round(qK * 9 / 18), d = oT - oK;
  const want = d > 0 ? '+' + d : (d < 0 ? '\u2212' + Math.abs(d) : 'AS');
  ok('mid-round margin is points vs quota scaled to holes played (' + want + ')', T[0].val === want, { got: T[0].val, want, oT, oK });
  const F = JSON.parse(JSON.stringify(g)); players.forEach((p, i) => { F.scores[p.id] = PARS.map(par => par + off[i]); }); F.finishedAt = 9;
  const fT = info(F, 'p0')[0];
  const cpF = w.computeQuotaPoints(Object.assign({}, F, { games: { quota: F.games.quotaMore[0] } }), F.games.quotaMore[0], [F.players[0], F.players[1]]);
  const dF = (cpF.points.p0 - qT) - (cpF.points.p1 - qK);
  ok('finished: the full quota (the settled result)', fT.val === (dF > 0 ? '+' + dF : (dF < 0 ? '\u2212' + Math.abs(dF) : 'AS')), { fT, dF });
}
// the GPS screen wires it
ok('GPS screen: updateQuotaBubble paints the extra bubbles first, they hide on a new hole, and they share the Quota look',
  /function updateQuotaBubble\(\) \{\n    try \{ updateQuotaExtraBubbles\(\); \}/.test(SRC) && /querySelectorAll\('\.gps-qx-bubble'\)\.forEach\(function \(x\) \{ x\.style\.display = 'none'; \}\)/.test(SRC) && /\.gps-qx-bubble \{/.test(SRC));
console.log((fails ? 'FAIL' : 'PASS') + '  qa_v2216_gps_quota_extra_bubbles ' + (checks - fails) + '/' + checks);
process.exit(fails ? 1 : 0);
