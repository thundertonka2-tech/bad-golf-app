'use strict';
// qa/qa_v2352_speed_same_results.js -- the v2352 speed-ups answer exactly as the plain versions did, in a real page.
//   node qa/qa_v2352_speed_same_results.js golf-app.html      (exit 1 on failure)
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2335_speed_lib.js');
const GOLD = 572342957;
(async () => {
  const p = await LIB.open(chromium, path.resolve(process.argv[2] || 'golf-app.html'), { settle: 8000 }); let n = 0; const fails = []; const ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d || '').slice(0, 300)); };
  const R = await p.evaluate(() => {
    const o = {}; let s = 7; const rnd = k => (s = (s * 16807) % 2147483647) % k;
    // names: the plain rule written out again
    const plain = x => (x || '').toLowerCase().replace(/[\u2018\u2019'`-]/g, '').replace(/\s+/g, ' ').trim();
    const nm = ['', ' ', null, undefined, "O'Brien", 'O\u2019Brien', 'Smith-Jones', '  A  b ', '\u674e', '\u00c9mile', '\u0130pek', '__proto__', 'constructor']; for (let i = 0; i < 6000; i++) nm.push('N' + rnd(5000) + (rnd(2) ? '  X-y ' : " o'Z"));
    o.names = nm.concat(nm).filter(x => normalizeNameSegment(x) !== plain(x)).length; const thr = f => { try { f(); return 0; } catch (e) { return 1; } }; o.bad = [5, {}, true].map(x => thr(() => normalizeNameSegment(x)) + thr(() => normalizeNameSegment(x))).join(); o.mem = !normalizeNameSegment._mem || normalizeNameSegment._mem.size <= 4001;
    // holes in the round
    const h = g => { if (g.holes === 9) return 9; return Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9 ? 9 : 18; };
    o.holes = 0; for (let i = 0; i < 4000; i++) { const g = { holes: [9, 18, undefined, null][rnd(4)], pars: [undefined, null, 'x', [], new Array(18)][rnd(5)], hcpRules: rnd(2) ? { holes: 18 } : null }; if (rnd(4)) { const f = rnd(3); g.pars = Array.from({ length: f === 0 ? 9 : 18 }, (_, k) => f === 1 ? (k < 9 ? 4 : null) : (rnd(5) ? 4 : f === 2 ? undefined : 4)); } const w = h(g); if (roundHoles(g) !== w || (g.hcpRules && g.hcpRules.holes !== w)) o.holes++; }
    // skins: 400 rounds, every tie rule, blanks included: zero-sum, and the same money as v2351 (GOLD = checksum from v2351)
    o.skins = 0; o.split = 0; o.sum = 0; const pars = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], sis = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
    for (let k = 0; k < 400; k++) { const N = 2 + rnd(4), pl = Array.from({ length: N }, (_, i) => ({ id: 'p' + i, name: 'P' + i, hcp: rnd(20) })), sc = {}; pl.forEach(x => { sc[x.id] = pars.map((v, i) => k % 7 === 0 && i > 13 ? null : v - 1 + rnd(4)); });
      const g = { players: pl, scores: sc, pars, sis, finishedAt: 1, hcpRules: { pct: 100, basis: 'full', holes: 18 }, games: {} }, cfg = { mode: 'perskin', value: 2, buyin: 0, tieRule: ['carry', 'split', 'none'][k % 3], require: 'none', hcpPct: 100, participants: pl.map(x => x.id), participantNames: pl.map(x => x.name) }; g.games.skins = cfg;
      const r = calcSkins(g, cfg); if (r.results.some(x => x.split)) o.split++; const t = pl.map(x => Math.round(r.money[x.id] * 1e6)); if (Math.abs(t.reduce((a, b) => a + b, 0)) > 20) o.skins++; t.forEach(v => { o.sum = (o.sum * 31 + v) % 1000000007; }); }
    return o; });
  ok(R.names === 0 && R.mem, 'name keys: 12,026 names read as before, first and second time', R); ok(R.bad === '2,2,2', 'name keys: a value that is not text still fails the same way', R.bad);
  ok(R.holes === 0, 'holes in the round: 4,000 made-up rounds', R); ok(R.skins === 0 && R.split > 0 && R.sum === GOLD, 'skins: 400 rounds, carry / split / no carry', R); ok(!p.errs.length, 'no page errors', p.errs.slice(0, 3));
  if (fails.length) console.log(fails.map(f => '  \u2717 ' + f).join('\n')); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2352_speed_same_results'); await p.done(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
