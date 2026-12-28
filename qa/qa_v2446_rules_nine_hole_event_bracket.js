// qa/qa_v2446_rules_nine_hole_event_bracket.js -- v2446 (Tyler 12/28): on a 9-hole tourney day the bracket beside a player's name
// shows the strokes he gets over the nine -- "(7)" for a 14 -- not his 18-hole number. For every handicap from +12 to 54 the bracket
// equals the strokes the engine really hands out on that nine. An 18-hole tourney day, an ordinary 9-hole round and an ordinary
// 18-hole round print what they always did; a gross player / a no-handicap day still has no bracket; the real scorecard table carries it.
//   node qa/qa_v2446_rules_nine_hole_event_bracket.js golf-app.html
'use strict';
const path = require('path'); const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const _w = console.warn, _e = console.error; console.warn = () => {}; console.error = () => {};
const { qa } = require('./app.js').loadApp(FILE); console.warn = _w; console.error = _e;
const F = n => { const f = qa.fn(n); if (typeof f !== 'function') throw new Error('missing ' + n); return f; };
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
const strokesOnHole = F('strokesOnHole'), effectiveHcp = F('effectiveHcp'), bgHcpTag = F('bgHcpTag');
const P9 = [4, 4, 5, 3, 4, 4, 4, 3, 4], S9 = [5, 6, 2, 8, 7, 1, 4, 9, 3], S18 = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
const round = (hcps, holes, event, rules) => ({ code: 'NINE46', holes, pars: holes === 9 ? P9.slice() : P9.concat(P9), sis: holes === 9 ? S9.slice() : S18.slice(), hcpRules: Object.assign({ pct: 100, basis: 'full', holes }, event ? { hcp18: true } : {}, rules || {}), games: {}, finishedAt: 3,
  players: hcps.map((h, i) => ({ id: 'p' + i, name: 'Player ' + String.fromCharCode(65 + i), firstName: 'Player', lastName: String.fromCharCode(65 + i), hcp: h, baseHcp: h, rawHcp: h })), scores: Object.fromEntries(hcps.map((h, i) => ['p' + i, (holes === 9 ? P9 : P9.concat(P9)).map(p => p + 1)])) });
const mk = (hcps, holes, event, rules) => { const g = round(hcps, holes, event, rules); if (event) g.t2 = { tournamentId: 't', day: 1 }; return g; };
const tag = (g, i) => String(bgHcpTag(g, g.players[i || 0])).replace(/<[^>]+>/g, '');
const show = v => '(' + (v < 0 ? '+' + Math.abs(v) : v) + ')';
// ---- the bracket = the strokes he gets, every handicap, 9-hole tourney day ----
for (let h = -12; h <= 54; h++) { const g = mk([h], 9, true), p = g.players[0], eff = effectiveHcp(p, g.hcpRules), given = g.sis.reduce((a, si, i) => a + strokesOnHole(eff, si, g.pars[i], g.hcpRules, 9), 0);
  ok(tag(g) === show(given), 'a ' + (h < 0 ? '+' + (-h) : h) + ' on a 9-hole tourney day: the bracket shows the ' + given + ' strokes he gets', [tag(g), given]);
  if (Math.abs(h) > 1) ok(tag(g) !== show(h), (h < 0 ? '+' + (-h) : h) + ': it no longer shows the 18-hole number', tag(g)); }
ok(tag(mk([14], 9, true)) === '(7)' && tag(mk([15], 9, true)) === '(8)' && tag(mk([-3], 9, true)) === '(+2)' && tag(mk([0], 9, true)) === '(0)' && tag(mk([1], 9, true)) === '(1)', 'a 14 reads (7), a 15 (8), a +3 (+2), scratch (0), a 1 (1)', [14, 15, -3, 0, 1].map(h => tag(mk([h], 9, true))));
ok(tag(mk([14], 9, true, { holes: 18 })) === '(7)', 'the card\'s own hole count decides (a stale "18" on the rules does not)', tag(mk([14], 9, true, { holes: 18 })));
{ const g = mk([14], 9, true); delete g.holes; ok(tag(g) === '(7)', 'a nine known only from its nine pars', tag(g)); }
// ---- untouched ----
for (const h of [-5, -1, 0, 7, 14, 15, 23, 36]) {
  ok(tag(mk([h], 18, true)) === show(h), 'an 18-hole tourney day still shows ' + show(h), tag(mk([h], 18, true)));
  ok(tag(mk([h], 9, false)) === show(h), 'an ordinary 9-hole round (its number is already the 9-hole one) still shows ' + show(h), tag(mk([h], 9, false)));
  ok(tag(mk([h], 18, false)) === show(h), 'an ordinary 18-hole round still shows ' + show(h), tag(mk([h], 18, false))); }
ok(tag(mk([14], 9, true, { noHandicaps: true })) === '', 'no bracket on a no-handicap day');
{ const g = mk([14], 9, true); g.players[0].playsGross = true; ok(tag(g) === '', 'no bracket for a player who plays gross'); }
ok(bgHcpTag(null, null) === '' && bgHcpTag({}, null) === '', 'nothing to show, nothing thrown');
// ---- the real table scorecard carries it ----
try { const g = mk([14, 15, -3], 9, true), html = String(F('buildRoundScorecardHtml')(g) || ''), txt = html.replace(/<[^>]+>/g, ' ');
  ok(/\(7\)/.test(txt) && /\(8\)/.test(txt) && /\(\+2\)/.test(txt) && !/\(14\)|\(15\)|\(\+3\)/.test(txt), 'the round scorecard prints (7) (8) (+2) beside the names', (html.match(/sc-hcp">[^<]*</g) || []).join(' ')); } catch (e) { ok(false, 'the round scorecard threw', String(e.message)); }
console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_rules_nine_hole_event_bracket on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_rules_nine_hole_event_bracket on ' + path.basename(FILE) + ')');
fails.slice(0, 30).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
