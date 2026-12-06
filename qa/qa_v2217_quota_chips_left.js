'use strict';
// qa/qa_v2217_quota_chips_left.js -- v2217: Quota bets that aren't the whole group are LEFT-column chips; right side keeps the group game.
const path = require('path');
const { w, bootErr, FILE, SRC } = require('./dom.js');
let fails = 0, checks = 0;
const ok = (n, c, d) => { checks++; if (!c) { fails++; console.log('  FAIL  ' + n + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); } else if (process.env.V) console.log('  PASS  ' + n); };
console.log('== ' + path.basename(FILE) + '   boot: ' + (bootErr ? bootErr.message : 'clean'));
const fn = n => w.__fn(n);
const PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], SIS = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
const names = [['Tyler', 'OConnor', 4], ['Kevin', 'Wells', 9], ['Rolo', 'Castillo', 18], ['Beau', 'Jackson', 16]];
const players = names.map((n, i) => ({ id: 'p' + i, name: n[0] + ' ' + n[1], firstName: n[0], lastName: n[1], hcp: n[2], rawHcp: n[2], baseHcp: n[2], teeLabel: 'Blue' }));
const off = [0, 1, 2, 1];
const scores = {}; players.forEach((p, i) => { scores[p.id] = PARS.map((par, h) => h < 9 ? par + off[i] : null); });
const base = () => ({ code: 'QX2', players: JSON.parse(JSON.stringify(players)), scores: JSON.parse(JSON.stringify(scores)), pars: PARS.slice(), sis: SIS.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127 }],
  hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18 }, course: 'Buffalo Creek', courseId: 'qa', createdAt: 1, updatedAt: 1,
  games: { quota: { mode: 'pool', buyin: 5, payout: 'winner', net: true, basis: 'auto', participants: players.map(p => p.id) },
    quotaMore: [
      { mode: 'perpoint', value: 1, net: true, basis: 'auto', participants: ['p0', 'p1'], participantNames: ['Tyler OConnor', 'Kevin Wells'] },
      { mode: 'perpoint', value: 1, net: true, basis: 'auto', participants: ['p1', 'p2'], participantNames: ['Kevin Wells', 'Rolo Castillo'] }] } });
const chips = fn('bgQuotaSideChips');
ok('chip builder exists', typeof chips === 'function');
const g = base();
const T = chips(g, 'p0');
ok('today\'s card, Tyler: 2 left chips (whole-group Quota stays on the right)', T.length === 2, T);
ok('Tyler v Kevin chip: "+N pts vs Kevin" (v2228 points wording), green when Tyler is ahead', /^(\+\d+ pts?|−\d+ pts?|Even) vs Kevin$/.test(T[0].text) && (T[0].text[0] === '+' ? T[0].cls === 'pos' : true), T[0]);
ok('Kevin v Rolo chip (Tyler not in it): "Kevin +N pts" / "Rolo +N pts" / "Kevin v Rolo even" (v2228), white', /^(Kevin|Rolo) \+\d+ pts?$|^Kevin v Rolo even$/.test(T[1].text) && T[1].cls === 'even', T[1]);
ok('chips lead with the Quota icon (icon + tap target)', T.every(c => c.label === w.bgGameIcon('quota') && c.ik === 'quota'), T.map(c => c.label));
const K = chips(g, 'p1');
ok('Kevin: "vs Tyler" and "vs Rolo"', K.length === 2 && / vs Tyler$/.test(K[0].text) && / vs Rolo$/.test(K[1].text), K);
ok('Kevin\'s side of the Tyler bet mirrors Tyler\'s', (T[0].text.startsWith('Even') && K[0].text.startsWith('Even')) || (T[0].cls === 'pos' && K[0].cls === 'neg') || (T[0].cls === 'neg' && K[0].cls === 'pos'), [T[0], K[0]]);
// a main Quota that is only part of the card is a side bet too
const g2 = base(); g2.games.quota.participants = ['p0', 'p3']; g2.games.quotaMore = [];
const T2 = chips(g2, 'p0');
ok('main Quota for only Tyler + Beau: it is a left chip, "vs Beau"', T2.length === 1 && / vs Beau$/.test(T2[0].text), T2);
ok('whole-group main Quota and no extras: no left chips', chips(Object.assign(base(), { games: { quota: base().games.quota } }), 'p0').length === 0);
ok('before anyone scores: even (v2228)', chips(Object.assign(base(), { scores: {} }), 'p0').every(c => /\b[Ee]ven\b/.test(c.text)), chips(Object.assign(base(), { scores: {} }), 'p0'));
// wiring
ok('left column takes the chips (updateGpsMoneyMatch)', /bgQuotaSideChips\(g, myId\)\.forEach\(s => statuses\.push\(s\)\)/.test(SRC));
ok('right side: no extra-quota bubbles, and a part-group main Quota hides its right bubble', /function updateQuotaBubble\(\) \{[\s\S]{0,700}querySelectorAll\('\.gps-qx-bubble'\)\.forEach\(function \(x\) \{ x\.style\.display = 'none'; \}\)[\s\S]{0,300}bgQuotaMainLabel\(_g0\)/.test(SRC));
console.log((fails ? 'FAIL' : 'PASS') + '  qa_v2217_quota_chips_left ' + (checks - fails) + '/' + checks);
process.exit(fails ? 1 : 0);
