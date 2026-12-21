// qa/qa_v2169_tv_pools.js -- the TV board (Tyler 12/2; rebuilt v2335 12/21: the day's live scorecard with a side window that
// turns by itself through who won what each day; a phone held upright scrolls player tiles, then the pools).
// Uses Bad Golf Wednesday 12/2's real cards (qa/fixtures/badwed_1202_event.json).   node qa/qa_v2169_tv_pools.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, H] of [[1920, 1080], [1280, 720], [844, 390], [390, 844], [320, 693]]) {
    const tag = W + 'x' + H, wide = W > 700;
    const ctx = await b.newContext({ viewport: { width: W, height: H } }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.evaluate((EV) => { _bgTvLoad = async () => JSON.parse(JSON.stringify(EV)); }, EV);
    await p.evaluate(() => bgTvOpen({ tid: 'qa', key: 'k' })); await p.waitForTimeout(600);
    const R = await p.evaluate(() => { const el = document.getElementById('bgtv'), rr = e => e.getBoundingClientRect(); let side = [];
      const dots = Math.max(1, el.querySelectorAll('.bgtv-dots i').length), sl = el.querySelector('.bgtv-slide'); const cut = [];
      if (sl) for (let i = 0; i < dots; i++) { _bgTv.show(i); side.push(sl.innerText.replace(/\s+/g, ' ')); if (sl.firstChild.offsetHeight > sl.clientHeight + 1) cut.push(i); }
      const main = el.querySelector('.bgtv-main'); const t = (sl ? side.join(' | ') : el.querySelector('.bgtv-body').innerText.replace(/\s+/g, ' '));
      return { rows: el.querySelectorAll('.bgtv-row').length, holes: (el.querySelector('.bgtv-row').querySelectorAll('.c b, .bgtv-nine .h:not(.tot) b')).length, t, cut, over: el.scrollWidth - el.clientWidth, mainCut: main ? main.scrollHeight - main.clientHeight : 0, wide: el.classList.contains('wide'),
        order: sl ? true : rr(el.querySelector('.bgtv-tiles')).bottom <= rr(el.querySelector('.bgtv-pools')).top, off: [...el.querySelectorAll('.bgtv-row,.bgtv-pool,.bgtv-col')].filter(x => rr(x).right > innerWidth + 0.5 || rr(x).left < -0.5).length }; });
    ok(R.wide === wide && R.rows === 9 && R.holes >= 9, tag + ' everyone on the board with his holes', R);
    ok(/CTP/.test(R.t) && /#8 (Tyler OConnor)/.test(R.t) && /#17 Tim Payne/.test(R.t), tag + ' CTP: each hole and who has it', R.t);
    ok(/Quota pool/.test(R.t) && /T1 \D+ 45 (units )?0 /.test(R.t), tag + ' Quota standings: four tied first, 45 each (180 pool)', R.t);
    ok(R.order && !R.off && R.over <= 0 && !R.cut.length && R.mainCut <= 1, tag + ' leaderboard first, nothing cut or off screen', R);
    if (wide) { const s0 = await p.evaluate(() => { _bgTvIsWide(); return _bgTv.slide; }); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800); ok(await p.evaluate(() => !document.getElementById('bgtv').classList.contains('wide') && !!document.querySelector('.bgtv-tiles')), tag + ' turned upright: the scrolling board', s0); }
    ok(!errs.length, tag + ' no page errors', errs);
    await p.screenshot({ path: SHOT + '/v2169_tv_' + tag + '.png' });
    await ctx.close();
  }
  // a TV turns the side window by itself
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    const EV2 = JSON.parse(JSON.stringify(EV)); EV2.num_days = 2; EV2.rounds = EV2.rounds.concat(JSON.parse(JSON.stringify(EV2.rounds)).map(r => { const g = r.data || r; g.t2.day = 2; g.code = g.code + 'B'; return r; }));
    await p.evaluate(E => { _bgTvLoad = async () => JSON.parse(JSON.stringify(E)); }, EV2); await p.evaluate(() => bgTvOpen({ tid: 'qa', key: 'k' })); await p.waitForTimeout(600);
    const a = await p.evaluate(() => [document.querySelector('.bgtv-slide').innerText, document.querySelectorAll('.bgtv-dots i').length]); await p.waitForTimeout(12000); const c = await p.evaluate(() => document.querySelector('.bgtv-slide').innerText);
    ok(/^Day 2/.test(a[0]) && a[1] >= 2 && c !== a[0], 'two days: opens on today, turns by itself', [a, c]); await ctx.close(); }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2169 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
