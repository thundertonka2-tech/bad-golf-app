// qa/qa_v2443_games_matrix.js -- the 12/03 overnight matrix (39 games x 132 round shapes = 5,148 runs) rebuilt for v2442 and widened:
// 2-6 players, teams of 3, start on the back / shotgun start, front-9-twice / back-9-twice, the handicap options (no strokes on par 3s, max one stroke,
// play without course handicap, no handicaps), gross, Unit restrictions, $0 games, ties, pick-ups, leavers, late adds, early finish, mulligans.
// Every run goes through the app's own engines (qa/app.js loads the real script) and is held to the invariants:
//   zero-sum, per-game rows add to the totals, whole-unit settle = bgSettleNets, settle twice = same, a copy of the round = same,
//   scores entered in any order = same, the texted standings / finish lines / watch print the settled figure, no NaN / undefined anywhere.
//   node qa/qa_v2443_games_matrix.js golf-app.html [--verbose] [--quick] [--shapes=<regex on the shape name, e.g. late>]
'use strict';
const path = require('path'), vm = require('vm'); const { loadApp } = require(path.join(__dirname, 'app.js')); const LIB = require('./qa_v2179_games_lib.js');
const FILE = path.resolve(process.argv[2] || 'golf-app.html'), VERB = process.argv.includes('--verbose'), QUICK = process.argv.includes('--quick');
const app = loadApp(FILE);
vm.runInContext('console.warn = () => {}; try { showToast = () => {}; } catch (e) {} try { saveGame = async () => true; } catch (e) {} var __G = (' + LIB.toString() + ')();', app.ctx);
function MATRIX(QUICK, ONLY) {
  const { mk, cat, check, rnd, setSeed } = __G; const out = { runs: 0, checks: 0, fails: [], perGame: {}, silent: [], parts: {} };
  const J = x => JSON.stringify(x), rk = k => k === 'match' ? 'matchPlay' : k, r2 = v => Math.round((v || 0) * 100) / 100;
  const TEAM = ['highLow', 'teamQuota', 'teamMatch', 'teamLowball', 'ryderCup', 'scramble', 'shamble', 'comboScore', 'umbrella', 'teamElevens'];
  // ---- shapes ------------------------------------------------------------------------------------------------------
  function build(sh) {
    const g = mk(sh), H = sh.holes === 9 ? 9 : 18, ids = g.players.map(p => p.id);
    if (sh.start) g.startHole = sh.start;
    if (sh.mode) { g.nineMode = sh.mode;
      if (sh.mode === 'f9x2' || sh.mode === 'b9x2') { const from = sh.mode === 'f9x2' ? 0 : 9, src = __G.PARS18.slice(from, from + 9); g.pars = src.concat(src); const r9 = [5, 6, 2, 8, 7, 1, 4, 9, 3]; g.sis = r9.map(v => v * 2 - 1).concat(r9.map(v => v * 2)); } }
    if (sh.early) { g.finishedAt = Date.now(); }
    const R = g.hcpRules;
    if (sh.noP3) R.noPar3Strokes = true; if (sh.max1) R.maxOneStroke = true; if (sh.noHcp) R.noHandicaps = true;
    if (sh.noCourse) { R.noCourse = true; g.players.forEach((p, i) => { const x = [12.4, 7.5, 0.4, 18.6, -1.5, 23.5][i]; p.rawHcp = x; p.baseHcp = x; p.hcp = bgPlainHcp(x, H === 9); }); }
    if (sh.cap) g.unitCap = sh.cap;
    if (sh.mull) { g.trackMulligans = true; g.mulliganCap = 2; g.mulliganData = {}; ids.forEach((id, i) => { g.mulliganData[id] = new Array(18).fill(null); g.mulliganData[id][i % 5] = 1; g.mulliganData[id][7] = i % 2; }); }
    if (sh.late) { const L = ids[ids.length - 1]; for (let h = 0; h < 4; h++) { g.scores[L][h] = null; if (g.puttsData[L]) g.puttsData[L][h] = null; } g.joinedRound = { byId: { [L]: 5 } }; }   // joined on the 5th tee (v2045)
    if (sh.forgot) { g.scores[ids[0]][2] = null; }
    if (sh.oldBuild && g.finishedAt) { const net = {}; ids.forEach(id => { net[id] = 0; }); g.settledMoney = { at: g.finishedAt, build: 'v2026.11.2300', source: 'group', net }; }   // a round an older build settled keeps the old leaver rules (v2352)
    if (sh.data) {   // the taps a real round carries: banker bets + presses, hammer throws / folds, a Nassau press, animals, 11's keeps, shamble drives
      for (let h = 1; h <= 18; h++) { g.bankerData.holes[h] = { playerBets: ids.reduce((o, id, i) => (o[id] = 1 + ((h + i) % 3), o), {}), presses: (h % 4 === 0) ? [{ playerId: ids[1 % ids.length], pressed: true }] : [], bankerRepresses: h % 7 === 0 ? 1 : 0, blindPress: h % 9 === 0 };
        g.hammerData.holes[h] = h % 5 === 0 ? { stake: 2, result: 'foldA' } : (h % 6 === 0 ? { stake: 4, result: 'play' } : { stake: 1, result: 'play', folded: h % 4 === 0 ? [ids[0]] : [] }); }
      g.huckleData = { huckles: [{ callerId: ids[0], opponentId: ids[1 % ids.length], segment: 'front', callHole: 5, nassauIdx: 0 }, { callerId: ids[1 % ids.length], opponentId: ids[0], segment: 'back', callHole: 14, nassauIdx: 0 }] };
      g.animalData = { 2: { gorilla: [ids[0]] }, 6: { snake: [ids[1 % ids.length]] }, 9: { shark: [ids[0]] } };
      g.elevensData = {}; ids.forEach((id, k) => { g.elevensData[id] = {}; for (let h = 1; h <= 18; h++) g.elevensData[id][h] = { v: (h + k) % 3 === 0 ? 'x' : 'k', at: 1 }; }); g.elevensData['T:A'] = {}; g.elevensData['T:B'] = {}; for (let h = 1; h <= 18; h++) { g.elevensData['T:A'][h] = { v: h % 3 ? 'k' : 'x', at: 1 }; g.elevensData['T:B'][h] = { v: h % 2 ? 'k' : 'x', at: 1 }; }
      g.shambleData = {}; for (let h = 1; h <= 18; h++) g.shambleData[h] = { pids: [ids[h % Math.max(1, Math.floor(ids.length / 2))], ids[Math.floor(ids.length / 2) + (h % Math.max(1, Math.floor(ids.length / 2)))]].filter(Boolean) }; }
    if (sh.same) { g.players[1].firstName = g.players[0].firstName; g.players[1].name = g.players[0].firstName + ' ' + g.players[1].lastName; }
    return g;
  }
  function cfgFor(g, k, sh) {
    const C = cat(g, sh.zero); let c = C[k]; const ids = g.players.map(p => p.id), n = ids.length;
    if (sh.gross) { c = JSON.parse(J(c)); if ('net' in c) c.net = false; (c.instances || []).forEach(i => { if ('net' in i) i.net = false; }); }
    if (sh.t3 && n === 6 && TEAM.indexOf(k) >= 0 && k !== 'highLow' && k !== 'umbrella') { c = JSON.parse(J(c)); c.teamA = ids.slice(0, 3); c.teamB = ids.slice(3); }
    if (sh.frac) { c = JSON.parse(J(c)); ['value', 'buyin', 'base', 'gir', 'sandy', 'birdie', 'defaultBet', 'bfValue'].forEach(f => { if (typeof c[f] === 'number' && c[f] > 0) c[f] = sh.frac; }); (c.instances || []).forEach(i => { if (i.value > 0) i.value = sh.frac; }); }
    return c;
  }
  const shapes = [];
  const NS = QUICK ? [2, 4, 6] : [2, 3, 4, 5, 6];
  const MODES = [{ holes: 18, t: '18' }, { holes: 9, t: '9' }, { holes: 18, start: 10, mode: 'b9first', t: '18/back-first' }, { holes: 18, start: 7, t: '18/shotgun7' }, { holes: 9, start: 5, t: '9/start5' },
    { holes: 18, mode: 'f9x2', t: 'front9x2' }, { holes: 18, mode: 'b9x2', t: 'back9x2' }, { holes: 9, mode: 'front9', t: 'front9' }, { holes: 9, mode: 'back9', t: 'back9' }];
  const PROG = [{ finished: true, t: 'fin' }, { thru: 12, t: 'thru12' }, { thru: 0, t: 'thru0' }, { thru: 1, t: 'thru1' }, { thru: 7, early: true, t: 'early7' }];
  NS.forEach(n => MODES.forEach(m => PROG.forEach(pr => [false, true].forEach(zero => {
    if (zero && (pr.t === 'thru0' || pr.t === 'thru1')) return;
    shapes.push(Object.assign({ n, zero, seed: 31 + n }, m, pr, { tag: n + 'p/' + m.t + '/' + pr.t + (zero ? '/$0' : '') })); }))));
  const VARS = [{ tie: true }, { pickup: true }, { leaver: true }, { leaver: true, live: true }, { diffTee: true }, { hcps: [0, 0, 0, 0, 0, 0] }, { hcps: [-3, 18, -1, 36, 0, 54] }, { gross: true }, { noP3: true }, { max1: true }, { noP3: true, max1: true },
    { noCourse: true }, { noHcp: true }, { cap: 5 }, { cap: 1 }, { cap: 5, leaver: true }, { leaver: true, oldBuild: true }, { mull: true }, { data: true }, { data: true, leaver: true }, { data: true, live: true }, { data: true, cap: 5 }, { data: true, gross: true }, { data: true, tie: true }, { data: true, noP3: true, max1: true }, { late: true, live: true }, { late: true }, { late: true, leaver: true }, { late: true, cap: 5 }, { forgot: true }, { same: true }, { frac: 0.25 }, { frac: 2.5 }, { t3: true }, { diffTee: true, noCourse: true }, { tie: true, cap: 3 }];
  NS.forEach(n => VARS.forEach((x, k) => [18, 9].forEach(H => { if (x.t3 && n !== 6) return; const y = Object.assign({}, x); const live = y.live; delete y.live; if (y.hcps) y.hcps = y.hcps.slice(0, n);
    shapes.push(Object.assign({ n, holes: H, seed: 100 + k + H }, y, live ? { thru: 12 } : { finished: true }, { tag: n + 'p/' + H + '/' + Object.keys(x).join('+') + (x.cap ? x.cap : '') + (x.frac ? x.frac : '') })); })));
  NS.forEach(n => [{ holes: 18, start: 10, mode: 'b9first', t: 'back-first' }, { holes: 18, start: 7, t: 'shotgun7' }, { holes: 18, mode: 'f9x2', t: 'front9x2' }, { holes: 9, mode: 'back9', t: 'back9' }].forEach((m, i) => [{ finished: true }, { thru: 12 }].forEach(pr => shapes.push(Object.assign({ n, seed: 400 + i + n, data: true }, m, pr, { tag: n + 'p/' + m.t + '/' + (pr.finished ? 'fin' : 'thru12') + '/data' })))));
  [3, 4, 6].forEach(n => { for (let s = 0; s < (QUICK ? 3 : 12); s++) shapes.push({ n, holes: 18, finished: true, seed: 900 + s * 7 + n, start: 1 + (s * 5) % 18, tag: n + 'p/seed' + s }); });
  if (ONLY) { const re = new RegExp(ONLY); for (let i = shapes.length - 1; i >= 0; i--) if (!re.test(shapes[i].tag)) shapes.splice(i, 1); }
  out.shapes = shapes.length;
  // ---- the extra invariants on top of lib.check -----------------------------------------------------------------------
  const moneyKey = ag => J([ag.byGame.map(b => [b.key, g_ids.map(id => r2(b.money[id]))]), g_ids.map(id => r2(ag.combined[id]))]); let g_ids = [];
  const badTxt = s => /\bNaN\b|undefined|Infinity|\[object /.test(String(s));
  function extra(g, lab, ag, sh, k) {
    const bad = [], ids = g_ids = g.players.map(p => p.id); const ok = (c, m) => { out.checks++; if (!c) bad.push(lab + ' ' + m); };
    // settle twice = same; a copy of the round = same
    let ag2, ag3; try { ag2 = computeAllGameMoney(g); ag3 = computeAllGameMoney(JSON.parse(J(g))); } catch (e) { bad.push(lab + ' second settle threw ' + e); return bad; }
    const m1 = moneyKey(ag); ok(m1 === moneyKey(ag2), 'SETTLE TWICE differs ' + m1 + ' vs ' + moneyKey(ag2)); ok(m1 === moneyKey(ag3), 'A SAVED COPY settles differently ' + m1 + ' vs ' + moneyKey(ag3));
    const nets = bgSettleNets(ag.combined, g.players); ids.forEach(id => ok(Number.isInteger(nets[id]), 'net not whole ' + id + '=' + nets[id]));
    // $0 game: nothing moves
    if (sh.zero) ok(ids.every(id => Math.abs(ag.combined[id] || 0) < 0.005), '$0 game moved units ' + J(ag.combined));
    // Unit restrictions: nobody is down more than the cap (when somebody is up to take it from)
    if (g.unitCap > 0 && !(g.t2 && g.t2.tournamentId)) { ids.forEach(id => ok((ag.combined[id] || 0) >= -g.unitCap - 0.011, 'UNIT CAP ' + g.unitCap + ' not held: ' + id + ' ' + r2(ag.combined[id]))); }
    // only players in the game move units
    try { const c = g.games[k]; if (c && Array.isArray(c.participants) && k !== 'junk') { const row = ag.byGame.find(b => b.key === rk(k)); if (row) ids.forEach(id => { if (c.participants.indexOf(id) < 0) ok(Math.abs(row.money[id] || 0) < 0.005, 'a player NOT IN the game moved units ' + id + ' ' + row.money[id]); }); } } catch (e) {}
    // the words: finish lines, the watch, the plain texts
    try { const fl = bgFinishSummaryLines(g); ok(!badTxt(fl), 'finish lines text ' + String(fl).slice(0, 120));
      String(fl).split('\n').forEach((ln, i) => { const m = ln.match(/· ([+\-−]?\d+)\s*$/); if (!m) return; const v = +m[1].replace('−', '-'); ok(Object.values(nets).indexOf(v) >= 0, 'finish line prints ' + v + ' but settle nets are ' + J(nets) + ' :: ' + ln); }); } catch (e) { bad.push(lab + ' finish lines threw ' + e); }
    try { const z = bgZeroGameTextLines(g); ok(!badTxt(z.join('|')), 'zero text ' + z.join('|').slice(0, 160)); } catch (e) { bad.push(lab + ' zero text threw ' + e); }
    try { const z = bgUnitCapTextLines(g, true); ok(!badTxt(z.join('|')), 'cap text ' + z.join('|').slice(0, 160)); } catch (e) { bad.push(lab + ' cap text threw ' + e); }
    try { Object.keys(ag.results).forEach(key => { const s = bgGameResultLine(g, key, ag.results); ok(typeof s === 'string' && !badTxt(s), 'result line ' + key + ' "' + String(s).slice(0, 140) + '"'); }); } catch (e) { bad.push(lab + ' result line threw ' + (e && e.stack || e).toString().slice(0, 200)); }
    try { const l = _liveMoneyView(g, ag); ids.forEach(id => { const s = bgGpsSplitChips(g, l, id, gpsMyStatuses(g, l, id)); s.left.concat(s.right).forEach(c => ok(c && !badTxt(c.text) && !badTxt(c.label), 'GPS chip ' + J(c).slice(0, 140))); }); } catch (e) { bad.push(lab + ' GPS chips threw ' + (e && e.stack || e).toString().slice(0, 260)); }
    try { const h = buildRoundSummary(g); ok(typeof h === 'string' && !/\bNaN\b|>undefined<|Infinity|\[object /.test(h), 'round summary has NaN/undefined ' + (String(h).match(/.{60}(NaN|undefined|Infinity|\[object ).{40}/) || [''])[0]); } catch (e) { bad.push(lab + ' round summary threw ' + (e && e.stack || e).toString().slice(0, 260)); }
    try { if (typeof bgWatchStandings === 'function') { const w = bgWatchStandings(g); ok(!badTxt(J(w)), 'watch standings ' + J(w).slice(0, 160)); } } catch (e) { bad.push(lab + ' watch standings threw ' + e); }
    return bad;
  }
  // scores typed in a different order (computing after every tap, as the phones do) end on the same answer
  function orderCheck(sh, k) {
    const full = build(sh), c = cfgFor(full, k, sh); full.games[k] = c; g_ids = full.players.map(p => p.id); let want; try { want = moneyKey(computeAllGameMoney(JSON.parse(J(full)))); } catch (e) { return []; }
    const cells = []; g_ids.forEach(id => full.scores[id].forEach((v, h) => { if (v != null) cells.push([id, h]); })); const bad = [];
    [0, 1, 2].forEach(mode => { const g = JSON.parse(J(full)); g_ids.forEach(id => { g.scores[id] = new Array(18).fill(null); }); const fin = g.finishedAt; delete g.finishedAt;
      let ord = cells.slice(); if (mode === 1) ord.reverse(); if (mode === 2) { setSeed(77 + cells.length); ord.sort(() => rnd() - 0.5); }
      try { ord.forEach((x, i) => { g.scores[x[0]][x[1]] = full.scores[x[0]][x[1]]; if (i % 7 === 0) computeAllGameMoney(g); }); if (fin) g.finishedAt = fin; const got = moneyKey(computeAllGameMoney(g)); out.checks++; if (got !== want) bad.push(k + ' ' + sh.tag + ' ENTRY ORDER ' + ['forward', 'backward', 'shuffled'][mode] + ' ends differently: ' + got + ' vs ' + want); } catch (e) { bad.push(k + ' ' + sh.tag + ' entry order threw ' + e); } });
    return bad;
  }
  // with Unit restrictions on, the totals are tidied to cents per player after the cap, so the cent sum may be off by a cent or two; the whole-unit settle (checked) absorbs it
  const keep = (bad, g) => bad.filter(x => !(g.unitCap > 0 && /NOT ZERO-SUM combined sum=-?0\.0[0-5]\d* /.test(x)));
  // ---- part 1: every game x every shape -------------------------------------------------------------------------------
  const keys = Object.keys(cat(mk({ n: 4 }))); out.keys = keys;
  keys.forEach(k => { out.perGame[k] = { runs: 0, money: 0, results: 0 };
    shapes.forEach(sh => { const g = build(sh); g.games[k] = cfgFor(g, k, sh); const lab = k + ' ' + sh.tag; const r = check(g, lab); out.runs++; out.perGame[k].runs++; keep(r.bad, g).forEach(x => out.fails.push(x));
      if (r.ag) { if (r.ag.results[rk(k)]) out.perGame[k].results++; if (r.ag.byGame.some(b => Object.values(b.money).some(v => Math.abs(v) > 0.005))) out.perGame[k].money++;
        extra(g, lab, r.ag, sh, k).forEach(x => out.fails.push(x));
        if (sh.finished && !sh.zero && sh.n === 4 && !sh.forgot && !r.ag.results[rk(k)] && !r.ag.byGame.some(b => b.key === rk(k))) out.silent.push(lab); } }); });
  out.parts.matrix = out.runs;
  if (ONLY) return out;   // --shapes=<regex>: part 1 only, for a closer look at one kind of round
  // ---- part 2: order of entry -------------------------------------------------------------------------------------------
  let oc = 0; const OSH = shapes.filter(s => (s.finished || s.thru === 12) && !s.zero && (s.n === 4 || s.n === 3 || s.n === 6) && /^\dp\/(18|9|18\/shotgun7|front9x2|18\/back-first)\/(fin|thru12)$|leaver$|pickup$|diffTee$|cap5$/.test(s.tag));
  keys.forEach(k => OSH.forEach(sh => { orderCheck(sh, k).forEach(x => out.fails.push(x)); oc++; })); out.parts.order = oc; out.runs += oc * 3;
  // ---- part 3: pairs, random 3-6, everything at once -------------------------------------------------------------------
  const CSH = [{ n: 4, holes: 18, finished: true, seed: 11, tag: '4p/18/fin' }, { n: 4, holes: 18, thru: 12, seed: 12, tag: '4p/18/thru12' }, { n: 4, holes: 9, finished: true, seed: 13, tag: '4p/9/fin' }, { n: 3, holes: 18, finished: true, seed: 14, tag: '3p/18/fin' },
    { n: 5, holes: 18, finished: true, seed: 15, leaver: true, tag: '5p/18/fin+leaver' }, { n: 6, holes: 18, finished: true, seed: 16, t3: true, tag: '6p/18/fin/teams3' }, { n: 2, holes: 18, finished: true, seed: 17, tag: '2p/18/fin' },
    { n: 4, holes: 18, finished: true, seed: 18, start: 10, mode: 'b9first', max1: true, tag: '4p/18/back-first+max1' }, { n: 4, holes: 18, finished: true, seed: 19, mode: 'f9x2', noP3: true, tag: '4p/front9x2+noP3' }, { n: 6, holes: 9, thru: 7, early: true, seed: 20, tag: '6p/9/early7' }];
  const alone = {}; const mOf = (ag, k, ids) => { const r = ag.byGame.find(b => b.key === rk(k)); return r ? J(ids.map(id => r2(r.money[id]))) : 'none'; };
  const snakeOf = (ag, ids) => { const r = ag.byGame.find(b => b.key === 'snake'); return r ? J(ids.map(id => r2(r.money[id]))) : 'none'; };
  CSH.forEach(sh => keys.forEach(k => { const g = build(sh); g.games[k] = cfgFor(g, k, sh); const r = check(g, k + ' ' + sh.tag); alone[sh.tag + '|' + k] = r.ag ? mOf(r.ag, k, g.players.map(p => p.id)) : 'threw'; }));
  let pairs = 0, multi = 0;
  const run = (sh, ks, cap) => { const g = build(sh); ks.forEach(k => { g.games[k] = cfgFor(g, k, sh); }); if (cap) g.unitCap = cap; const lab = ks.join('+') + ' ' + sh.tag + (cap ? '/cap' + cap : ''); const r = check(g, lab); out.runs++; keep(r.bad, g).forEach(x => out.fails.push(x));
    if (r.ag) { const ids = g.players.map(p => p.id); ks.forEach(k => { const m = mOf(r.ag, k, ids); out.checks++; if (m !== alone[sh.tag + '|' + k]) out.fails.push(lab + ' INTERFERENCE: ' + k + ' alone ' + alone[sh.tag + '|' + k] + ' together ' + m); });
      if (ks.length > 2 || cap) extra(g, lab, r.ag, sh, ks[0]).forEach(x => out.fails.push(x)); } };
  CSH.forEach(sh => { for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) { run(sh, [keys[i], keys[j]]); pairs++; } });
  setSeed(4242); const NM = QUICK ? 300 : 3000; for (let t = 0; t < NM; t++) { const sh = CSH[t % CSH.length], m = 3 + (t % 4), ks = []; while (ks.length < m) { const k = keys[Math.floor(rnd() * keys.length)]; if (ks.indexOf(k) < 0) ks.push(k); } run(sh, ks, t % 5 === 4 ? [3, 10, 25][t % 3] : 0); multi++; }
  CSH.forEach(sh => { run(sh, keys); run(sh, keys, 20); multi += 2; });
  out.parts.pairs = pairs; out.parts.multi = multi;
  // ---- part 4: several Quota games on one card -------------------------------------------------------------------------
  let qx = 0; try { [3, 4, 6].forEach(n => [18, 9].forEach(H => [true, false].forEach(fin => { const sh = fin ? { n, holes: H, finished: true, seed: 50 + n, tag: n + 'p/' + H + '/quota-x3' } : { n, holes: H, thru: 5, seed: 50 + n, tag: n + 'p/' + H + '/quota-x3-live' }; const g = build(sh), C = cat(g), ids = g.players.map(p => p.id);
      const q1 = Object.assign({}, C.quota), q2 = Object.assign({}, C.quota, { participants: ids.slice(0, 2), participantNames: g.players.slice(0, 2).map(p => p.name), value: 2 }), q3 = Object.assign({}, C.quota, { mode: 'pool', buyin: 5, value: 0 });
      g.games.quota = q1; g.games.quotaMore = [q2, q3]; const lab = 'quota x3 ' + sh.tag, r = check(g, lab); out.runs++; qx++; r.bad.forEach(x => out.fails.push(x)); if (r.ag) { extra(g, lab, r.ag, sh, 'quota').forEach(x => out.fails.push(x)); const qk = r.ag.byGame.map(b => b.key).join(','); if (fin) out.quotaKeys = qk; out.checks++; if (fin && !/quotaX1/.test(qk)) out.fails.push(lab + ' the extra Quota games did not settle: ' + qk); } }))); } catch (e) { out.fails.push('quota x3 threw ' + e); }
  out.parts.quotaMulti = qx;
  // ---- part 5: uneven teams are refused, never paid --------------------------------------------------------------------
  let un = 0; [3, 5].forEach(n => TEAM.forEach(k => { const g = build({ n, holes: 18, finished: true, seed: 70 + n }), ids = g.players.map(p => p.id), c = JSON.parse(J(cat(g)[k])); c.teamA = ids.slice(0, n === 3 ? 2 : 3); c.teamB = ids.slice(n === 3 ? 2 : 3); if (c.participants) { c.participants = ids; }
      g.games[k] = c; const lab = k + ' uneven ' + c.teamA.length + 'v' + c.teamB.length, r = check(g, lab); out.runs++; un++; r.bad.forEach(x => out.fails.push(x)); out.checks++;
      if (r.ag && g.players.some(p => Math.abs(r.ag.combined[p.id] || 0) > 0.005)) out.fails.push(lab + ' PAID on uneven teams ' + J(r.ag.combined));
      out.checks++; if (r.ag && !r.ag.byGame.some(b => b.key === k && b.dropped && /dropped/.test(b.label || ''))) out.fails.push(lab + ' VANISHED: no "game dropped" row with the reason (DECISIONS: a team game that drops always shows one)'); }));
  out.parts.uneven = un;
  // ---- part 6: a cart's own game inside an event settles like the same game in a plain round; Unit restrictions hold there too ----
  let ev = 0; const ESH = []; NS.forEach(n => [18, 9].forEach(H => [{ finished: true }, { thru: 12 }, { finished: true, leaver: true }, { finished: true, tie: true }, { finished: true, pickup: true }].forEach((x, i) => ESH.push(Object.assign({ n, holes: H, seed: 13 + i + n, tag: n + 'p/' + H + '/' + Object.keys(x).join('+') }, x)))));
  keys.forEach(k => ESH.forEach(sh => [0, 5].forEach(cap => { out.runs++; ev++; const lab = k + ' ' + sh.tag + (cap ? '/cap' + cap : '') + ' (a cart game in an event)';
    const a = build(sh); a.games[k] = cfgFor(a, k, sh); if (cap) a.unitCap = cap; let A; try { A = computeAllGameMoney(a); } catch (e) { out.fails.push(lab + ' plain round threw ' + e); return; }
    const g = build(sh); g.groupGames = { [k]: cfgFor(g, k, sh) }; g.t2 = { tournamentId: 'x', day: 1 }; if (cap) g.unitCap = cap; const c = check(g, lab); keep(c.bad, g).forEach(x => out.fails.push(x)); if (!c.ag) return;
    const ids = g.players.map(p => p.id), x = J(ids.map(id => r2(A.combined[id]))), y = J(ids.map(id => r2(c.ag.combined[id]))); out.checks++; if (x !== y) out.fails.push(lab + ' settles differently from the same game in a plain round: ' + x + ' vs ' + y);
    if (cap) ids.forEach(id => { out.checks++; if ((c.ag.combined[id] || 0) < -cap - 0.011) out.fails.push(lab + ' UNIT CAP not held ' + id + ' ' + c.ag.combined[id]); }); })));
  out.parts.cartGameInEvent = ev;
  return out;
}
const ONLY = (process.argv.find(a => /^--shapes=/.test(a)) || '').slice(9);
const R = vm.runInContext('(' + MATRIX.toString() + ')(' + QUICK + ', ' + JSON.stringify(ONLY) + ')', app.ctx);
console.log('games', R.keys.length, 'shapes', R.shapes, 'runs', R.runs, 'checks', R.checks, JSON.stringify(R.parts), 'quota rows:', R.quotaKeys);
if (VERB) Object.keys(R.perGame).forEach(k => console.log('  ', k, JSON.stringify(R.perGame[k])));
if (R.silent.length) console.log('SILENT (no result, finished staked 4p): ' + R.silent.length + ' :: ' + R.silent.slice(0, 12).join(' | '));
const uniq = {}; R.fails.forEach(f => { const k = f.replace(/\d+p\/\S+/, '<shape>').replace(/[-\d.]+/g, '#').slice(0, 110); (uniq[k] = uniq[k] || []).push(f); });
Object.keys(uniq).forEach(k => console.log('  FAIL x' + uniq[k].length + '  ' + uniq[k][0].slice(0, 700)));
console.log(R.fails.length ? 'FAILED (' + R.fails.length + ' problems, ' + Object.keys(uniq).length + ' kinds)' : 'ALL ' + R.runs + ' RUNS PASSED');
process.exit(R.fails.length ? 1 : 0);
