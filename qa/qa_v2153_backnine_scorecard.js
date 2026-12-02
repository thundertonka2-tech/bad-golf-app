// qa/qa_v2153_backnine_scorecard.js -- Tyler 12/02: a Back 9 round's tile scorecard showed holes 10-18 with no par
// and no scores. The round stores its nine from index 0; the card must read them and label them 10-18.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const R = await p.evaluate(() => {
    const mk = (mode, n9) => ({ code: 'QA' + mode, course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', holes: n9 ? 9 : 18, nineMode: mode,
      pars: n9 ? [4,4,3,4,5,4,5,3,4] : [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: n9 ? [4,5,9,7,6,3,2,8,1] : [3,7,15,17,11,1,9,13,5,4,10,18,14,8,6,2,16,12],
      players: [{ id: 'a', name: 'Tyler OConnor', hcp: 4 }, { id: 'b', name: 'Apple Test', hcp: 10 }],
      scores: { a: [4, 4].concat(new Array(16).fill(null)), b: [4, 5].concat(new Array(16).fill(null)) }, games: {} });
    const read = (g) => {
      const M = bgScStandModel(g); _bgScStand.open = { a: true };
      const host = document.createElement('div'); host.innerHTML = bgScStandHtml(g, M); document.body.appendChild(host);
      const nine = host.querySelector('.bg-ss-card.bg-ss-open .bg-ss-nine');
      const T = sel => [...nine.querySelectorAll(sel)].map(x => x.textContent.trim());
      const out = { holes: T('.bg-ss-line-h .bg-ss-hn'), pars: T('.bg-ss-pr'), scores: T('.bg-ss-mark'), thru: M.rows.find(r => r.id === 'a').thru, sub: host.querySelector('.bg-ss-card .bg-ss-sub').textContent };
      host.remove(); return out;
    };
    return { back: read(mk('back9', true)), front: read(mk('front9', true)), full: read(mk('all18', false)) };
  });
  ok(R.back.holes.slice(0, 9).join() === '10,11,12,13,14,15,16,17,18' && R.back.holes[9] === 'IN', 'A back 9: labelled 10-18 + IN', R.back.holes);
  ok(R.back.pars.slice(0, 3).join() === '4,4,3' && R.back.scores.slice(0, 3).join() === '4,4,–' && R.back.thru === 2, 'B back 9: pars and the two scores show (10 and 11)', R.back);
  ok(R.front.holes.slice(0, 9).join() === '1,2,3,4,5,6,7,8,9' && R.front.scores.slice(0, 2).join() === '4,4', 'C front 9 unchanged', R.front);
  ok(R.full.holes[0] === '1' && R.full.scores.slice(0, 2).join() === '4,4', 'D 18-hole round unchanged', R.full);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
