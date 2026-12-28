// qa_v2443_testgaps_nine_hole_event_handicap -- two things past audits listed as "not tested":
//  1. the strokes on a 9-HOLE tournament day. An event stamps the 18-hole roster handicap on the card (hcpRules.hcp18), so a 14 must
//     get 7 strokes over the nine (not 14), a 15 gets 8, a +3 gives back 2 -- on the hardest holes first, and the same in every net game.
//  2. the number in brackets beside the name on the table scorecards. A plus handicap reads "+3", never "-3" (house rule since v2179;
//     this one spot was missed until v2443).
// v2446 (Tyler 12/28): on a 9-hole event day the bracket shows the strokes he gets over the nine ("(7)" for a 14), so the three bracket checks below read the 9-hole number.
//   node qa/qa_v2443_testgaps_nine_hole_event_handicap.js golf-app.html
'use strict';
const path = require('path'); const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const _w = console.warn, _e = console.error; console.warn = () => {}; console.error = () => {};
const { qa } = require('./app.js').loadApp(FILE); console.warn = _w; console.error = _e;
const F = n => { const f = qa.fn(n); if (typeof f !== 'function') throw new Error('missing ' + n); return f; };
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
const strokesOnHole = F('strokesOnHole'), effectiveHcp = F('effectiveHcp'), bgHcpTag = F('bgHcpTag'), computeAllGameMoney = F('computeAllGameMoney');
const PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4], SIS = [5, 6, 2, 8, 7, 1, 4, 9, 3];
const round = (hcps, rules) => ({ code: 'NINEQA', holes: 9, pars: PARS.slice(), sis: SIS.slice(), hcpRules: Object.assign({ pct: 100, basis: 'full', hcp18: true, holes: 9 }, rules || {}), t2: { tournamentId: 't' }, games: {}, finishedAt: Date.now(),
  players: hcps.map((h, i) => ({ id: 'p' + i, name: 'Player ' + String.fromCharCode(65 + i), hcp: h, baseHcp: h, rawHcp: h })), scores: Object.fromEntries(hcps.map((h, i) => ['p' + i, PARS.map(p => p + 1)])) });
// ---- 1. strokes over the nine ----
for (let h = -12; h <= 54; h++) { const g = round([h]), p = g.players[0], eff = effectiveHcp(p, g.hcpRules); const per = SIS.map((si, i) => strokesOnHole(eff, si, PARS[i], g.hcpRules, 9)), sum = per.reduce((a, b) => a + b, 0);
  const want = (h < 0 ? -1 : 1) * Math.round(Math.abs(h) / 2);   // half the 18-hole handicap, a half going up (a 15 gets 8, a +3 gives 2)
  ok(sum === want, 'an 18-hole ' + h + ' gets ' + want + ' strokes on a 9-hole event day', [sum, per]);
  // hardest holes first (a plus gives back on the easiest first), never two holes apart by more than one stroke
  const bySi = SIS.map((si, i) => [si, per[i]]).sort((a, b) => a[0] - b[0]).map(x => x[1]); ok(bySi.every((v, i) => i === 0 || v <= bySi[i - 1]) && Math.max(...per) - Math.min(...per) <= 1, h + ': strokes fall on the hardest holes first', bySi); }
// "max 1 stroke per hole" and "no strokes on par 3s" on the nine
{ const g = round([30], { maxOneStroke: true }), per = SIS.map((si, i) => strokesOnHole(30, si, PARS[i], g.hcpRules, 9)); ok(per.every(v => v === 1), 'a 30 with "max 1 stroke per hole" gets exactly one a hole on the nine', per); }
{ const g = round([14], { noPar3Strokes: true }), per = SIS.map((si, i) => strokesOnHole(14, si, PARS[i], g.hcpRules, 9)); ok(per[3] === 0 && per[7] === 0, 'no strokes on the par 3s', per); }
// the same strokes reach the games: a 14 and a 0 who both make bogey on every hole -- the 14 wins the 7 stroke holes of a net skins game
{ const g = round([14, 0]); g.games = { skins: { mode: 'perskin', value: 1, buyin: 0, tieRule: 'none', require: 'none', hcpPct: 100, participants: ['p0', 'p1'], participantNames: g.players.map(p => p.name), net: true } };
  let m = null; try { m = computeAllGameMoney(g).combined; } catch (e) { m = { err: String(e) }; } ok(m && m.p0 === 7 && m.p1 === -7, 'net skins on a 9-hole event day: the 14 wins exactly the 7 holes he gets a stroke on', m); }
// an 18-hole event day is untouched by all this
{ const g = round([14]); g.holes = 18; g.pars = PARS.concat(PARS); g.sis = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2]; g.hcpRules.holes = 18; const sum = g.sis.reduce((a, si, i) => a + strokesOnHole(14, si, g.pars[i], g.hcpRules, 18), 0); ok(sum === 14, 'an 18-hole event day still gives the 14 his 14', sum); }
// ---- 2. the bracket beside the name ----
const tag = (h, rules, extra) => { const g = round([h], rules); Object.assign(g.players[0], extra || {}); return String(bgHcpTag(g, g.players[0])).replace(/<[^>]+>/g, ''); };
ok(tag(-3) === '(+2)', 'a plus 3 gives back 2 over the nine and reads (+2) on the scorecard, never (-2)', tag(-3));   // v2446: was (+3), the 18-hole number
ok(tag(-1) === '(+1)' && tag(-10) === '(+5)', 'plus 1 and plus 10 too (the nine: +1 and +5)', [tag(-1), tag(-10)]);   // v2446: was (+10)
ok(tag(0) === '(0)' && tag(12) === '(6)', 'scratch reads (0); a 12 reads the 6 he gets over the nine', [tag(0), tag(12)]);   // v2446: was (12)
ok(!/-/.test(tag(-5, { pct: 80 })) && /\+/.test(tag(-5, { pct: 80 })), 'a plus handicap on an 80% round still reads with a +', tag(-5, { pct: 80 }));
ok(tag(-3, { noHandicaps: true }) === '' && tag(-3, {}, { playsGross: true }) === '', 'no bracket on a gross round or for a player who plays gross', [tag(-3, { noHandicaps: true }), tag(-3, {}, { playsGross: true })]);
console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (9-hole event handicap on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (9-hole event handicap on ' + path.basename(FILE) + ')');
fails.slice(0, 30).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
