// qa/qa_v2148_stats_badges_off.js -- Tyler 12/02: "lets get rid of this from the stats tab" (Bad Golf Badges card).
// The Stats card stays hidden; the Badges tab still renders.   node qa/qa_v2148_stats_badges_off.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const R = await p.evaluate(async () => {
    window._bgStatsIsMe = true;
    const el = document.getElementById('stats-badges-card'); el.style.display = ''; el.innerHTML = 'x';
    await bgRenderBadgesCard('stats');
    try { switchTab('badges'); } catch (e) {} await new Promise(r => setTimeout(r, 1500));
    const bb = document.getElementById('badges-body');
    return { shown: getComputedStyle(el).display !== 'none', html: el.innerHTML, tab: bb ? bb.innerText.length : 0 };
  });
  ok(!R.shown && R.html === '', 'A stats badges card hidden and empty', R);
  ok(R.tab > 20, 'B Badges tab still renders', R);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
