// qa/qa_v2179_games_combos.js -- every PAIR of games in one round (4 players, and 3/5 where it makes sense) + random triples/quads:
// each game's own units must be the same alone as in company (no interference), and every invariant holds.
//   node qa/qa_v2179_games_combos.js golf-app.html
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(() => { saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; showToast = () => {}; });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(() => {
    const { mk, cat, check, rnd, setSeed } = window.__G; const out = { pairs: 0, multi: 0, fails: [] };
    const shapes = [{ n: 4, holes: 18, finished: true, seed: 11, tag: '4p/18/fin' }, { n: 4, holes: 18, thru: 12, seed: 12, tag: '4p/18/thru12' }, { n: 4, holes: 9, finished: true, seed: 13, tag: '4p/9/fin' }, { n: 3, holes: 18, finished: true, seed: 14, tag: '3p/18/fin' }, { n: 5, holes: 18, finished: true, seed: 15, leaver: true, tag: '5p/18/fin+leaver' }];
    const keys = Object.keys(cat(mk({ n: 4 }))); const rk = k => k === 'match' ? 'matchPlay' : k;
    const alone = {};   // shape|key -> money
    const money = (ag, k) => { const r = ag.byGame.find(b => b.key === rk(k)); return r ? JSON.stringify(Object.keys(r.money).sort().map(id => [id, Math.round(r.money[id] * 100) / 100])) : 'none'; };
    shapes.forEach(sh => keys.forEach(k => { const g = mk(sh); g.games[k] = cat(g)[k]; const r = check(g, k + ' ' + sh.tag); alone[sh.tag + '|' + k] = r.ag ? money(r.ag, k) : 'threw'; }));
    const run = (sh, ks) => { const g = mk(sh); const C = cat(g); ks.forEach(k => g.games[k] = C[k]); const lab = ks.join('+') + ' ' + sh.tag; const r = check(g, lab); r.bad.forEach(x => out.fails.push(x));
      if (r.ag) ks.forEach(k => { const m = money(r.ag, k); if (m !== alone[sh.tag + '|' + k]) out.fails.push(lab + ' INTERFERENCE: ' + k + ' alone ' + alone[sh.tag + '|' + k] + ' together ' + m); }); };
    shapes.forEach(sh => { for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) { run(sh, [keys[i], keys[j]]); out.pairs++; } });
    setSeed(4242); for (let t = 0; t < 400; t++) { const sh = shapes[t % shapes.length]; const m = 3 + (t % 4); const ks = []; while (ks.length < m) { const k = keys[Math.floor(rnd() * keys.length)]; if (ks.indexOf(k) < 0) ks.push(k); } run(sh, ks); out.multi++; }
    run(shapes[0], keys); run(shapes[1], keys); out.multi += 2;   // every game at once
    return out;
  });
  const uniq = {}; R.fails.forEach(f => { const k = f.replace(/\d+p\/\S+/, '').replace(/[-\d.]+/g, '#').slice(0, 120); (uniq[k] = uniq[k] || []).push(f); });
  Object.keys(uniq).forEach(k => console.log('  FAIL x' + uniq[k].length + '  ' + uniq[k][0].slice(0, 500)));
  errs.forEach(e => console.log('  PAGEERROR ' + e));
  console.log('pairs', R.pairs, 'multi', R.multi);
  console.log(R.fails.length || errs.length ? 'FAILED (' + R.fails.length + ')' : 'ALL ' + (R.pairs + R.multi) + ' COMBOS PASSED');
  await b.close(); process.exit(R.fails.length || errs.length ? 1 : 0);
})();
