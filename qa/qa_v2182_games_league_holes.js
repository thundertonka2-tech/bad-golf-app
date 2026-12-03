// qa/qa_v2182_games_league_holes.js -- v2182 Tyler decision Q40: a league night saves its hole count outright (18 or 9).
// The round object in lgLaunchWeekRound is checked as written: its LAST `holes:` key (the one JavaScript keeps) is evaluated
// for an 18- and a 9-hole night, and the game's own roundHoles() agrees.   node qa/qa_v2182_games_league_holes.js golf-app.html
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
  for (const f of [FILE, path.join(path.dirname(FILE), 'www/index.html')]) {
    if (!fs.existsSync(f)) continue;
    const src = fs.readFileSync(f, 'utf8'); const tag = path.basename(f);
    const i0 = src.indexOf('async function lgLaunchWeekRound('); ok(i0 > 0, tag + ' lgLaunchWeekRound found'); if (i0 < 0) continue;
    const i1 = src.indexOf('lbKey: bgLbMintKey()', i0); const body = src.slice(i0, i1);
    const keys = [...body.matchAll(/\n\s*holes:\s*([^,\n]+),/g)].map(m => m[1].trim());
    ok(keys.length >= 1, tag + ' the round object has a holes key', keys);
    const last = keys[keys.length - 1];
    const val = h => { try { return Function('holes', 'return (' + last + ');')(h); } catch (e) { return 'ERR ' + e; } };
    ok(val(18) === 18, tag + ' an 18-hole league night saves holes: 18', [last, val(18)]);
    ok(val(9) === 9, tag + ' a 9-hole league night saves holes: 9', [last, val(9)]);
    ok(!/undefined/.test(last), tag + ' never saved without a hole count', last);
  }
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  const R = await p.evaluate(() => {
    const P18 = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
    return { r18: roundHoles({ holes: 18, pars: P18, hcpRules: {} }), r9: roundHoles({ holes: 9, pars: P18.slice(0, 9), hcpRules: {} }), r9in18: roundHoles({ holes: 9, pars: P18, hcpRules: {} }) };
  });
  ok(R.r18 === 18 && R.r9 === 9 && R.r9in18 === 9, 'roundHoles reads the explicit count (18 stays 18, 9 stays 9)', R);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
