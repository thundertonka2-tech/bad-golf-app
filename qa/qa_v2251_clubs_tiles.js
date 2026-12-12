// qa/qa_v2251_clubs_tiles.js -- UPDATED for v2263 (Tyler #12: one "more" button opens Move up / Move down / Remove).
// qa/qa_v2251_clubs_tiles.js -- Tyler 12/07: My clubs "looks pretty dated ... tiles for each club?". One tile per club:
// in-bag switch, editable name, up/down/remove icons, big yardage inputs, range bar. Everything still saves the same.
//   node qa/qa_v2251_clubs_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const [W, dark] of [[390, false], [320, true], [800, false]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: W < 700, hasTouch: W < 700 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2200); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem(KEY_MY_CLUBS, JSON.stringify([{ label: 'Driver', min: 250, max: 280, brand: 'Ping', type: 'Driver' }, { label: '3W', min: 220, max: 245 }, { label: '7i', min: 150, max: 162 }, { label: 'PW', min: null, max: null }, { label: 'LW (58°)', min: 70, max: 90, inBag: false }]));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      switchTab('clubs'); await new Promise(r => setTimeout(r, 900));
    }, dark);
    const R = await p.evaluate(() => {
      const list = document.getElementById('clubs-list'); const rows = [...list.querySelectorAll('.club-row')];
      const lr = list.getBoundingClientRect();
      const bad = rows.flatMap(r => [...r.querySelectorAll('input, button, .bg-ct-out')]).filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > lr.right + 1 || q.left < lr.left - 1); }).length;
      const cs = getComputedStyle(rows[0]);
      return { n: rows.length, tiles: rows.every(r => r.classList.contains('bg-ct')), radius: cs.borderRadius, names: rows.map(r => r.querySelector('.club-label').value),
        bars: rows.map(r => { const i = r.querySelector('.bg-ct-bar i'); return { w: parseFloat(i.style.width) || 0, ph: i.classList.contains('bg-ct-ph') }; }),
        out: rows.map(r => getComputedStyle(r.querySelector('.bg-ct-out')).display !== 'none'), cols: getComputedStyle(list).gridTemplateColumns.split(' ').length,
        oneLine: rows.every(r => { const h = r.querySelector('.bg-ct-hd'); return h.getBoundingClientRect().height < 56; }),
        toggle: document.getElementById('btn-club-details').textContent, bad, over: document.documentElement.scrollWidth > innerWidth,
        tool: Math.min(...rows.flatMap(r => [...r.querySelectorAll('.bg-ct-tool')]).map(e => e.getBoundingClientRect().height)), num: Math.min(...rows.map(r => r.querySelector('.club-min').getBoundingClientRect().height)) };
    });
    ok(R.n === 5 && R.tiles && parseFloat(R.radius) >= 12, tag + ': one tile per club, rounded', R);
    ok(R.names.join('|') === 'Driver|3W|7i|PW|LW (58°)', tag + ': names in bag order', R.names);
    ok(R.bars[0].w > R.bars[2].w * 0 && R.bars[0].w > 0 && !R.bars[0].ph && R.bars[3].ph && R.bars[3].w > 0, tag + ': range bars drawn; an unfilled club shows its placeholder range faint', R.bars);
    ok(R.out.join() === (W < 375 ? 'false,false,false,false,false' : 'false,false,false,false,true'), tag + (W < 375 ? ': out-of-bag club just dims on a small phone (no room for the pill)' : ': the club out of the bag says so'), R.out);
    ok(R.oneLine && R.bad === 0 && !R.over, tag + ': each tile header on one line, nothing off the list, no sideways scroll', R);
    ok(R.cols === (W >= 680 ? 2 : 1), tag + ': ' + (W >= 680 ? 'two columns on a wide screen' : 'one column on a phone'), R.cols);
    ok(!/[\u{1F300}-\u{1FAFF}]/u.test(R.toggle) && R.num >= 44, tag + ': no emoji on the toggle, yardage boxes thumb-sized', R);
    await p.screenshot({ path: '/tmp/v2251_clubs_' + W + '.png', fullPage: false });
    // edit: 7i max 165, move PW up, toggle 3W out, remove LW, rename Driver -> "Driver 10.5"
    await p.locator('#clubs-list .club-row').nth(2).locator('.club-max').fill('165');
    await p.locator('#clubs-list .club-row').nth(3).locator('.club-more').click(); await p.waitForTimeout(450);   // v2263 (Tyler #12): the three actions sit behind one "more" button
    await p.locator('#clubs-list .club-row').nth(3).locator('.club-up').click(); await p.waitForTimeout(450);
    await p.locator('#clubs-list .club-row').nth(1).locator('.bg-ct-bag').click();
    await p.locator('#clubs-list .club-row').nth(4).locator('.club-more').click(); await p.waitForTimeout(450);
    await p.locator('#clubs-list .club-row').nth(4).locator('.club-remove').click();
    await p.locator('#clubs-list .club-row').nth(0).locator('.club-label').fill('Driver 10.5');
    await p.waitForTimeout(900);
    const S = await p.evaluate(() => { const c = JSON.parse(localStorage.getItem(KEY_MY_CLUBS) || '[]'); return c.map(x => [x.label, x.min, x.max, x.inBag, x.brand || ''].join(':')); });
    ok(S.join('|') === 'Driver 10.5:250:280:true:Ping|3W:220:245:false:|PW:::true:|7i:150:165:true:', tag + ': edits save the same as before (range, order, in/out, remove, rename, brand kept)', S);
    // ---- My shots: tiles ----
    const SH = await p.evaluate(async () => {
      const now = Date.now();
      window._myShots = [{ yards: 268, club: 'Driver 10.5', course: 'Buffalo Creek Golf Club', date: now - 864e5, windMph: 9, windDir: 'N', tempF: 52, latY: 4, longY: -6 },
        { yards: 158, club: '7i', course: 'Buffalo Creek Golf Club', date: now }, { yards: 241, club: '3W', course: 'Very Long Country Club Name That Wraps Somewhere', date: now }];
      localStorage.setItem(KEY_MY_SHOTS, JSON.stringify(window._myShots));
      const d = document.getElementById('shots-details'); d.style.display = ''; d.open = true; renderMyShots();
      await new Promise(r => setTimeout(r, 200));
      const host = document.getElementById('shots-list'); const hr = host.getBoundingClientRect();
      const rows = [...host.querySelectorAll('.shot-row.bg-sh')];
      return { n: rows.length, sum: [...host.querySelectorAll('.bg-sh-sum b')].map(e => e.textContent).join('|'), yd: rows.map(r => r.querySelector('.bg-sh-yd b').textContent).join('|'),
        chips: [...rows[0].querySelectorAll('.bg-sh-chips span')].map(e => e.textContent), bad: [...host.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.right > hr.right + 1; }).length,
        del: rows[0].querySelector('.shot-del').getBoundingClientRect().height };
    });
    ok(SH.n === 3 && SH.sum === '3|3|268' && SH.yd === '268|158|241', tag + ': My shots as tiles with a 3-number summary (shots, clubs, longest)', SH);
    ok(SH.chips.length === 4 && /mph N/.test(SH.chips[1]) && SH.chips[2] === '52°' && /right/.test(SH.chips[3]) && SH.bad === 0, tag + ': date, wind, temp and the miss as chips; nothing off the card', SH);
    await p.evaluate(() => document.getElementById('shots-details').scrollIntoView());
    await p.screenshot({ path: '/tmp/v2251_shots_' + W + '.png' });
    await p.locator('#shots-list .shot-del').nth(1).click(); await p.waitForTimeout(300);
    const SH2 = await p.evaluate(() => JSON.parse(localStorage.getItem(KEY_MY_SHOTS) || '[]').map(x => x.club).join('|'));
    ok(SH2 === 'Driver 10.5|3W', tag + ': × removes that one shot', SH2);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2251_clubs_tiles on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2251_clubs_tiles on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
