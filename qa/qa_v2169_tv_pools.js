// qa/qa_v2169_tv_pools.js -- Tyler 12/2: the TV board shows the event pools and where everyone stands, scores beside.
// Uses Bad Golf Wednesday 12/2's real cards (qa/fixtures/badwed_1202_event.json).   node qa/qa_v2169_tv_pools.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, H, mob] of [[1920, 1080, false], [1280, 720, false], [390, 844, true]]) {
    const tag = W + 'x' + H;
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: mob, hasTouch: mob }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.evaluate((EV) => { _bgTvLoad = async () => JSON.parse(JSON.stringify(EV)); }, EV);
    await p.evaluate(() => bgTvOpen({ tid: 'qa', key: 'k' })); await p.waitForTimeout(500);
    const R = await p.evaluate(() => {
      const el = document.getElementById('bgtv'); const rr = e => e.getBoundingClientRect();
      const pools = [...el.querySelectorAll('.bgtv-pool')].map(x => ({ t: x.querySelector('.t').textContent, w: (x.querySelector('.w') || x).textContent, d: (x.querySelector('.d') || {}).textContent || '' }));
      const cols = [...el.querySelectorAll('.bgtv-col')].map(c => ({ title: (c.querySelector('.bgtv-coltitle') || {}).textContent || '', rows: [...c.querySelectorAll('.bgtv-row')].map(r => r.innerText.replace(/\s+/g, ' ')) }));
      const all = [...el.querySelectorAll('.bgtv-pool, .bgtv-col')];
      return { pools, cols, inside: all.every(x => rr(x).right <= innerWidth + 0.5 && rr(x).left >= -0.5), sx: el.scrollWidth > el.clientWidth + 1,
        poolsAbove: (() => { const a = el.querySelector('.bgtv-pools'), c = el.querySelector('.bgtv-cols'); return !!(a && c && rr(a).bottom <= rr(c).top + 1); })() };
    });
    const q = R.cols.find(c => /Quota pool/.test(c.title)), sc = R.cols.find(c => /net to par/i.test(c.title));
    ok(R.pools.length >= 1 && !R.pools.some(x => /quota/i.test(x.t)) && R.pools.some(x => x.t === 'CTP' && /#8Tyler OConnor/.test(x.w) && /#17Tim Payne/.test(x.w)), tag + ' pool cards: one CTP card with each hole, Quota not repeated', R.pools);
    ok(q && q.rows.length === 9 && /^T1 /.test(q.rows[0]) && /\+25/.test(q.rows[0]) && /Robert Homan/.test(q.rows.join('|')), tag + ' Quota standings column: 9 players, T1 +25, Robert in', q);
    ok(sc && sc.rows.length === 9, tag + ' scores column still there', sc && sc.title);
    ok(R.poolsAbove && R.inside && !R.sx, tag + ' pools on top, nothing off screen', R);
    ok(!errs.length, tag + ' no page errors', errs);
    await p.screenshot({ path: SHOT + '/v2169_tv_' + tag + '.png', fullPage: mob });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2169 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
