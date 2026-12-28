// qa_v2443_testgaps_handicap_end_to_end -- "handicaps are very important" (Tyler). Nothing in qa/ followed a player's handicap the whole way:
// card -> course handicap -> net-double-bogey cap -> differential -> which rounds count -> Handicap Index, with the answers worked out
// separately. This does, for 6 players x 28 rounds (18s and 9s, men's and women's ratings, plus handicaps, blow-up holes, rounds
// that must not count) and re-checks the index after every round. The arithmetic here is whole-number (no floating point), so a
// rounding slip in the app cannot hide behind the same slip in the test.
//   node qa/qa_v2443_testgaps_handicap_end_to_end.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const FILE = path.resolve(process.argv[2] || 'golf-app.html');
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c && fails.length < 60) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); else if (!c) fails.push(''); };
// ---- seeded numbers ----
let Z = 20261227; const rnd = () => (Z = (Z * 16807) % 2147483647) / 2147483647, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], SIS = [9, 11, 3, 15, 13, 1, 7, 17, 5, 8, 10, 18, 14, 12, 6, 4, 16, 2];
const PARS9 = PARS.slice(0, 9), SIS9 = [5, 6, 2, 8, 7, 1, 4, 9, 3];
const TEES18 = [{ label: 'Gold', rating: 74.9, slope: 132, ratingW: 80.1, slopeW: 145 }, { label: 'White', rating: 69.3, slope: 121, ratingW: 74.6, slopeW: 131 }, { label: 'Red', rating: 64.2, slope: 113, ratingW: 70.5, slopeW: 124 }];
const TEES9 = [{ label: 'Gold', rating: 37.4, slope: 132, ratingW: 40.1, slopeW: 145 }, { label: 'White', rating: 34.6, slope: 121, ratingW: 37.3, slopeW: 131 }];
// ---- the answers, in whole numbers ----
const halfUp = (num, den) => Math.floor((2 * num + den) / (2 * den));          // round(num/den), an exact .5 goes up
const t10 = x => Math.round(x * 10);
const courseHcp = (ix, rating, slope, par, nine) => nine ? halfUp(t10(ix) * slope + 226 * (t10(rating) - par * 10), 2260) : halfUp(t10(ix) * slope + 113 * (t10(rating) - par * 10), 1130);
const strokes = (h, si, nH) => { if (h >= 0) return Math.floor(h / nH) + (si <= h % nH ? 1 : 0); const g = -h; return -(Math.floor(g / nH) + ((nH + 1 - si) <= g % nH ? 1 : 0)); };
const diff10 = (adj, rating, slope) => halfUp(113 * (adj * 10 - t10(rating)), slope);            // differential x 10
const TABLE = c => c <= 2 ? null : c === 3 ? [1, -20] : c === 4 ? [1, -10] : c === 5 ? [1, 0] : c === 6 ? [2, -10] : c <= 8 ? [2, 0] : c <= 11 ? [3, 0] : c <= 14 ? [4, 0] : c <= 16 ? [5, 0] : c <= 18 ? [6, 0] : c === 19 ? [7, 0] : [8, 0];
const index10 = hist => {   // hist: [{d10, holes, off}] oldest first
  const rec = hist.filter(r => !r.off && r.d10 != null).slice(-20), holes = rec.reduce((a, r) => a + r.holes, 0); if (rec.length < 3 || holes < 54) return null;
  const [use, adj] = TABLE(rec.length), low = rec.map(r => r.d10).sort((a, b) => a - b).slice(0, use); return halfUp(low.reduce((a, b) => a + b, 0) + adj * use, use);
};
// ---- the rounds ----
const PLAYERS = [{ nm: 'Ann Reed', ix: 20.4, g: 'F' }, { nm: 'Bob Cole', ix: 2.5, g: 'M' }, { nm: 'Cal Nash', ix: -2.3, g: 'M' }, { nm: 'Deb Hale', ix: 36.0, g: 'F' }, { nm: 'Eli Ford', ix: 11.5, g: 'M' }, { nm: 'Fay Lund', ix: 28.7, g: 'M' }];
const RULES = [{}, { pct: 80 }, { noHandicaps: true }, { maxOneStroke: true }, { noPar3Strokes: true }, { basis: 'lowest' }];
const KINDS = ['18', '18', '18', '18', '9', '18', 'unranked', '18', '9', 'nocourse', '18', '18', 'notee', '18'];
const rounds = [];
for (let r = 0; r < 28; r++) {
  const kind = KINDS[r % KINDS.length], nine = kind === '9', pars = nine ? PARS9 : PARS, sis = nine ? SIS9 : SIS, tees = nine ? TEES9 : TEES18;
  const rules = Object.assign({ pct: 100, basis: 'full', holes: nine ? 9 : 18 }, RULES[r % RULES.length], kind === 'nocourse' ? { noCourse: true } : {});
  const ps = PLAYERS.map((P, i) => { const tee = tees[(r + i) % tees.length], skill = Math.max(-0.2, P.ix / 18);
    const card = pars.map(p => { const x = rnd(); return p + (x < 0.06 ? ri(4, 7) : x < 0.12 - skill * 0.02 ? -1 : Math.max(-1, Math.round(skill + (rnd() - 0.45) * 2.2))); });
    return { nm: P.nm, tee: tee.label, card }; });
  rounds.push({ code: 'HCPQA' + (r + 10), kind, nine, pars, sis, tees: kind === 'notee' ? [] : tees, rules, ps, at: Date.UTC(2026, 3, 1 + r * 3, 15) });
}
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const app = await p.evaluate(async a => {
    const roster = a.PLAYERS.map((P, i) => ({ id: 'r' + i, firstName: P.nm.split(' ')[0], lastName: P.nm.split(' ')[1], name: P.nm, hcp: Math.round(P.ix), gender: P.g, scoreHistory: [] }));
    getPlayerRoster = async () => roster; savePlayerRoster = async () => true; getMeName = async () => a.PLAYERS[0].nm; try { bgMeNameTrusted = () => true; } catch (e) {}
    const out = [];
    for (const R of a.rounds) {
      const g = { code: R.code, course: 'Cedar Test', courseId: 'qa-cedar', createdAt: R.at, finishedAt: R.at + 4 * 36e5, pars: R.pars, sis: R.sis, hcpRules: R.rules, tees: R.tees, games: {}, scores: {}, players: [] };
      if (R.nine) g.holes = 9; if (R.kind === 'unranked') g.unranked = true;
      R.ps.forEach((q, i) => { const P = a.PLAYERS[i], tee = R.tees.find(t => t.label === q.tee), par = R.pars.reduce((x, y) => x + y, 0);
        const ch = tee ? computeCourseHcp(P.ix, tee, par, P.g) : Math.round(P.ix), pct = R.rules.noHandicaps ? 0 : (R.rules.pct || 100);
        g.players.push({ id: 'p' + i, name: P.nm, firstName: P.nm.split(' ')[0], lastName: P.nm.split(' ')[1], gender: P.g, teeLabel: q.tee, index: P.ix, rawHcp: P.ix, baseHcp: ch, hcp: Math.round(ch * pct / 100) }); g.scores['p' + i] = q.card.slice(); });
      await archiveScoresFromRound(g);
      out.push(a.PLAYERS.map((P, i) => { const e = roster.find(x => x.name === P.nm); const s = e.scoreHistory.find(x => x.gameCode === R.code) || null, hi = calcHandicapIndex(e.scoreHistory), cs = bgHcpCountingSet(e.scoreHistory);
        return { ch: g.players[i].baseHcp, s: s && { gross: s.gross, adj: s.adjGross, d: s.differential, dr: s.differentialRaw, off: !!s.hcpOff, why: s.hcpOffWhy, od: s.hcpOffDiff, rating: s.rating, slope: s.slope, holes: s.holesScored, complete: s.complete }, hi: hi && { index: hi.index, n: hi.n, holes: hi.holes }, counting: cs ? cs.size : null, len: e.scoreHistory.length }; }));
    }
    // archiving the same round a second time must change nothing (it happens on every launch)
    const before = JSON.stringify(a.PLAYERS.map(P => calcHandicapIndex(roster.find(x => x.name === P.nm).scoreHistory).index)); const R0 = a.rounds[3];
    { const g = { code: R0.code, course: 'Cedar Test', courseId: 'qa-cedar', createdAt: R0.at, finishedAt: R0.at + 4 * 36e5, pars: R0.pars, sis: R0.sis, hcpRules: R0.rules, tees: R0.tees, games: {}, scores: {}, players: [] };
      R0.ps.forEach((q, i) => { const P = a.PLAYERS[i]; g.players.push({ id: 'p' + i, name: P.nm, firstName: P.nm.split(' ')[0], lastName: P.nm.split(' ')[1], gender: P.g, teeLabel: q.tee, index: P.ix, rawHcp: P.ix, hcp: 0 }); g.scores['p' + i] = q.card.slice(); }); await archiveScoresFromRound(g); }
    return { out, again: before === JSON.stringify(a.PLAYERS.map(P => calcHandicapIndex(roster.find(x => x.name === P.nm).scoreHistory).index)), lens: a.PLAYERS.map(P => roster.find(x => x.name === P.nm).scoreHistory.length), extra: roster.length };
  }, { PLAYERS, rounds });
  // ---- compare ----
  const hist = PLAYERS.map(() => []);
  rounds.forEach((R, r) => PLAYERS.forEach((P, i) => {
    const A = app.out[r][i], q = R.ps[i], tag = R.code + ' ' + R.kind + ' ' + P.nm + ': ', tee = R.tees.find(t => t.label === q.tee), W = P.g === 'F';
    const gross = q.card.reduce((x, y) => x + y, 0); ok(A.s && A.s.gross === gross && A.s.complete === true && A.s.holes === q.card.length, tag + 'the gross score is the card', [A.s && A.s.gross, gross]);
    if (!A.s) return;
    if (!tee) { ok(A.s.d == null && !A.s.off, tag + 'no tee rating = no differential', A.s); hist[i].push({ d10: null, holes: q.card.length, off: false }); }
    else {
      const rating = W ? tee.ratingW : tee.rating, slope = W ? tee.slopeW : tee.slope, par = R.pars.reduce((x, y) => x + y, 0), nH = R.nine ? 9 : 18;
      ok(A.s.rating === rating && A.s.slope === slope, tag + (W ? "the women's rating and slope are used" : "the men's rating and slope are used"), [A.s.rating, A.s.slope, rating, slope]);
      const ch = courseHcp(P.ix, rating, slope, par, R.nine); ok(A.ch === ch, tag + 'course handicap', [A.ch, ch]);
      const adj = q.card.reduce((t, s, h) => t + Math.min(s, R.pars[h] + 2 + strokes(ch, R.sis[h], nH)), 0);
      if (R.kind === 'unranked') { ok(A.s.d == null && A.s.adj == null, tag + 'an unranked round has no differential', A.s); hist[i].push({ d10: null, holes: nH, off: false }); }
      else {
        ok((A.s.adj == null ? gross : A.s.adj) === adj, tag + 'adjusted gross (net double bogey from the FULL course handicap, whatever the game allowance)', [A.s.adj, adj, gross, ch, R.rules]);
        let d10 = diff10(adj, rating, slope);
        if (R.nine) { const prior = index10(hist[i]); d10 = prior == null ? d10 * 2 : d10 + halfUp((prior * 5 + 150), 10); }   // + expected nine = index/2 + 1.5, to a tenth
        const off = R.kind === 'nocourse', got = off ? A.s.od : A.s.d;
        ok(got != null && Math.round(got * 10) === d10, tag + 'differential', [got, d10 / 10, adj, rating, slope]);
        ok(A.s.off === off && (off ? A.s.why === 'nocourse' && A.s.d == null : true), tag + (off ? '"Don\'t adjust handicaps for the course" = the round is switched off for handicap' : 'the round counts'), A.s);
        hist[i].push({ d10, holes: nH, off });
      }
    }
    const want = index10(hist[i]); ok((A.hi.index == null ? null : Math.round(A.hi.index * 10)) === want, tag + 'Handicap Index after this round', [A.hi, want == null ? null : want / 10, hist[i].length]);
    if (want != null) { const c = hist[i].filter(x => !x.off && x.d10 != null).slice(-20).length; ok(A.counting === TABLE(c)[0], tag + 'the starred "counting" rounds are as many as the index averages', [A.counting, TABLE(c)[0], c]); }
  }));
  ok(app.again && app.lens.every(l => l === rounds.length), 'saving the same round to history twice changes no index and adds no row', [app.again, app.lens]);
  ok(PLAYERS.every((P, i) => index10(hist[i]) != null), 'every test player ends with an index', hist.map(index10));
  ok(!errs.length, 'no page errors', errs.slice(0, 3));
  await b.close();
  const f = fails.filter(Boolean); console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (handicap end to end on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (handicap end to end on ' + path.basename(FILE) + ')');
  f.slice(0, 40).forEach(x => console.log('  - ' + x)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
