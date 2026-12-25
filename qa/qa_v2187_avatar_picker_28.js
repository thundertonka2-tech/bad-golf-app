// qa/qa_v2187_avatar_picker_28.js -- Tyler 12/3: the avatar set is redrawn in the new look and gains 8 middle-aged guys
// (bg21-bg28, also used as default photos for friends with none). The picker shows all 28 and every one loads.
//   node qa/qa_v2187_avatar_picker_28.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      getMeName = async () => 'Tyler OConnor';
      await bgOpenAvatarPicker();
      const imgs = [...document.querySelectorAll('#bg-avatar-pick-ov .bg-av-cell img')];
      imgs.forEach(i => i.loading = 'eager');
      await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
      const g = document.querySelector('#bg-avatar-pick-ov .bg-av-grid'); const gr = g.getBoundingClientRect();
      const box = document.querySelector('#bg-avatar-pick-ov .bg-avg-box'), sh = box.closest('.bdg-sheet'); sh.scrollTop = 4000; await new Promise(r => setTimeout(r, 200)); const cr = box.querySelector('.bg-avg-chips').getBoundingClientRect(), sr = sh.getBoundingClientRect();
      const stick = cr.top >= sr.top - 1 && cr.top < sr.top + 80 && [...box.querySelectorAll('.bg-rt-chip')].every(c => c.getBoundingClientRect().right <= innerWidth && c.getBoundingClientRect().height >= 40);
      return { uniq: new Set(imgs.map(i => i.getAttribute('src'))).size, groups: box.querySelectorAll('.bg-avg').length, heads: [...box.querySelectorAll('.t2-av-lbl')].every(h => h.textContent.trim()), stick, n: imgs.length, loaded: imgs.filter(i => i.naturalWidth >= 200).length, last: imgs.length ? imgs[imgs.length - 1].getAttribute('src') : '', fits: imgs.every(i => i.getBoundingClientRect().right <= gr.right + 1), sx: document.documentElement.scrollWidth > innerWidth + 1 };
    }, dark);
    ok(R.n === 154 && R.loaded === 154 && R.uniq === 154, tag + ' picker shows 154 avatars (v2392), each once, and every one loads', R);
    ok(R.groups === 7 && R.heads && R.stick, tag + ' seven named groups, chips stay on screen (v2394)', R);
    ok(R.fits && !R.sx, tag + ' grid fits, nothing sideways', R);
    ok(!errs.length, tag + ' no page errors', errs);
    await p.screenshot({ path: '/tmp/v2394_scrolled_' + W + '.png' });
    await p.tap('.bg-avg-chips [data-avg="3"]'); await p.waitForTimeout(500); const B = await p.evaluate(() => { const v = [...document.querySelectorAll('#bg-avatar-pick-ov .bg-avg')].filter(s => s.offsetHeight); return { n: v.length, name: v[0] && v[0].querySelector('.t2-av-lbl').textContent, cells: v[0] ? v[0].querySelectorAll('.bg-av-cell').length : 0, top: v[0] ? Math.round(v[0].getBoundingClientRect().top) : -1, vis: v[0] ? v[0].getBoundingClientRect().top < innerHeight / 2 : false }; });
    ok(B.n === 1 && B.name === 'Golf balls' && B.cells === 9 && B.vis, tag + ' the Golf balls chip shows just those, from the top', B); await p.screenshot({ path: '/tmp/v2394_balls_' + W + '.png' });
    await p.tap('.bg-avg-chips [data-avg="-1"]'); await p.waitForTimeout(400); await p.evaluate(() => { document.querySelector('#bg-avatar-pick-ov .bdg-sheet').scrollTop = 0; });
    if (W === 390) await p.screenshot({ path: '/tmp/v2187_picker.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2187_avatar_picker_28 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
