'use strict';
// qa_v2445_old_rounds_keep_units.js -- v2445 (Tyler 12/28: "old rounds keep the units they were settled with").
// A finished round keeps the game rules of the build that settled it. Every rule that changed between the App Store build (v2341) and
// v2443 is held here against what the REAL build of its day answered for the same round (qa/fixtures/v2445_old_rounds_golden.json.gz:
// 125 rounds picked because the rule changes their units; want[B] = build B's own answer for the round stamped "settled by B").
//   a. a round settled by the App Store build gives the App Store build's units, game by game           (want[2341])
//   b. a round settled by v2443 / v2445 gives today's rules                                           (want[2443])
//   c. a live round (no finish) gives today's rules                                                   (want.live)
//   d. a round settled by a build between two changes gives THAT build's units                         (want[N - 1], want[N])
//   e. how "old" is decided: the stamp on the stored result; with no stamp the finish time against the time the build went out;
//      a stamp written by v2445+ long after the round keeps it old; reopen + finish again = today's rules; a test finish time (3) = today's rules
//   f. the lines add up: per-game rows = the round total, whole units add to zero, the scorecard's hole-by-hole Units = the round total
//      and are worked out with the same rule on every hole (no hole uses today's rule on an old round)
//   g. with the older build's file as 2nd argument (default /home/claude/appstore/golf-app.html, skipped when it is not there): fresh
//      random rounds of every game, with leavers / late adds / pick-ups, give the same units on both builds
//   node qa/qa_v2445_old_rounds_keep_units.js golf-app.html [older golf-app.html] [fresh rounds, default 60]
const path = require('path'), fs = require('fs'), zlib = require('zlib');
const FILE = path.resolve(process.argv[2] || 'golf-app.html'), OLD = path.resolve(process.argv[3] || '/home/claude/appstore/golf-app.html'), FRESH = Number(process.argv[4]) || 60;
const { loadApp } = require('./app.js'); const log = console.log.bind(console); console.warn = console.error = () => {};
const APP = loadApp(FILE).qa, F = n => APP.fn(n), ALL = F('computeAllGameMoney'), cl = x => JSON.parse(JSON.stringify(x));
const GOLD = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures', 'v2445_old_rounds_golden.json.gz'))).toString('utf8'));
const T = {}, EX = {}; let PASS = 0, FAIL = 0;
const ok = (cat, c, d) => { const t = T[cat] || (T[cat] = [0, 0]); t[0]++; if (c) PASS++; else { FAIL++; t[1]++; (EX[cat] = EX[cat] || []).length < 3 && EX[cat].push(typeof d === 'function' ? d() : d); } return c; };
// ---- one reading of a round's units: the total, each game's row, and the team totals an event reads (the same text the golden file holds) ----
const r2 = v => Math.round((Number(v) || 0) * 1000) / 1000;
const CALC = { scramble: 'calcScramble', shamble: 'calcShamble', teamQuota: 'calcTeamQuota', comboScore: 'calcComboScore', teamLowball: 'calcTeamLowball', potofgold: 'calcPotOfGold', highLow: 'calcHighLow', umbrella: 'calcUmbrella', ryderCup: 'calcRyderCup', teamMatch: 'calcTeamMatch', sixes: 'calcSixes' };
const FLD = ['aTotal', 'bTotal', 'teamTotal', 'netTotal', 'parTotal', 'played', 'complete', 'carry', 'aPts', 'bPts', 'aHolesWon', 'bHolesWon', 'holesComplete', 'strokes'];
function extra(app, g) { return Object.keys(g.games || {}).filter(k => CALC[k]).map(k => { try { let r = app.fn(CALC[k])(cl(g)); if (r && r.result && typeof r.result === 'object') r = Object.assign({}, r, r.result);
  return [k, r ? FLD.map(f => r[f] === undefined ? (f === 'netTotal' && typeof r.teamTotal === 'number' ? r2(r.teamTotal) : null) : (typeof r[f] === 'number' ? r2(r[f]) : r[f])).concat([r.quotas || null]) : null]; } catch (x) { return [k, 'THREW']; } }); }
function read(app, g0) { const g = cl(g0); try { const r = app.fn('computeAllGameMoney')(g), ids = (g.players || []).map(p => p.id);
  return JSON.stringify([ids.map(id => r2(r.combined[id])), r.byGame.filter(b => b.key !== 'unitcap').map(b => [b.key, b.dropped ? 'D' : ids.map(id => r2(b.money && b.money[id]))]), extra(app, g)]); } catch (x) { return 'THREW ' + x.message; } }
const AFTER = 1800000000000, BEFORE = 1790000000000;   // a finish after every change went out / before any of them
const stamped = (g0, build, fin) => { const g = cl(g0); if (!g.finishedAt) return g; g.finishedAt = fin || AFTER; g.settledMoney = { at: g.finishedAt, build: 'v2026.11.' + build, net: { p0: 0 } }; return g; };
const bare = (g0, fin) => { const g = cl(g0); if (g.finishedAt) g.finishedAt = fin; delete g.settledMoney; return g; };
const AT = F('BG_RULE_AT') || {}, RULE = F('bgRuleOld');
ok('0 the switch is in the build', typeof RULE === 'function' && Object.keys(AT).length >= 15, 'bgRuleOld / BG_RULE_AT missing');
const say = (c, g, got, want) => () => c.id + ' (' + c.key + ' / ' + c.shape + ', changed in ' + c.at.map(a => 'v' + a[0]).join(' + ') + ')\n      app  ' + String(got).slice(0, 420) + '\n      want ' + String(want).slice(0, 420);
let matters = 0;
GOLD.cases.forEach(c => {
  const g = c.g, W = c.want, fin = !!g.finishedAt;
  // a. settled by the App Store build
  ok('a settled by the App Store build (v2341): its units, game by game [' + c.key + ']', read(APP, stamped(g, 2341)) === W[2341], say(c, g, read(APP, stamped(g, 2341)), W[2341]));
  { const h = stamped(g, 2341); h.settledMoney = { at: 5, final: true, build: 'v2026.11.2341', net: { p0: 0 } }; ok('a published for an event by v2341 (final map): the same', read(APP, h) === W[2341], say(c, g, read(APP, h), W[2341])); }
  // b. settled by v2443, by this build, by a later one
  [2443, 2444, 2445, 2460].forEach(b => ok('b settled by v' + b + ': today\'s rules', read(APP, stamped(g, b)) === W[2443], say(c, g, read(APP, stamped(g, b)), W[2443])));
  // c. live
  { const h = cl(g); delete h.finishedAt; delete h.settledMoney; ok('c live round: today\'s rules', read(APP, h) === W.live, say(c, g, read(APP, h), W.live)); }
  // d. every build either side of the change
  c.at.forEach(a => { const N = a[0], P = a[1];
    ok('d settled by v' + P + ' (the build before the v' + N + ' change): its units', read(APP, stamped(g, P)) === W[P], say(c, g, read(APP, stamped(g, P)), W[P]));
    ok('d settled by v' + N + ' (the build that changed it): its units', read(APP, stamped(g, N)) === W[N], say(c, g, read(APP, stamped(g, N)), W[N]));
    if (W[P] !== W[N]) matters++;
    // e. no stamp: the finish time against the time build N went out (v2352 keeps its own 10 AM cut-off, BG_LEAVE_RULE_FROM)
    if (fin && N > 2352 && AT[N]) { ok('e no stored result, finished a minute before v' + N + ' went out: the rule before', read(APP, bare(g, AT[N] - 60000)) === W[P], say(c, g, read(APP, bare(g, AT[N] - 60000)), W[P]));
      ok('e no stored result, finished as v' + N + ' went out: its rule', read(APP, bare(g, AT[N])) === W[N], say(c, g, read(APP, bare(g, AT[N])), W[N])); } });
  if (!fin) return;
  ok('e no stored result, finished long before: the App Store units', read(APP, bare(g, BEFORE)) === W[2341], say(c, g, read(APP, bare(g, BEFORE)), W[2341]));
  ok('e no stored result, finished after every change: today\'s rules', read(APP, bare(g, AFTER)) === W[2443], say(c, g, read(APP, bare(g, AFTER)), W[2443]));
  ok('e result first stored by v2445 for a round finished long before: still the App Store units', read(APP, stamped(g, 2445, BEFORE)) === W[2341], say(c, g, read(APP, stamped(g, 2445, BEFORE)), W[2341]));
  { const h = stamped(g, 2341, BEFORE); h.finishedAt = AFTER; ok('e reopened and finished again (old stamp no longer the finish): today\'s rules', read(APP, h) === W[2443], say(c, g, read(APP, h), W[2443])); }
  // (the 12/23 leaver switch, bgLeaveRuleOld, reads a finish time of 3 as "before 12/23" and always has: its games -- the pools, and the CTP pool that asks it who left -- are left out here)
  if (c.at.every(a => a[0] > 2352) && !/^(combo|ctp)$/.test(c.key)) ok('e a test round (finish time 3, no stamp): today\'s rules', read(APP, bare(g, 3)) === W[2443], say(c, g, read(APP, bare(g, 3)), W[2443]));
  // f. the lines add up, on the old rules and on today's
  [2341, 2443].forEach(b => { const h = stamped(g, b), r = ALL(cl(h)), ids = h.players.map(p => p.id), sum = {}; ids.forEach(id => sum[id] = 0); r.byGame.forEach(x => { if (!x.dropped) ids.forEach(id => sum[id] += (x.money && x.money[id]) || 0); });
    ok('f game rows add up to the round total (v' + b + ')', ids.every(id => Math.abs(sum[id] - (r.combined[id] || 0)) < 0.006), () => c.id + JSON.stringify([sum, r.combined]));
    if (!(h.t2 && h.t2.tournamentId) && !h.unitCap) { const w = F('bgNetsWhole')(r.combined, h.players); ok('f whole units add to zero (v' + b + ')', Math.abs(ids.reduce((s, id) => s + (r.combined[id] || 0), 0)) > 0.02 || ids.reduce((s, id) => s + (w[id] || 0), 0) === 0, () => c.id + JSON.stringify([r.combined, w])); } });
});
ok('0 the golden rounds are the ones where a rule matters', matters >= 100, matters);
// ---- h. v2446 (a half unit rounds up): the WHOLE units of the golden rounds. Settled before v2446 -> rounded as before; settled by v2446+ -> a half rounds up ----
if (AT[2446]) { const SN = F('bgSettleNets'), NW = F('bgNetsWhole'); let halves = 0;
  GOLD.cases.filter(c => c.g.finishedAt && !(c.g.t2 && c.g.t2.tournamentId)).forEach(c => { [[2341, false], [2445, false], [2446, true], [2460, true]].forEach(([b, up]) => { const h = stamped(c.g, b), r = ALL(h), sum = h.players.reduce((a, p) => a + (r.combined[p.id] || 0), 0); if (Math.abs(sum) > 0.02) return;
      const got = JSON.stringify(NW(r.combined, h.players)), want = JSON.stringify(SN(cl(r.combined), cl(h.players), up ? { bgHalfUp: true, bgOddBal: false } /* v2478: the half rule on its own */ : false)); if (JSON.stringify(SN(cl(r.combined), cl(h.players), true)) !== JSON.stringify(SN(cl(r.combined), cl(h.players), false))) halves++;
      ok('h whole units of a round settled by v' + b + ': ' + (up ? 'a half rounds up' : 'rounded as before v2446'), got === want, () => c.id + ' ' + got + ' want ' + want); }); });
  log('h. golden round x build readings where the half-unit rule changes a whole figure: ' + halves); }
// ---- f. the scorecard's hole-by-hole Units on an old round: one rule on every hole ----
if (typeof RULE === 'function') { const MODEL = F('bgUnitsCardModel'); let n = 0, moved = 0, differ = 0;
  const cells = (g, tag) => { const h = cl(g); h.updatedAt = (h.updatedAt || 0) + (++n); h.code = (h.code || 'Q') + tag + n; const m = MODEL(h); if (!m || !m.rows) return null; const o = {}; Object.keys(m.rows).forEach(id => { const r = m.rows[id]; o[id] = [r.cells.join(','), r2(r.totN), r2(r.endN)]; }); return o; };
  GOLD.cases.filter(c => c.g.finishedAt && /^(marks|highLow|wolf|banker|hammer|p3greenie|hotPotato|combo)$/.test(c.key)).forEach(c => {
    const h = stamped(c.g, 2341), a = cells(h, 'a'); if (!a) return; const r = ALL(cl(h)), ids = h.players.map(p => p.id);
    ok('f Units tab: hole by hole + end of round = the round total (old round)', ids.every(id => !a[id] || Math.abs(a[id][1] + a[id][2] - (r.combined[id] || 0)) < 0.02), () => c.id + JSON.stringify([a, r.combined]));
    APP.fn('(bgRuleOld = function () { return true; })'); const b = cells(h, 'b'); APP.fn('(bgRuleOld = function () { return false; })'); const z = cells(h, 'z'); APP.fn('(bgRuleOld = ' + RULE.toString() + ')');
    ok('f Units tab: every hole worked out with the round\'s own rule', JSON.stringify(a) === JSON.stringify(b), () => c.id + '\n      as is      ' + JSON.stringify(a).slice(0, 500) + '\n      old forced ' + JSON.stringify(b).slice(0, 500));
    moved++; if (JSON.stringify(a) !== JSON.stringify(z)) differ++; });
  ok('f Units tab: enough old rounds where today\'s rule would have printed other numbers', moved >= 30 && differ >= 15, [moved, differ]);
  ok('0 the switch is back in place', F('bgRuleOld').toString() === RULE.toString()); }
// ---- g. fresh rounds against the older build itself ----
if (fs.existsSync(OLD)) {
  const o = loadApp(OLD).qa; process.argv[2] = FILE; process.argv[3] = '1'; const G = require('./qa_v2335_games_math.js'); let n = 0, bad = 0;
  for (let i = 0; i < FRESH; i++) { const k = [4, 3, 4, 5, 2, 4][i % 6], leave = Math.min([0, 1, 1, 2, 0, 1][i % 6], k - 1), g = G.base(k, { leave, state: i % 3 === 2 ? 'early' : 'done' }), seq = g._o.seq;
    if (i % 4 === 3 && g._o.k > 5) { const cand = g.players.map(p => p.id).filter(id => !(g.leftRound && g.leftRound.byId[id])); if (cand.length > 1) { const id = cand[i % cand.length], J = 1 + (i % 3); g.joinedRound = { at: 5, byId: { [id]: seq[J] } }; seq.forEach((h, j) => { if (j < J) { g.scores[id][h - 1] = null; g.puttsData[id][h - 1] = null; } }); } }
    G.KEYS.filter(x => g._cfg[x]).forEach(key => { G.put(g, [key]); [['settled by the older build', stamped(g, 2341)], ['no stored result, finished before', bare(g, BEFORE)]].forEach(w => { n++; const a = read(APP, w[1]), b = read(o, w[1]);
      if (!ok('g fresh rounds: same units as the older build [' + key + ']', a === b, () => w[0] + ' ' + key + ' ' + JSON.stringify({ k, left: g.leftRound, join: g.joinedRound }) + '\n      app   ' + a.slice(0, 400) + '\n      older ' + b.slice(0, 400))) bad++; }); }); }
  log('g. fresh rounds against ' + path.basename(path.dirname(OLD)) + '/' + path.basename(OLD) + ': ' + n + ' compared, ' + bad + ' different');
} else log('g. skipped: the older build is not at ' + OLD + ' (the golden answers above come from the real builds)');
Object.keys(T).sort().forEach(k => log((T[k][1] ? 'FAIL ' : 'ok   ') + k + '  ' + (T[k][0] - T[k][1]) + '/' + T[k][0]));
Object.keys(EX).forEach(k => { log('\n' + k); EX[k].forEach(x => log('   ' + (typeof x === 'string' ? x : JSON.stringify(x)))); });
log((FAIL ? 'FAIL ' + FAIL + ' of ' : 'PASS ') + (PASS + FAIL) + ' checks, ' + GOLD.cases.length + ' golden rounds'); process.exit(FAIL ? 1 : 0);
