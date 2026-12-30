'use strict';
// qa/qa_v2446_rules_half_unit_rounds_up.js -- v2446 (Tyler 12/28): an exact half unit between two players ROUNDS UP -- the winner gets
// the extra unit (12.5 each way settles 13 / -13). Before, it settled 12 or 13 depending on which player the app lists first inside.
//   a. the rule itself, by hand and by fuzz: 13 / -13 whichever way round the players are; always adds to zero; nobody moves a whole unit;
//      differs from the rule before ONLY on an exact-half tie between a player who is up and one who is down
//   b. a real round (a 12.5-unit match): the settle, who-pays-who, the texted standings, the "round finished" notification, the watch,
//      the Game history row and the end-of-round summary all print the SAME figure
//   c. old rounds keep the units they were settled with (v2445 rule): settled by v2445 or earlier, or finished before v2446 went out
//      with no stamp -> the figure as it was; settled by v2446, live, reopened and finished again -> a half rounds up
//   d. an event's Unit totals: the same rule; an event with every group in and settled before v2446 keeps its figures
//   e. league season balances (rounded on the server too) are left as they were
//   node qa/qa_v2446_rules_half_unit_rounds_up.js golf-app.html
const path = require('path'), fs = require('fs');
const HTML = path.resolve(process.argv[2] || path.join(__dirname, '..', 'golf-app.html')); const DIR = path.join(__dirname, 'v2002_matrix');
const realErr = console.error, realWarn = console.warn, realLog = console.log;
function loadPrelude(file, cutMarker, names) {
  const src = fs.readFileSync(path.join(DIR, file), 'utf8'); const cut = src.indexOf(cutMarker); if (cut < 0) throw new Error(file + ': cut marker not found');
  const body = src.slice(src.indexOf('\n', src.indexOf("'use strict'")) + 1, cut);
  const fakeProcess = { argv: [process.argv[0], path.join(DIR, file), HTML], env: Object.assign({}, process.env, { TOURNEY_FUZZ: '0' }), exit: () => {}, stdout: { write: () => true }, on: () => {} };
  const quiet = { log: () => {}, error: () => {}, warn: () => {}, info: () => {} };
  const ret = '\nreturn { ' + names.map(n => n + ': (typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined)').join(', ') + ' };';
  const out = new Function('require', 'process', '__dirname', 'console', body + ret)(require, fakeProcess, DIR, quiet);
  console.error = realErr; console.warn = realWarn; console.log = realLog; return out;
}
const T = loadPrelude('tourney.js', '\n(async () => {', ['qa', 'HG', 'install', 'nk', 'PARS18', 'SIS18']); console.warn = console.error = () => {};
const { qa, install, nk, PARS18, SIS18 } = T; const F = n => qa.fn(n), has = n => { try { return typeof qa.fn(n) === 'function'; } catch (e) { return false; } };
const SETTLE = F('bgSettleNets'), WHOLE = F('bgNetsWhole'), PAYS = F('calculateSettlements'), CAGM = F('computeAllGameMoney'), COMB = F('t2ComputeCombinedPayouts');
const AT = (F('BG_RULE_AT') || {})[2446] || 0, HALFUP = has('bgHalfUp') ? F('bgHalfUp') : null;
let n = 0; const fails = []; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d === undefined ? '' : '   ' + JSON.stringify(d).slice(0, 400))); return c; };
const cl = x => JSON.parse(JSON.stringify(x)), J = JSON.stringify;
ok(AT > 1798456877000, '0 BG_RULE_AT has build 2446 (after v2443)', AT); ok(!!HALFUP, '0 the half-unit switch (bgHalfUp) is in the build');

// ---------------------------------------------------------------- a. the rule
const pl = ids => ids.map(id => ({ id }));
[['a', 'b'], ['b', 'a'], ['P0', 'P1'], ['P1', 'P0'], ['zed', 'amy'], ['10', '9']].forEach(([w, l]) => [0.5, 2.5, 12.5, 37.5].forEach(v => {
  const m = { [w]: v, [l]: -v }, r = SETTLE(m, pl([w, l]), true), r2 = SETTLE(m, pl([l, w]), true);
  ok(r[w] === Math.ceil(v) && r[l] === -Math.ceil(v), 'a ' + v + ' each way (winner "' + w + '", loser "' + l + '"): ' + Math.ceil(v) + ' / -' + Math.ceil(v), r);
  ok(J([r2[w], r2[l]]) === J([r[w], r[l]]), 'a the same whichever player is listed first', [r, r2]);
  const o = SETTLE(m, pl([w, l]), false), lo = String(w) < String(l);   // the rule before: the lower id gives the unit back
  ok(o[w] === (lo ? Math.floor(v) : Math.ceil(v)) && o[w] + o[l] === 0, 'a the rule before v2446 is still there for old rounds (' + w + ' v ' + l + ' @' + v + ')', o);
  ok(J(SETTLE(m, pl([w, l]))) === J(o), 'a a set nobody marked keeps the rule before', SETTLE(m, pl([w, l])));
}));
{ const r = SETTLE({ a: 12.5, b: 12.5, c: -12.5, d: -12.5 }, pl(['a', 'b', 'c', 'd']), true); ok(J(r) === J({ a: 13, b: 13, c: -13, d: -13 }), 'a two up a half, two down a half: 13 13 -13 -13', r);
  const s = SETTLE({ a: 20.5, b: -2.5, c: -18 }, pl(['a', 'b', 'c']), true); ok(J(s) === J({ a: 21, b: -3, c: -18 }), 'a 20.5 / -2.5 / -18: 21 / -3 / -18', s);
  const u = SETTLE({ a: 0.5, b: 0.5, c: -1 }, pl(['a', 'b', 'c']), true); ok(u.a + u.b + u.c === 0 && u.c === -1 && [u.a, u.b].sort().join() === '0,1', 'a two winners share one unit (nobody down a half): one gets it, adds to zero', u);
  const v = SETTLE({ a: 3.33, b: 3.33, c: 3.34, d: -10 }, pl(['a', 'b', 'c', 'd']), true); ok(J(v) === J(SETTLE({ a: 3.33, b: 3.33, c: 3.34, d: -10 }, pl(['a', 'b', 'c', 'd']), false)) && v.a + v.b + v.c + v.d === 0, 'a a three-way split with no half is untouched', v); }
{ let seed = 2446; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; let moved = 0, same = 0;
  for (let t = 0; t < 6000; t++) { const k = 2 + Math.floor(rnd() * 5), ids = [], m = {}; let sum = 0; const step = [0.5, 0.25, 0.01, 1, 0.5, 0.5][t % 6];
    for (let i = 0; i < k; i++) { ids.push((t % 2 ? 'p' : '') + String(Math.floor(rnd() * 900) + i * 1000)); }
    ids.slice(0, -1).forEach(id => { const v = Math.round((rnd() * 40 - 20) / step) * step; m[id] = Math.round(v * 100) / 100; sum += m[id]; }); m[ids[k - 1]] = Math.round(-sum * 100) / 100;
    const N = SETTLE(m, pl(ids), { bgHalfUp: true, bgOddBal: false } /* v2478: the half rule on its own */), O = SETTLE(m, pl(ids), false), lab = 'a fuzz ' + J(m);
    ok(ids.reduce((a, id) => a + N[id], 0) === 0, lab + ': adds to zero', N);
    ok(ids.every(id => Math.abs(N[id] - m[id]) < 1 + 1e-9), lab + ': nobody is moved a whole unit', N);
    const sh = ids.slice().reverse(); ok(J(ids.map(id => SETTLE(m, pl(sh), { bgHalfUp: true, bgOddBal: false })[id])) === J(ids.map(id => N[id])), lab + ': the same in any player order');
    const half = id => Math.abs(Math.abs(m[id]) % 1 - 0.5) < 1e-9, upH = ids.filter(id => half(id) && m[id] > 0), dnH = ids.filter(id => half(id) && m[id] < 0);
    // a half rounds up: never a winner's half rounded down while a loser's half was let off
    ok(!(upH.some(id => N[id] < m[id]) && dnH.some(id => N[id] > m[id])), lab + ': a winner\'s half was rounded down while a loser\'s half was let off', N);
    if (J(N) !== J(O)) { moved++; const d = ids.filter(id => N[id] !== O[id]); ok(d.length % 2 === 0 && d.every(half) && d.every(id => m[id] > 0 ? N[id] === O[id] + 1 : N[id] === O[id] - 1) && d.filter(id => m[id] > 0).length === d.length / 2, lab + ': differs from the rule before only by a unit between a winner\'s half and a loser\'s half (each pair)', [N, O]); } else same++; }
  ok(moved > 150 && same > 3000, 'a fuzz saw both kinds', [moved, same]); }

// ---------------------------------------------------------------- b / c. a real round: a 12.5-unit match
function mkRound(winner, code) {   // winner: 0 or 1 (player P0 / P1 wins every hole by one)
  const players = [['Gregory', 'Jackson'], ['Steve', 'Miller']].map((x, i) => ({ id: 'P' + i, name: x.join(' '), firstName: x[0], lastName: x[1], hcp: 0, rawHcp: 0, baseHcp: 0, teeLabel: 'Blue' }));
  const scores = {}; players.forEach((p, i) => { scores[p.id] = PARS18.map(par => par + (i === winner ? 0 : 1)); }); const I = players.map(p => p.id), N = players.map(p => p.name);
  const ins = { value: 12.5, net: false, pair: N.slice(), participants: I.slice(), participantNames: N.slice() };
  return { code, players, scores, pars: PARS18.slice(), sis: SIS18.slice(), holes: 18, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18, noHandicaps: true },
    course: 'QA Course', courseId: 'qa-course', games: { match: Object.assign({}, ins, { instances: [ins] }) }, createdAt: AT - 9e6, updatedAt: AT - 9e6 };
}
const num = s => +String(s).replace('−', '-').replace('+', '');
async function surfaces(g) {   // every place a round's whole-unit total is printed -> { where: [P0, P1] }
  const out = {}, ag = CAGM(g), ids = g.players.map(p => p.id);
  const s = SETTLE(ag.combined, g.players); out.settle = ids.map(id => s[id]); const w = WHOLE(ag.combined, g.players); out.whole = ids.map(id => w[id]);
  const pays = PAYS(ag.combined, g.players), net = {}; ids.forEach(id => { net[id] = 0; }); pays.forEach(x => { net[x.fromId] -= x.amount; net[x.toId] += x.amount; }); out.pays = ids.map(id => net[id]);
  try { const t = String(await F('bgPlainRoundShareText')(g)).split('\n'); out.texted = g.players.map(p => { const nm = F('displayFull')(p), ln = t.find(x => x.indexOf('  ' + nm + '  ') === 0); return ln ? num(ln.slice(nm.length + 4)) : null; }); } catch (e) { out.texted = 'threw ' + e.message; }
  try { const f = String(F('bgFinishSummaryLines')(g)).split('\n'); out.finishNote = g.players.map(p => { const ln = f.find(x => x.indexOf('. ' + F('displayFirst')(p, g.players) + ' ') > 0); const m = ln && ln.match(/ · ([+-]\d+)$/); return m ? +m[1] : null; }); } catch (e) { out.finishNote = 'threw ' + e.message; }
  try { const ws = F('bgWatchStandings')(g); out.watch = (ws && ws.units) ? ids.map(id => ws.units[id]) : 'none'; } catch (e) { out.watch = 'threw ' + e.message; }
  try { const st = {}; ids.forEach(id => { st[id] = Math.round((ag.combined[id] || 0) * 100) / 100; }); const g2 = cl(g); g2.settledMoney = Object.assign({}, g.settledMoney || { at: g2.finishedAt, source: 'group' }, { net: st });   /* the stored result keeps its own stamp */
    F('localStorage').setItem('game:' + g.code, J(g2)); out.history = g.players.map(p => F('bgHistoryRowWhole')({ money: st[p.id], gameCode: g.code }, p.name)); F('localStorage').removeItem('game:' + g.code); } catch (e) { out.history = 'threw ' + e.message; }
  try { const h = String(F('buildRoundSummary')(g)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').split('Final units')[0]; out.summary = g.players.map(p => { const nm = F('displayFull')(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m = h.match(new RegExp('\\d\\. ' + nm + ' Gross \\d+(?: · Net \\d+)? ([+\\-−]?\\d+(?:\\.\\d+)?)(?= \\d\\. | $|[^\\d.])')); return m ? num(m[1]) : null; }); } catch (e) { out.summary = 'threw ' + e.message; }
  return out;
}
const WHERE = ['settle', 'whole', 'pays', 'texted', 'finishNote', 'watch', 'history', 'summary'];
const stamp = (g, build, fin) => { g = cl(g); g.finishedAt = fin; g.updatedAt = fin; if (build) g.settledMoney = { at: fin, build: 'v2026.11.' + build, net: { P0: 0 } }; return g; };
(async () => {
  let seq = 0;
  for (const winner of [0, 1]) {
    const base = mkRound(winner, 'QH' + winner), W = winner, L = 1 - winner, up = [0, 0]; up[W] = 13; up[L] = -13;
    const was = [0, 0]; was[W] = winner === 0 ? 12 : 13; was[L] = -was[W];   // the rule before: the lower id (P0) gives the unit back
    { const r = CAGM(stamp(base, 2446, AT + 36e5)); ok(Math.abs(r.combined['P' + W] - 12.5) < 1e-9 && Math.abs(r.combined['P' + L] + 12.5) < 1e-9, 'b the round really is 12.5 each way (P' + W + ' wins)', r.combined); }
    const CASES = [
      ['settled by v2446, finished after it went out', stamp(base, 2446, AT + 36e5), up], ['settled by a later build (v2460)', stamp(base, 2460, AT + 864e5), up],
      ['no stored result, finished after v2446 went out', stamp(base, 0, AT + 6e4), up],
      ['reopened and finished again (old stamp is not this finish)', (() => { const g = stamp(base, 2445, AT - 864e5); g.finishedAt = AT + 36e5; return g; })(), up],
      ['settled by v2445', stamp(base, 2445, AT - 6e4), was], ['settled by the App Store build (v2341)', stamp(base, 2341, AT - 30 * 864e5), was],
      ['no stored result, finished a minute before v2446 went out', stamp(base, 0, AT - 6e4), was],
      ['result first stored by v2446 for a round finished long before', stamp(base, 2446, AT - 30 * 864e5), was],
    ];
    for (const [what, g0, want] of CASES) { const g = cl(g0); g.code = 'QH' + winner + 'x' + (++seq); const S = await surfaces(g);
      WHERE.forEach(k => ok(J(S[k]) === J(want), (want === up ? 'b ' : 'c ') + 'P' + W + ' wins 12.5, ' + what + ': ' + k + ' prints ' + want.join(' / '), S[k]));
      ok(HALFUP && HALFUP(g) === (want === up), 'c ' + what + ': the switch reads ' + (want === up ? 'a half rounds up' : 'left as played')); }
    { const g = cl(base); delete g.finishedAt; ok(HALFUP && HALFUP(g) === true, 'c a live round: a half rounds up'); const u = cl(stamp(base, 2341, AT - 30 * 864e5)); const S = F('_bgUnfinish')(u); ok(HALFUP && HALFUP(S) === false && !S.finishedAt, 'c the hole-by-hole copy of an old round (Units tab) keeps the old rule'); }
    // a Banker tile total for the round reads the round's rule too
    if (has('_bgBkWhole')) { const m = { P0: winner ? -2.5 : 2.5, P1: winner ? 2.5 : -2.5 }, a = F('_bgBkWhole')(stamp(base, 2446, AT + 36e5), m), b = F('_bgBkWhole')(stamp(base, 2445, AT - 6e4), m);
      ok(a['P' + W] === 3 && a['P' + L] === -3, 'b a per-game whole total (Banker tile) on a new round: 3 / -3', a); ok(b['P' + W] === (winner === 0 ? 2 : 3) && b.P0 + b.P1 === 0, 'c the same on an old round: as it was', b); }
  }
  // ---------------------------------------------------------------- d. an event
  const TID = 'qa-v2446-ev', mkEvent = () => ({ id: TID, name: 'QA v2446 event', num_days: 1, status: 'active', settings: { type: 'oneday', tz: 'America/Chicago', dayGames: {} } });
  const mkCart = (ci, names, code, fin, winner) => { const players = names.map((nm, i) => ({ id: 't2p' + i + '-' + code, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ').slice(1).join(' '), hcp: 0, rawHcp: 0, baseHcp: 0, teeLabel: 'Blue', playsGross: false }));
    const scores = {}; players.forEach((p, i) => { scores[p.id] = PARS18.map(par => par + (i === winner ? 0 : 1)); }); const I = players.map(p => p.id), ins = { value: 12.5, net: false, participants: [I[0], I[1]] };
    const g = { code, players, scores, pars: PARS18.slice(), sis: SIS18.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18, noHandicaps: true, noPar3Strokes: false }, course: 'QA Course', courseId: 'qa-course',
      games: { match: Object.assign({}, ins, { instances: [ins] }) }, cellAt: { scores: {} }, createdAt: AT - 9e6 + ci, updatedAt: AT - 9e6, t2: { tournamentId: TID, day: 1, groupId: 'grp-' + ci, group: ci + 1, dayGameKeys: [] } };
    if (fin) g.finishedAt = fin; return g; };
  const evRead = async rounds => { T.HG.S.rounds = rounds; install({ tid: TID, t: mkEvent(), rounds }); const pay = await COMB(mkEvent()); if (!pay || !pay.rows) return { err: 'no payout' };
    const d = {}; pay.rows.forEach(r => { d[r.id] = Number(r.net) || 0; }); const w = WHOLE(d, pay.rows), tot = {}; F('bgEventTotalRows')(pay).forEach(r => { tot[r.id] = r.whole; });
    const net = {}; pay.rows.forEach(r => { net[r.id] = 0; }); PAYS(d, pay.players).forEach(x => { net[x.fromId] -= x.amount; net[x.toId] += x.amount; });
    const copy = HALFUP && has('bgSettleLike') ? F('bgSettleLike')(pay.rows, pay.rows.map(r => ({ id: r.id, net: r.net }))) : null;
    return { raw: d, whole: w, totalRows: tot, pays: net, switchRows: HALFUP ? HALFUP(null, null, pay.rows) : null, switchPlayers: HALFUP ? HALFUP(null, null, pay.players) : null, switchCopy: copy ? HALFUP(null, null, copy) : null }; };
  for (const [nmW, nmL] of [['Alan Able', 'Zack Zulu'], ['Zack Zulu', 'Alan Able']]) {   // the winner's name key sorts first / last
    const kW = nk(nmW), kL = nk(nmL), lo = kW < kL;
    const E = [['every group in, settled after v2446 went out', [mkCart(0, [nmW, nmL], 'QEV1', AT + 36e5, 0)], true], ['every group in, finished before v2446 went out', [mkCart(0, [nmW, nmL], 'QEV2', AT - 864e5, 0)], false],
      ['one group in before v2446, one still playing', [mkCart(0, [nmW, nmL], 'QEV3', AT - 864e5, 0), mkCart(1, ['Carl Cee', 'Dave Dee'], 'QEV4', 0, 0)], true]];
    for (const [what, rounds, isNew] of E) { const R = await evRead(rounds), lab = 'd event (' + nmW + ' beats ' + nmL + ' by 12.5), ' + what;
      if (!ok(!R.err && Math.abs((R.raw[kW] || 0) - 12.5) < 1e-9 && Math.abs((R.raw[kL] || 0) + 12.5) < 1e-9, lab + ': the event really is 12.5 each way', R)) continue;
      const want = isNew ? 13 : (lo ? 12 : 13);
      ['whole', 'totalRows', 'pays'].forEach(k => ok(R[k][kW] === want && R[k][kL] === -want, lab + ': ' + k + ' prints ' + want + ' / -' + want, R[k]));
      ok(R.switchRows === isNew && R.switchPlayers === isNew && R.switchCopy === isNew, lab + ': rows, players and a copy of the rows all read the ' + (isNew ? 'new' : 'old') + ' rule', [R.switchRows, R.switchPlayers, R.switchCopy]); }
  }
  // ---------------------------------------------------------------- e. league balances: as they were (the server rounds them the same way)
  { const m = { 'aaa-1': 12.5, 'bbb-2': -12.5 }, w = WHOLE(m, [{ id: 'aaa-1' }, { id: 'bbb-2' }]); ok(w['aaa-1'] === 12 && w['bbb-2'] === -12, 'e league season balances keep the fixed-order rule (same as the server)', w); }
  console.log((fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed' : 'All ' + n + ' checks passed') + '  (qa_v2446_rules_half_unit_rounds_up on ' + path.basename(HTML) + ')'); fails.slice(0, 40).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { realLog('crashed', e && e.stack || e); process.exit(2); });
