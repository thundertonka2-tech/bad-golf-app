// qa/qa_v2179_games_engine_fuzz.js -- every game x every shape of round, engine invariants.
//   node qa/qa_v2179_games_engine_fuzz.js golf-app.html [--verbose]
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const VERB = process.argv.includes('--verbose');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(() => { saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; showToast = () => {}; });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(() => {
    const { mk, cat, check } = window.__G; const out = { n: 0, fails: [], silent: [], perGame: {} };
    const shapes = [];
    [2, 3, 4, 5].forEach(n => [18, 9].forEach(H => [{ thru: 12 }, { finished: true }, { thru: 0 }, { thru: 1 }].forEach(pr => [false, true].forEach(zero => {
      shapes.push(Object.assign({ n, holes: H, zero }, pr, { tag: n + 'p/' + H + 'h/' + (pr.finished ? 'fin' : 'thru' + pr.thru) + (zero ? '/$0' : '') }));
    }))));
    [2, 3, 4, 5].forEach(n => [{ tie: true, finished: true }, { pickup: true, finished: true }, { leaver: true, finished: true }, { leaver: true, thru: 12 }, { diffTee: true, finished: true }, { hcps: [0, 0, 0, 0, 0].slice(0, n), finished: true }, { hcps: [-3, 18, -1, 36, 0].slice(0, n), finished: true }].forEach((x, k) => {
      shapes.push(Object.assign({ n, holes: 18, seed: 100 + k }, x, { tag: n + 'p/' + Object.keys(x).join('+') }));
      shapes.push(Object.assign({ n, holes: 9, seed: 200 + k }, x, { tag: n + 'p/9h/' + Object.keys(x).join('+') }));
    }));
    for (let s = 0; s < 6; s++) [3, 4].forEach(n => shapes.push({ n, holes: 18, finished: true, seed: 900 + s * 7 + n, tag: n + 'p/seed' + s }));
    const keys = Object.keys(cat(mk({ n: 4 })));
    keys.forEach(k => {
      out.perGame[k] = { runs: 0, money: 0, results: 0 };
      shapes.forEach(sh => {
        const g = mk(sh); const c = cat(g, sh.zero)[k]; g.games[k] = c;
        const lab = k + ' ' + sh.tag; const r = check(g, lab); out.n++; out.perGame[k].runs++;
        r.bad.forEach(x => out.fails.push(x));
        if (r.ag) { const rk = k === 'match' ? 'matchPlay' : k; if (r.ag.results[rk]) out.perGame[k].results++; if (r.ag.byGame.length) out.perGame[k].money++;
          // a finished, staked 4-player round where the game produced NO result and no dropped row: silent vanish
          if (sh.finished && !sh.zero && sh.n === 4 && !r.ag.results[rk] && !r.ag.byGame.some(b => b.key === rk)) out.silent.push(lab); }
      });
    });
    out.keys = keys; out.shapes = shapes.length; return out;
  });
  const fails = R.fails.slice(); console.log('games', R.keys.length, 'shapes', R.shapes, 'runs', R.n);
  if (VERB) Object.keys(R.perGame).forEach(k => console.log('  ', k, JSON.stringify(R.perGame[k])));
  if (R.silent.length) console.log('SILENT (no result, finished staked 4p):', R.silent.join(' | '));
  const uniq = {}; fails.forEach(f => { const k = f.replace(/ \d+p\/.*?(?= |$)/, ' <shape>').replace(/[-\d.]+/g, '#').slice(0, 140); (uniq[k] = uniq[k] || []).push(f); });
  Object.keys(uniq).forEach(k => { console.log('  FAIL x' + uniq[k].length + '  ' + uniq[k][0].slice(0, 400)); });
  errs.forEach(e => console.log('  PAGEERROR ' + e));
  console.log(fails.length || errs.length ? 'FAILED (' + fails.length + ' problems)' : 'ALL ' + R.n + ' RUNS PASSED');
  await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
