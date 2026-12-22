// qa_v2345_ride_tiles.js -- event page Schedule + trip plan: vans as tiles with player bubbles, there and back in one tile.
//   node qa/qa_v2345_ride_tiles.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3]; const b = await chromium.launch(); const bad = []; let n = 0;
  const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 500)); };
  for (const [W, dark] of [[390, true], [320, false], [1000, true]]) {
    const c = await b.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: SHOT ? 2 : 1, isMobile: W < 600, hasTouch: W < 600 }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + FILE); await p.waitForTimeout(2200);
    const R = await p.evaluate(dark => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark'); document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); localStorage.setItem('golf:me-name', 'Casey Rivers');
      const A = ['Casey Rivers', 'Jordan Blake', 'Riley Chen', 'Drew Parker', 'Sam Turner', 'Alex Morgan', 'Chris Lane'], B = ['Pat Quinn', 'Maximilian Featherstonehaugh', 'Lee Ortiz', 'Kim Nash', 'Ty Webb', 'Bo Reed', 'Al Dunn'], v = (t, title, dir, outing, driver, nick, riders, groups, venue) => ({ day: 1, time: t, title, dir, outing, driver, driverName: nick, riders, groups: groups || [], seats: 8, venue: venue || null });
      const vans = [v('00:30', 'Van 1', 'from', 'dinner', 'Bo Reed', null, A.concat('Bo Reed'), [], 'The Deuce'), v('00:30', 'Van 2', 'from', 'dinner', 'Drew Parker', null, B, [], 'The Deuce'), v('08:09', 'Van 1', 'to', 'golf', 'Hoon Kim', 'D-Tile', A, [1, 2]), v('08:31', 'Van 2', 'to', 'golf', 'Will Holt', 'Boo', B, [3, 4]), v('14:20', 'Van 1', 'from', 'golf', 'Hoon Kim', 'D-Tile', A, [1, 2]), v('14:42', 'Van 2', 'from', 'golf', 'Will Holt', 'Boo', B.slice(0, 4), [3, 4]), v('18:30', 'Van 1', 'to', 'dinner', 'Bo Reed', null, A, [], 'The Deuce'), v('18:30', 'Van 2', 'to', 'dinner', 'Drew Parker', null, B, [], 'The Deuce')];
      const h = document.createElement('div'); h.id = 'bgevp'; h.style.cssText = 'position:absolute;left:0;top:0;width:100%;min-height:100%;z-index:99999;padding:12px;box-sizing:border-box;background:var(--bg-bg,#0f1722)'; document.body.appendChild(h);
      h.innerHTML = bgEvpScheduleHtml({ num_days: 1, settings: {}, game_settings: {}, players: [], rounds: [], vans, days: [{ day: 1, date: '2027-04-16', course: 'Cedar Ridge', format: 'stroke', groups: [] }] }, x => x);
      const T = [...h.querySelectorAll('.bgrt-v')], f = t => [...t.querySelectorAll('.bgrt-fn')].map(x => x.textContent);
      return { outs: [...h.querySelectorAll('.bgrt-oh')].map(x => x.textContent), n: T.length, times: T.map(t => [...t.querySelectorAll('.bgrt-tm')].map(x => x.textContent).join('/')), f0: f(T[0]), mix: T[1].querySelectorAll('.bgrt-bk').length, one: T[0].querySelectorAll('.bgrt-bk').length, mine: T.map(t => t.classList.contains('is-mine')), dinner: f(T[2]), dinner2: f(T[3]),
        avs: h.querySelectorAll('.bgrt-av').length === h.querySelectorAll('.bgrt-f').length, imgs: [...h.querySelectorAll('.bgrt-oh img,.bgrt-h img')].map(i => i.getAttribute('src')), over: document.documentElement.scrollWidth > innerWidth + 1 || T.some(t => t.scrollWidth > t.clientWidth + 1), hd: T.some(t => { const a = t.querySelector('.bgrt-n').getBoundingClientRect(), z = t.querySelector('.bgrt-tms').getBoundingClientRect(); return a.right > z.left + 1 || a.width < 40 || t.querySelector('.bgrt-n').scrollWidth > t.querySelector('.bgrt-n').clientWidth + 1; }), words: h.innerText.split(/\s+/).length };
    }, dark);
    ok(R.outs.join('|') === 'Golf|DinnerThe Deuce', W + ' golf first, dinner after; 12:30 AM stays with dinner', R.outs); ok(R.n === 4 && R.times[0] === 'Leaves8:09 AM/Returns2:20 PM' && R.times[2] === 'Leaves6:30 PM/Returns12:30 AM', W + ' there and back in one tile', R.times);
    ok(R.f0.length === 8 && R.f0[0] === 'D-Tile' && R.f0.includes('Casey R') && !R.one, W + ' driver first, then riders, once', R.f0); ok(R.mix === 1, W + ' a different ride back is listed', R.mix); ok(R.mine[0] && !R.mine[1] && R.mine[2] && !R.mine[3], W + ' my van stands out', R.mine);
    ok(R.dinner.filter(x => x === 'Bo R').length === 1 && !R.dinner.includes('Drew P') && !R.dinner2.includes('Bo R'), W + ' a driver is not a rider too', [R.dinner, R.dinner2]); ok(R.avs && R.imgs.every(x => require('fs').existsSync(path.join(path.dirname(FILE), x))), W + ' bubbles and app icons', R.imgs); ok(!R.over && !R.hd, W + ' fits', R); ok(!errs.length, W + ' no errors', errs);
    if (SHOT) await p.screenshot({ path: SHOT + '/rides_' + W + '.png', fullPage: true, clip: { x: 0, y: 0, width: W, height: W > 600 ? 900 : 1500 } }); await c.close();
  }
  await b.close(); bad.forEach(x => console.log('  x', x)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
