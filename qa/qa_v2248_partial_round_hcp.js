// qa/qa_v2248_partial_round_hcp.js -- Tyler 12/07: "How does USGA handle partial rounds. Steve only finished 15 holes ...
// see if we can match up to that with our handicap stuff." WHS 2024 Rule 3.2b: 10-17 holes -> SD for the holes played +
// expected SD for the holes not played. Built on Steve's real card (STANCE89, Buffalo Creek Gold 74.9/132, holes 1-14).
//   node qa/qa_v2248_partial_round_hcp.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const run = (o) => p.evaluate(async (o) => {
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const card = (o.card || [4,4,5,4,7,5,4,4,5,5,4,4,4,6,null,null,null,null]).slice();
    const prior = []; for (let i = 0; i < (o.priorN == null ? 20 : o.priorN); i++) prior.push({ date: Date.now() - (i + 2) * 864e5, course: 'Old', gameCode: 'OLD' + i, gross: 76, holesScored: 18, complete: true, rating: 74.9, slope: 132, differential: o.priorDiff == null ? 2.8 : o.priorDiff, differentialRaw: o.priorDiff == null ? 2.8 : o.priorDiff });
    const roster = [{ id: 'r1', firstName: 'Steve', lastName: 'Miller', name: 'Steve Miller', hcp: 3, scoreHistory: prior }];
    getPlayerRoster = async () => roster; savePlayerRoster = async () => true; getMeName = async () => 'Steve Miller'; try { bgMeNameTrusted = () => true; } catch (e) {}
    const g = { code: o.code || 'STANCE89', course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', createdAt: Date.now() - 864e5, pars, sis, hcpRules: { pct: 100, basis: 'full', holes: 18 },
      tees: [{ label: 'Gold', rating: 74.9, slope: 132, yards: 7078 }], games: {},
      players: [{ id: 's', name: 'Steve Miller', firstName: 'Steve', lastName: 'Miller', teeLabel: 'Gold', index: 2.8, rawHcp: 2.8, hcp: 6, baseHcp: 6 }], scores: { s: card } };
    if (o.holes9) { g.pars = pars.slice(0, 9); g.sis = sis.slice(0, 9); g.hcpRules.holes = 9; g.scores.s = card.slice(0, 9); g.tees = [{ label: 'Gold', rating: 37.4, slope: 132 }]; }
    if (!o.live) g.finishedAt = Date.now() - 8e7;
    if (o.unranked) g.unranked = true;
    await archiveScoresFromRound(g);
    const rec = roster[0].scoreHistory.find(s => s.gameCode === g.code) || null;
    const hi = calcHandicapIndex(roster[0].scoreHistory);
    return { rec: rec && { gross: rec.gross, holes: rec.holesScored, complete: rec.complete, d: rec.differential, dr: rec.differentialRaw, ph: rec.partialHoles, gp: rec.grossPlayed, pa: rec.partialAdj, pe: rec.partialExp }, hi: hi && { index: hi.index, holes: hi.holes, n: hi.n } };
  }, o);
  // ---- Steve's real round ----
  let R = await run({});
  // by hand: 65 strokes over 14; hole 5 (par 4, SI 13) 7 capped at par+2 = 6 -> 64 adjusted.
  // CR for 14 holes = 74.9 x 14/18 = 58.256; SD = 113/132 x (64 - 58.256) = 4.917; expected 4 holes = (2.8/2 + 1.5)/9 x 4 = 1.289; total 6.2
  ok(R.rec && R.rec.gross == null && R.rec.complete === false && R.rec.holes === 14, 'Steve: still a 14-hole, unfinished round (no 18-hole gross invented)', R.rec);
  ok(R.rec && R.rec.gp === 65 && R.rec.pa === 64 && R.rec.ph === 14, 'Steve: 65 strokes over 14 holes, 64 adjusted (net double bogey on 5)', R.rec);
  ok(R.rec && R.rec.d === 6.2 && R.rec.dr === 6.2 && R.rec.pe === 1.3, 'Steve: 18-hole differential 6.2 = 4.9 for the 14 played + 1.3 expected for 4', R.rec);
  ok(R.hi && R.hi.n === 21 - 1 && R.hi.holes === 360, 'the round counts in the index: 20 most recent, all 18-hole scores (partial counts as 18)', R.hi);
  // ---- 17 holes ----
  R = await run({ card: [4,4,5,4,7,5,4,4,5,5,4,4,4,6,4,5,3,null], code: 'P17' });
  ok(R.rec && R.rec.ph === 17 && typeof R.rec.d === 'number', '17 holes posts too', R.rec);
  // ---- 10 holes: the minimum ----
  R = await run({ card: [4,4,5,4,7,5,4,4,5,5,null,null,null,null,null,null,null,null], code: 'P10' });
  ok(R.rec && R.rec.ph === 10 && typeof R.rec.d === 'number', '10 holes (the WHS minimum) posts', R.rec);
  // ---- 9 holes of an 18: not an 18-hole score ----
  R = await run({ card: [4,4,5,4,7,5,4,4,5,null,null,null,null,null,null,null,null,null], code: 'P9' });
  ok(R.rec && R.rec.d == null && R.rec.ph == null, '9 holes of an 18-hole round does not post here', R.rec);
  // ---- still being played ----
  R = await run({ live: true, code: 'LIVE' });
  ok(R.rec && R.rec.d == null, 'a round still in progress never moves the index', R.rec);
  // ---- no index on file yet ----
  R = await run({ priorN: 0, code: 'NEWP' });
  ok(R.rec && R.rec.d == null, 'no index yet -> nothing to fill the missing holes with, it does not count', R.rec);
  // ---- unranked round ----
  R = await run({ unranked: true, code: 'UNR' });
  ok(R.rec && R.rec.d == null, 'an unranked round never posts', R.rec);
  // ---- full rounds and 9-hole rounds unchanged ----
  R = await run({ card: [4,4,5,4,7,5,4,4,5,5,4,4,4,6,4,5,3,4], code: 'FULL' });
  ok(R.rec && R.rec.complete && R.rec.gross === 81 && R.rec.d === Math.round(113 / 132 * (80 - 74.9) * 10) / 10 && R.rec.ph == null, 'a full 18 is unchanged (81, adjusted 80)', R.rec);
  R = await run({ holes9: true, card: [4,4,5,4,7,5,4,4,5], code: 'NINE' });
  ok(R.rec && R.rec.complete && R.rec.ph == null && typeof R.rec.d === 'number', 'a 9-hole round keeps its own expected-score method', R.rec);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2248_partial_round_hcp on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2248_partial_round_hcp on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
