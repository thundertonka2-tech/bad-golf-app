// qa/qa_v2297_birdie_bump_net_eagle.js -- Tyler 12/18: on a net Birdie Bump, a net eagle pays the eagle rate.
//   node qa/qa_v2297_birdie_bump_net_eagle.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const c = await b.newContext(); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => {
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const pl = [['A',12],['B',2],['C',18]].map(a => ({ id: a[0], name: a[0], hcp: a[1], rawHcp: a[1], baseHcp: a[1] }));
    const run = (basis, a14) => {
      const sc = {}; pl.forEach(x => { sc[x.id] = pars.map(v => v + 1); }); sc.A[13] = a14;
      const g = { code: 'Q', players: pl, scores: sc, pars, sis, hcpRules: { pct: 100, basis: 'full', holes: 18 },
        games: { birdiePool: { birdie: 3, eagle: 6, hio: 10, birdieBasis: basis, participants: ['A','B','C'] } } };
      const m = calcBirdiePool(g, g.games.birdiePool); return m.money || m;
    };
    return { netEagle: run('net', 4), grossBasis: run('gross', 4), grossEagle: run('gross', 3), netBirdie: run('net', 5) };
  });
  const fails = []; let n = 0; const ok = (cnd, name, d) => { n++; if (!cnd) fails.push(name + '  ' + JSON.stringify(d)); };
  ok(R.netEagle.A === 12 && R.netEagle.B === -6, 'net basis: a 4 on a par 5 with a stroke pays the eagle rate (6 from each)', R.netEagle);
  ok(R.grossBasis.A === 6 && R.grossBasis.B === -3, 'gross basis: the same 4 is a natural birdie (3 from each)', R.grossBasis);
  ok(R.grossEagle.A === 12, 'gross basis: a real eagle still pays the eagle rate', R.grossEagle);
  ok(R.netBirdie.A === 6, 'net basis: a 5 on a par 5 with a stroke is a net birdie (3 from each)', R.netBirdie);
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
