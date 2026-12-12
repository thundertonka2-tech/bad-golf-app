// qa_v2263_my_clubs_more_button.js -- round 09 (Tyler's decision #12).
// My clubs: each club tile has ONE 44px "more" button; it opens a small menu with Move up / Move down / Remove club
// (44px rows, names written out). Before: three 30-34px icon buttons 2px apart. Reordering, removing and saving work
// exactly as before (the same buttons with the same handlers now live in the menu).
//   node qa_v2263_my_clubs_more_button.js golf-app.html        (QA_SHOTS=dir saves a picture)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2200); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem(KEY_MY_CLUBS, JSON.stringify([{ label: 'Driver', min: 250, max: 280, brand: 'Ping', type: 'Driver' }, { label: '3W', min: 220, max: 245 }, { label: '7i', min: 150, max: 162 }, { label: 'PW', min: 110, max: 125 }, { label: 'LW (58°)', min: 70, max: 90, inBag: false }]));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      switchTab('clubs'); await new Promise(r => setTimeout(r, 900));
    }, dark);
    const names = () => p.evaluate(() => [...document.querySelectorAll('#clubs-list .club-row .club-label')].map(i => i.value).join('|'));
    const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem(KEY_MY_CLUBS) || '[]').map(x => [x.label, x.min, x.max, x.inBag, x.brand || ''].join(':')).join('|'));
    const A = await p.evaluate(() => {
      const rows = [...document.querySelectorAll('#clubs-list .club-row')];
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const tools = rows.map(r => [...r.querySelectorAll('.bg-ct-tools button')].filter(vis).map(bn => { const q = bn.getBoundingClientRect(); return { cls: bn.classList.contains('club-more') ? 'more' : 'other', w: Math.round(q.width), h: Math.round(q.height), label: bn.getAttribute('aria-label') }; }));
      const hd = rows.map(r => Math.round(r.querySelector('.bg-ct-hd').getBoundingClientRect().height));
      return { n: rows.length, tools, hd, over: document.documentElement.scrollWidth > innerWidth + 1, emoji: rows.some(r => /[\u{1F300}-\u{1FAFF}]/u.test(r.querySelector('.bg-ct-tools').textContent)) };
    });
    ok(A.n === 5 && A.tools.every(t => t.length === 1 && t[0].cls === 'more'), tag + ' each club tile shows exactly one button on the right: "more"', A.tools);
    ok(A.tools.every(t => t[0] && t[0].w >= 44 && t[0].h >= 44 && t[0].label === 'More'), tag + ' the "more" button is 44 x 44', A.tools.map(t => t[0]));
    ok(A.hd.every(h => h < 56) && !A.over && !A.emoji, tag + ' tile header still one line, nothing sideways, no emoji', A);
    if (!(await p.locator('#clubs-list .club-more').count())) {   // the old build: nothing more to try
      ok(false, tag + ' there is no "more" button to open');
      if (SHOT && W === 390) { await p.evaluate(() => { const r = document.querySelectorAll('#clubs-list .club-row')[0]; r.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); }); await p.waitForTimeout(150); await p.screenshot({ path: path.join(SHOT, 'my_clubs_more_390.jpg'), type: 'jpeg', quality: 80 }); }
      await ctx.close(); continue;
    }
    // open the menu on the 3rd club
    await p.locator('#clubs-list .club-row').nth(2).locator('.club-more').tap();
    await p.waitForTimeout(450);   // the app ignores a second tap inside ~300 ms (its double-tap guard), so the test taps like a person
    const M = await p.evaluate(() => {
      const row = document.querySelectorAll('#clubs-list .club-row')[2]; const m = row.querySelector('.bg-ct-menu'); const q = m.getBoundingClientRect();
      const items = [...m.querySelectorAll('button')].map(bn => { const r = bn.getBoundingClientRect(); return { t: bn.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), dis: bn.disabled, top: Math.round(r.top) }; });
      const hit = (() => { const bn = m.querySelector('.club-up'); const r = bn.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && e.closest('.club-up') === bn); })();
      return { open: !m.hidden, exp: row.querySelector('.club-more').getAttribute('aria-expanded'), items, left: q.left, right: q.right, vw: innerWidth, bottom: q.bottom, vh: innerHeight, hit, openCount: [...document.querySelectorAll('#clubs-list .bg-ct-menu')].filter(x => !x.hidden).length };
    });
    ok(M.open && M.exp === 'true' && M.openCount === 1, tag + ' tapping "more" opens that club\'s menu', M);
    ok(M.items.map(i => i.t).join('|') === 'Move up|Move down|Remove club', tag + ' the menu lists Move up, Move down, Remove club', M.items);
    ok(M.items.every(i => i.h >= 44 && i.w >= 150), tag + ' each action is a 44px row', M.items);
    ok(M.items.every((i, k, a) => k === 0 || i.top >= a[k - 1].top + a[k - 1].h), tag + ' the actions do not overlap (Remove is not beside Move down)', M.items);
    ok(M.left >= 0 && M.right <= M.vw + 0.5 && M.hit, tag + ' the menu is on screen and its buttons can be tapped', M);
    // Move up twice: the menu stays open, the order changes, it saves
    await p.locator('#clubs-list .club-row').nth(2).locator('.club-up').tap(); await p.waitForTimeout(450);
    ok(await names() === 'Driver|7i|3W|PW|LW (58°)', tag + ' Move up moves the club up one', await names());
    const stillOpen = await p.evaluate(() => { const row = document.querySelectorAll('#clubs-list .club-row')[1]; return !row.querySelector('.bg-ct-menu').hidden; });
    ok(stillOpen, tag + ' the menu stays open after a move (it moved with the club)');
    await p.locator('#clubs-list .club-row').nth(1).locator('.club-up').tap(); await p.waitForTimeout(450);
    ok(await names() === '7i|Driver|3W|PW|LW (58°)', tag + ' again: now first', await names());
    const D = await p.evaluate(() => { const row = document.querySelectorAll('#clubs-list .club-row')[0]; return { up: row.querySelector('.club-up').disabled, dn: row.querySelector('.club-down').disabled }; });
    ok(D.up === true && D.dn === false, tag + ' on the first club "Move up" is greyed out', D);
    await p.locator('#clubs-list .club-row').nth(0).locator('.club-down').tap(); await p.waitForTimeout(450);
    ok(await names() === 'Driver|7i|3W|PW|LW (58°)', tag + ' Move down moves it back down', await names());
    // a tap elsewhere closes it
    await p.locator('#clubs-list .club-row').nth(3).locator('.club-min').tap(); await p.waitForTimeout(450);
    ok(await p.evaluate(() => [...document.querySelectorAll('#clubs-list .bg-ct-menu')].every(x => x.hidden)), tag + ' a tap anywhere else closes the menu');
    // last club: Move down greyed; Remove removes and closes
    await p.locator('#clubs-list .club-row').nth(4).locator('.club-more').tap(); await p.waitForTimeout(450);
    const L = await p.evaluate(() => { const row = document.querySelectorAll('#clubs-list .club-row')[4]; const m = row.querySelector('.bg-ct-menu'); const q = m.getBoundingClientRect(); return { dn: row.querySelector('.club-down').disabled, up: row.querySelector('.club-up').disabled, inView: q.top >= 0 && q.bottom <= innerHeight }; });
    ok(L.dn === true && L.up === false, tag + ' on the last club "Move down" is greyed out', L);
    await p.locator('#clubs-list .club-row').nth(4).locator('.club-remove').tap(); await p.waitForTimeout(900);
    ok(await names() === 'Driver|7i|3W|PW', tag + ' Remove club removes it', await names());
    ok(await p.evaluate(() => [...document.querySelectorAll('#clubs-list .bg-ct-menu')].every(x => x.hidden)), tag + ' and the menu is gone');
    ok(await saved() === 'Driver:250:280:true:Ping|7i:150:162:true:|3W:220:245:true:|PW:110:125:true:', tag + ' the bag is saved in the new order, ranges and brand kept', await saved());
    // Escape / Back closes
    await p.locator('#clubs-list .club-row').nth(1).locator('.club-more').tap(); await p.waitForTimeout(450);
    if (SHOT && W === 390) { await p.evaluate(() => { const r = document.querySelectorAll('#clubs-list .club-row')[0]; r.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); }); await p.waitForTimeout(150); await p.screenshot({ path: path.join(SHOT, 'my_clubs_more_390.jpg'), type: 'jpeg', quality: 80 }); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(120);
    ok(await p.evaluate(() => [...document.querySelectorAll('#clubs-list .bg-ct-menu')].every(x => x.hidden)), tag + ' Escape closes the menu');
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_my_clubs_more_button on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_my_clubs_more_button on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FAILED (crashed) qa_v2263_my_clubs_more_button: ' + String(e).slice(0, 1500)); process.exit(1); });
