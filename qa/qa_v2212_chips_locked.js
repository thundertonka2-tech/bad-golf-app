// qa/qa_v2212_chips_locked.js -- rounds chips fill the row evenly; Course requests can't slide sideways.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.SHOT;
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const W of [320, 375, 430]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    const R = await p.evaluate(async () => {
      const out = {};
      const bar = document.getElementById('home-rounds-filter'); bar.style.display = 'flex'; let e = bar; while (e && e !== document.body) { if (getComputedStyle(e).display === 'none') e.style.display = 'block'; e = e.parentElement; }
      const cs = [...bar.querySelectorAll('.bg-rt-chip')].map(c => c.getBoundingClientRect()); const br = bar.getBoundingClientRect();
      out.chips = cs.map(r => Math.round(r.width)); out.left = Math.round(cs[0].left - br.left); out.right = Math.round(br.right - cs[cs.length - 1].right);   /* v2293: 3 chips (Live moved to the Live now tiles) */ out.oneRow = cs.every(r => Math.abs(r.top - cs[0].top) < 2);
      out.fit = [...bar.querySelectorAll('.bg-rt-chip')].every(c => c.scrollWidth <= c.clientWidth + 1);
      crFetchAll = async () => [1, 2, 3].map(i => ({ id: 'r' + i, type: 'remap', status: 'rejected', created_at: '2026-11-25', course_name: 'Some Really Long Course Name Golf And Country Club ' + i, requester_name: 'Apple Test Review (no delete)', note: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' }));
      crFetchEmails = async () => ({ r1: 'appreview@simplisticfishing.com', r2: 'appreview@simplisticfishing.com', r3: 'averyveryverylongemailaddress.name@simplisticfishing.com' });
      await openCourseRequestQueue('done'); await new Promise(r => setTimeout(r, 400));
      const ov = document.getElementById('cr-queue-ov');
      out.ovX = getComputedStyle(ov).overflowX; ov.scrollLeft = 200; out.scrollLeft = ov.scrollLeft;
      out.docX = document.documentElement.scrollWidth <= window.innerWidth + 1;
      return out;
    });
    if (SHOT && W === 375) await p.screenshot({ path: SHOT + '/v2212_cr.png' });
    if (SHOT && W === 375) { await p.evaluate(() => document.getElementById('cr-queue-ov').remove()); const el = await p.$('#home-rounds-filter'); await el.screenshot({ path: SHOT + '/v2212_chips.png' }); }
    ok(R.oneRow && R.fit, W + ' chips on one row, words fit', R);
    ok(R.left <= 1 && R.right <= 1, W + ' chips fill the row edge to edge', R);
    ok(R.chips[0] >= 54, W + ' All is a real button', R.chips);
    ok(R.ovX === 'hidden' && R.scrollLeft === 0, W + ' Course requests cannot slide sideways', R);
    ok(errs.length === 0, W + ' no page errors', errs);
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2212_chips_locked ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
