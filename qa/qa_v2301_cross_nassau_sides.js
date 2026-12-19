// qa/qa_v2301_cross_nassau_sides.js -- Tyler 12/19: the cross Nassau result card says who won the front, back and overall.
//   node qa/qa_v2301_cross_nassau_sides.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const c = await b.newContext(); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => {
    const pay = {
      byGame: [{ key: 'Cross-group games', items: [
        { label: 'Nassau: Gregory, Steve, Tyler', people: [{ key: 'g', first: 'Gregory' }, { key: 's', first: 'Steve' }, { key: 't', first: 'Tyler' }], money: { g: -20, s: 40, t: -20 } },
        { label: 'Nassau: Kevin vs Rolo', people: [{ key: 'k', first: 'Kevin' }, { key: 'r', first: 'Rolo' }], money: { k: 10, r: -10 } } ] }],
      cross: {
        nassauGroups: [{ players: [{ key: 'g' }, { key: 's' }, { key: 't' }], segments: [
          { name: 'Front', winners: ['s', 't'], settled: true, carry: 0 }, { name: 'Back', winners: ['s'], winnerFirst: 'Steve', settled: true }, { name: 'Total', winners: ['s'], winnerFirst: 'Steve', settled: true }] }],
        nassaus: [{ aKey: 'k', bKey: 'r', segments: [
          { name: 'Front', winnerFirst: 'Kevin', settled: true }, { name: 'Back', winnerFirst: null, settled: true }, { name: 'Total', winnerFirst: 'Kevin', settled: true }] }]
      }
    };
    const rows = bgPotRowsForCross(pay);
    const d = document.createElement('div'); d.innerHTML = _bgPotTableHtml(rows, 'x'); document.body.appendChild(d);
    return { sides: rows.map(r => r.sides), shown: !!d.querySelector('.bg-pot-sides') && d.querySelector('.bg-pot-sides').closest('details') === null };
  });
  const fails = []; let n = 0; const ok = (cnd, name, d) => { n++; if (!cnd) fails.push(name + '   ' + JSON.stringify(d)); };
  ok(R.sides[0] === 'Front tied: Steve & Tyler · Back Steve · Overall Steve', '3-player Nassau lists every side, ties by name', R.sides[0]);
  ok(R.sides[1] === 'Front Kevin · Back tied · Overall Kevin', 'one on one Nassau lists every side', R.sides[1]);
  ok(R.shown, 'the sides show on the card, not folded into Details', R.shown);
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
