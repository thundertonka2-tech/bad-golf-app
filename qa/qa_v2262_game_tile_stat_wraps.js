// qa_v2262_game_tile_stat_wraps.js -- v2262 (Tyler 12/12: "The text is running off the screen here on mobile"): on a game
// tile row the stat ("2 greenies · #4, 8") wraps instead of pushing the units past the tile's edge in a narrow sheet.
//   node qa_v2262_game_tile_stat_wraps.js golf-app.html [shot.jpg]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const W of [390, 320]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    const R = await p.evaluate((W) => {
      const rows = [['Tyler OConnor', '2 greenies · #4, 8', '+35', 'positive'], ['Gregory Jackson', '1 greenie · #17', '+10', 'positive'], ['Kevin Wells', '0 greenies', '-15', 'negative'], ['Christopher Vandersloot', '3 greenies · #4, 8, 12', '+120', 'positive'], ['Al', '4 skins', '+1', 'positive']];
      // the sheet in the screenshot: a modal card inside a card, about 80px narrower than the phone
      const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:var(--bg-surface,#fff);padding:14px;width:' + (W - 80) + 'px;box-sizing:border-box';
      host.innerHTML = '<div class="bg-et-list"><div class="bg-et-grp" id="qa-grp"><div class="bg-et-ghd">P3/Greenie (your group)</div>' + rows.map(r => '<div class="bg-et-row">' + bgAvCircleHtml({ id: r[0], name: r[0] }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', null, false) + '<span class="bg-et-nm">' + r[0] + '</span> <span class="bg-et-stat">' + r[1] + '</span><span class="rt-bd-money bg-et-amt ' + r[3] + '">' + r[2] + '</span></div>').join('') + '</div></div>';
      document.body.appendChild(host);
      const grp = host.querySelector('#qa-grp'), gr = grp.getBoundingClientRect();
      return [...grp.querySelectorAll('.bg-et-row')].map(row => { const a = row.querySelector('.bg-et-amt').getBoundingClientRect(), s = row.querySelector('.bg-et-stat').getBoundingClientRect(), nm = row.querySelector('.bg-et-nm').getBoundingClientRect();
        return { name: row.querySelector('.bg-et-nm').textContent, amtRight: Math.round(a.right), edge: Math.round(gr.right), statH: Math.round(s.height), overlap: s.left < nm.right - 1 || a.left < s.right - 1, rowOver: row.scrollWidth - row.clientWidth }; });
    }, W);
    R.forEach(r => { ok(r.amtRight <= r.edge + 1 && r.rowOver <= 0, W + ' ' + r.name + ': the units stay inside the tile', r); ok(!r.overlap, W + ' ' + r.name + ': name, stat and units do not overlap', r); });
    ok(R[4].statH <= 20 && (W < 390 || R[2].statH <= 20), W + ' a short stat is still one line', [R[2], R[4]]);
    ok(!errs.length, W + ' no page errors', errs);
    if (process.argv[3] && W === 390) await p.screenshot({ path: process.argv[3], type: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 390, height: 420 } });
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2262_game_tile_stat_wraps ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
