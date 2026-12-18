// qa/qa_v2296_gps_scorecard_header.js -- real Chromium at phone widths.
// Tyler 12/17 screenshot: on the GPS scorecard sheet the − / + / ✕ buttons were off centre and covered "Scorecard".
// Checks: nothing in the header overlaps, the title is whole and centred on the sheet, every button is a 44px target.
//   node qa/qa_v2296_gps_scorecard_header.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const W of [320, 360, 390, 430]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    await ctx.route(/supabase\.co|jsdelivr/, r => r.abort());
    const p = await ctx.newPage();
    await p.goto('file://' + FILE); await p.waitForTimeout(1500);
    const R = await p.evaluate(() => {
      const ov = document.getElementById('gps-overlay'); ov.classList.add('open', 'viewing'); ov.style.display = 'block';
      const pn = document.getElementById('gps-scorecard-panel'); pn.style.display = 'block'; pn.classList.add('is-open');
      const r = id => { const e = document.getElementById(id); const x = e.getBoundingClientRect(); return { l: x.left, r: x.right, w: x.width, h: x.height, t: x.top }; };
      const h3 = pn.querySelector('.gps-sc-headrow h3'), hr = h3.getBoundingClientRect(), pr = pn.getBoundingClientRect();
      const rg = document.createRange(); rg.selectNodeContents(h3); const tr = rg.getBoundingClientRect();
      return { out: r('gps-sc-zoom-out'), in: r('gps-sc-zoom-in'), x: r('gps-scorecard-close-top'), title: { l: tr.left, r: tr.right, full: h3.scrollWidth <= h3.clientWidth + 1 }, mid: (pr.left + pr.right) / 2, tmid: (hr.left + hr.right) / 2, pl: pr.left, pr: pr.right };
    });
    const tag = W + 'px';
    ok(R.in.r <= R.title.l - 2 && R.x.l >= R.title.r + 2, tag + ' no button covers the title', R);
    ok(R.title.full, tag + ' "Scorecard" shows whole', R.title);
    ok(Math.abs(R.tmid - R.mid) <= 1.5, tag + ' title centred on the sheet', [R.tmid, R.mid]);
    ok([R.out, R.in, R.x].every(q => q.w >= 44 && q.h >= 44), tag + ' every header button is a 44px target', [R.out, R.in, R.x]);
    ok(Math.abs((R.out.l - R.pl) - (R.pr - R.x.r)) <= 1.5, tag + ' − sits as far from the left edge as ✕ from the right', [R.out.l - R.pl, R.pr - R.x.r]);
    ok(Math.abs(R.out.t - R.x.t) <= 1, tag + ' all three on one line', [R.out.t, R.in.t, R.x.t]);
    if (W === 320) await p.locator('#gps-scorecard-panel').screenshot({ path: '/tmp/v2296_header.png', clip: undefined }).catch(() => {});
    await ctx.close();
  }
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
