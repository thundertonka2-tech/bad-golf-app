// qa_v2443_testgaps_max1stroke_every_game -- "Max of 1 stroke per hole" (v2298) was only ever checked game by game, where somebody thought to.
// This checks EVERY game in the catalogue with one rule that needs no worked answers: with the switch on, a 24 or a 36 must settle
// exactly as an 18 would with the switch off (one stroke on every hole), on 18 and 9 holes, 2-5 players, mixed tees and a player who left.
// A game that works its strokes out on its own, instead of through strokesOnHole, shows up here.
// Quota and Team Quota are left out on purpose: their target comes from the whole handicap (a 30 needs 6 points), not from strokes on a hole.
//   node qa/qa_v2443_testgaps_max1stroke_every_game.js golf-app.html
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(() => { saveGame = async () => true; console.warn = () => {}; showToast = () => {}; });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(() => { const { mk, cat } = window.__G; const fails = [], per = {}; let n = 0, moved = 0;
    const HC = [[24, 30, 3, 36, -2], [19, 40, 0, 27, 22], [54, 18, 20, -20, 5]], TARGET = { quota: 1, teamQuota: 1 };
    for (const H of [18, 9]) for (const np of [2, 3, 4, 5]) for (const hc of HC) for (const sh of [{}, { diffTee: true }, { leaver: true }]) for (const seed of [3, 11]) {
      const o = Object.assign({ n: np, holes: H, finished: true, hcps: hc.slice(0, np), seed }, sh);
      for (const k of Object.keys(cat(mk(o)))) { if (TARGET[k]) continue;
        const A = mk(o), B = mk(o), C = mk(o); A.hcpRules.maxOneStroke = true; B.players.forEach(q => { const c = Math.max(-H, Math.min(H, q.hcp)); q.hcp = c; q.rawHcp = c; q.baseHcp = c; });
        A.games = { [k]: cat(A)[k] }; B.games = { [k]: cat(B)[k] }; C.games = { [k]: cat(C)[k] }; let a, bb, c;
        try { a = computeAllGameMoney(A).combined; bb = computeAllGameMoney(B).combined; c = computeAllGameMoney(C).combined; } catch (e) { n++; fails.push(k + ' crashed ' + String(e).slice(0, 150)); continue; }
        n++; per[k] = (per[k] || 0) + 1; if (JSON.stringify(a) !== JSON.stringify(bb)) { if (fails.length < 25) fails.push(k + ': max 1 stroke is not the same as capping the handicap at ' + H + '   ' + JSON.stringify({ o, on: a, capped: bb })); else fails.push(''); }
        if (JSON.stringify(a) !== JSON.stringify(c)) moved++; } }
    n++; if (moved < 50) fails.push('the switch changed the result in only ' + moved + ' rounds -- the test rounds no longer exercise it');
    n++; if (Object.keys(per).length < 37) fails.push('only ' + Object.keys(per).length + ' games were run, the catalogue had 37 without the two Quota games');
    // the rule itself, hole by hole
    for (let h = -40; h <= 60; h++) for (let si = 1; si <= 18; si++) { const on = strokesOnHole(h, si, 4, { maxOneStroke: true }, 18), raw = strokesOnHole(h, si, 4, {}, 18); n++; if (on !== Math.max(-1, Math.min(1, raw)) || Math.abs(on) > 1) fails.push('strokesOnHole ' + h + ' SI ' + si + ' gave ' + on); }
    n++; if (strokesOnHole(30, 5, 4, { maxOneStroke: true, noHandicaps: true }, 18) !== strokesOnHole(30, 5, 4, { noHandicaps: true }, 18)) fails.push('"No handicaps" must win over max 1 stroke');
    n++; if (strokesOnHole(30, 5, 3, { maxOneStroke: true, noPar3Strokes: true }, 18) !== 0) fails.push('no strokes on par 3s still applies with max 1 stroke');
    return { n, fails, moved, games: Object.keys(per).length }; });
  let n = R.n; const fails = R.fails; n++; if (errs.length) fails.push('page errors ' + JSON.stringify(errs.slice(0, 3))); await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (max 1 stroke, every game, on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (max 1 stroke: ' + R.games + ' games, the switch mattered in ' + R.moved + ' rounds, on ' + path.basename(FILE) + ')');
  fails.filter(Boolean).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
