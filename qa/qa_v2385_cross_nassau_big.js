'use strict';
// qa/qa_v2385_cross_nassau_big.js -- Gregory 12/24: one cross-group Nassau with 6+ players (server allowed 5). 2-20 players, any split of
// carts, against an oracle written from the rules: low score on a side takes the units from every other player in it.
//   node qa/qa_v2385_cross_nassau_big.js [golf-app.html|www/index.html]
const path = require('path'), fs = require('fs');
const HTML = path.resolve(process.argv[2] || path.join(__dirname, '..', 'golf-app.html'));
const DIR = path.join(__dirname, 'v2002_matrix');
const realErr = console.error, realWarn = console.warn, realLog = console.log;
function loadPrelude(file, cutMarker, names) {
  const src = fs.readFileSync(path.join(DIR, file), 'utf8');
  const cut = src.indexOf(cutMarker); if (cut < 0) throw new Error(file + ': cut marker not found');
  const body = src.slice(src.indexOf('\n', src.indexOf("'use strict'")) + 1, cut);
  const fakeProcess = { argv: [process.argv[0], path.join(DIR, file), HTML], env: Object.assign({}, process.env, { TOURNEY_FUZZ: '0' }), exit: () => {}, stdout: { write: () => true }, on: () => {} };
  const quiet = { log: () => {}, error: () => {}, warn: () => {}, info: () => {} };
  const ret = '\nreturn { ' + names.map(n => n + ': (typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined)').join(', ') + ' };';
  const out = new Function('require', 'process', '__dirname', 'console', body + ret)(require, fakeProcess, DIR, quiet);
  console.error = realErr; console.warn = realWarn; console.log = realLog;
  return out;
}
process.stderr.write('loading the app...\n');
const T = loadPrelude('tourney.js', '\n(async () => {', ['qa', 'F', 'HG', 'install', 'nk', 'PARS18', 'SIS18']);
const { F, install, PARS18, SIS18 } = T;
const X = F('t2ComputeCrossGroupMatches'), COMB = F('t2ComputeCombinedPayouts'), NORM = F('_t2CrossNorm');
let PASS = 0, FAIL = 0; const FAILS = [];
const check = (label, ok, detail) => { if (ok) PASS++; else { FAIL++; if (FAILS.length < 25) FAILS.push(label + (detail ? '\n      ' + String(detail).slice(0, 900) : '')); } return ok; };
let _s = 20261118; const rnd = () => { _s = (_s * 1103515245 + 12345) & 0x7fffffff; return _s / 0x7fffffff; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[ri(0, a.length - 1)];
const c2 = v => Math.round((Number(v) || 0) * 100) / 100;
const key = n => String(n).toLowerCase().replace(/\s+/g, ' ').trim();
const TID = 'qa-v2046-x';
const NAMES = ['Tyler OConnor', 'Kevin Wells', 'Steve Miller', 'Rolo Castillo', 'Chris Curry', 'Fred Hall', 'Tommy Hall', 'Tim Payne', 'Kylan Leidtke', 'Britt Hogland', 'Gregory Jackson', 'Heath Stanley', 'Josh Varnado', 'Brian Myers', 'Ken Ford', 'Max Willard'];

// ---- a cart, built from a plain spec (the oracle reads the SPEC, the app reads the round) ----
// spec: { mode:'all18'|'front9'|'back9', start, state:'done'|'live'|'early', k, players:[{name,hcp,left?,join?}] }
function playSeq(spec) { const n = spec.mode === 'all18' ? 18 : 9; const s = spec.mode === 'all18' ? (spec.start || 1) : 1; const o = []; for (let i = 0; i < n; i++) o.push(((s - 1 + i) % n) + 1); return o; }   // SLOT numbers in play order
const physOf = (spec, slot) => spec.mode === 'back9' ? slot + 9 : slot;
function mkCart(ci, spec) {
  const code = 'X' + ci + '-' + ri(1000, 9999);
  const nH = spec.mode === 'all18' ? 18 : 9, from = spec.mode === 'back9' ? 9 : 0;
  const pars = PARS18.slice(from, from + nH);
  let sis = SIS18.slice(from, from + nH);
  if (nH === 9) { const ord = sis.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v); const rk = []; ord.forEach((o, k) => { rk[o.i] = k + 1; }); sis = rk; }
  const seq = playSeq(spec);
  const upTo = spec.state === 'done' ? seq.length : spec.k;
  const players = spec.players.map((p, i) => ({ id: 't2p' + i + '-' + code, name: p.name, firstName: p.name.split(' ')[0], lastName: p.name.split(' ').slice(1).join(' '), hcp: p.hcp, rawHcp: p.hcp, baseHcp: p.hcp, teeLabel: 'Blue', playsGross: false }));
  const scores = {}, left = {}, joined = {};
  spec.players.forEach((p, i) => {
    const arr = new Array(18).fill(null); p.sc = {};
    seq.forEach((slot, pos) => {
      if (pos >= upTo) return;
      if (p.left != null && pos > p.left) return;          // left after play position p.left
      if (p.join != null && pos < p.join) return;          // joined on play position p.join
      const v = pars[slot - 1] + pick([-1, 0, 0, 0, 1, 1, 1, 2, 2, 3]);
      arr[slot - 1] = v; p.sc[physOf(spec, slot)] = { g: v, par: pars[slot - 1], si: sis[slot - 1] };
    });
    scores[players[i].id] = arr;
    if (p.left != null) left[players[i].id] = seq[Math.min(p.left, seq.length - 1)];
    if (p.join != null && p.join > 0) joined[players[i].id] = seq[p.join];
  });
  const g = { code, players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }],
    hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: nH, noHandicaps: false, noPar3Strokes: false }, course: 'QA Course', courseId: 'qa-course',
    games: {}, cellAt: { scores: {} }, createdAt: 1786800000000 + ci, updatedAt: (spec.state === 'live' ? Date.now() : 1786800000000) /* v2271 (Tyler 12/12 decision 4): a cart still playing was touched today */, finishedAt: spec.state === 'live' ? null : (1786820000000 + ci),
    t2: { tournamentId: TID, day: 1, groupId: 'grp-' + ci, group: ci + 1, dayGameKeys: [] } };
  if (nH === 9) { g.holes = 9; g.nineMode = spec.mode; }
  if (spec.mode === 'all18' && spec.start && spec.start !== 1) g.startHole = spec.start;
  if (Object.keys(left).length) g.leftRound = { at: 1, byId: left };
  if (Object.keys(joined).length) g.joinedRound = { at: 1, byId: joined };
  spec.code = code; spec.planned = seq.map(s => physOf(spec, s)); spec.fin = spec.state !== 'live';
  return g;
}

const strokes = (hcp, si) => Math.floor(hcp / 18) + (si <= (hcp % 18) ? 1 : 0);
const REC = F('_t2CrossRecordRows');
const N20 = Array.from({ length: 20 }, (_, i) => 'Player' + String.fromCharCode(65 + i) + ' Last' + String.fromCharCode(65 + i));
for (let it = 0; it < 1500; it++) {
  const n = it % 5 === 0 ? 9 : ri(2, 20), names = N20.slice(0, n), nCarts = Math.max(2, Math.ceil(n / 5));
  const specs = Array.from({ length: nCarts }, () => ({ mode: 'all18', start: 1, state: 'done', players: [] }));
  names.forEach((nm, i) => specs[i % nCarts].players.push({ name: nm, hcp: ri(0, 30) }));
  const rows = specs.map((s, i) => ({ code: null, data: mkCart(i, s) })); rows.forEach(r => { r.code = r.data.code; });
  const b = { kind: 'nassau', names, value: pick([5, 10, 2.5]), net: rnd() < .6, per: false, format: 'stroke', segments: rnd() < .3 ? 'fb' : 'fbo', carry: rnd() < .5, savedAt: 1786800000000 };
  const t = { id: TID, num_days: 1, status: 'complete', settings: { crossBets: { 1: { xb1: b } } } };
  const out = X(t, rows);
  const P = [].concat(...specs.map(s => s.players)), want = {}; P.forEach(p => { want[key(p.name)] = 0; });
  let carry = 0;
  (b.segments === 'fb' ? [[1, 9], [10, 18]] : [[1, 9], [10, 18], [1, 18]]).forEach(([a, z]) => {
    const tot = P.map(p => { let x = 0; for (let h = a; h <= z; h++) x += p.sc[h].g - (b.net ? strokes(p.hcp, p.sc[h].si) : 0); return x; });
    const lo = Math.min(...tot), w = P.filter((_, i) => tot[i] === lo);
    if (w.length === 1) { const u = b.value * (1 + carry); carry = 0; P.forEach(p => { if (p !== w[0]) { want[key(p.name)] -= u; want[key(w[0].name)] += u; } }); } else if (b.carry) carry++;
  });
  let got = {}, G = null;
  if (n === 2) { const m = out.nassaus[0]; if (m) got = { [m.aKey]: m.aNet, [m.bKey]: m.bNet }; } else { G = out.nassauGroups[0]; got = G ? G.netByKey : {}; }
  const same = Object.keys(want).every(k => c2(got[k]) === c2(want[k])) && Object.keys(got).length === n;
  check(n + ' players it ' + it, same, JSON.stringify({ want, got, dropped: out.dropped }));
  if (G) { const rr = REC(out)[0]; check('record ' + it, !!rr && rr.keys.length === n && Buffer.byteLength(JSON.stringify(rr)) < 12000, rr && JSON.stringify(rr).length); }
}
if (FAIL) { console.log(FAILS.join('\n')); console.log('FAILED ' + FAIL); process.exit(1); }
console.log('ALL ' + PASS + ' CHECKS PASSED (qa_v2385_cross_nassau_big)'); process.exit(0);
