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
      return { n: imgs.length, loaded: imgs.filter(i => i.naturalWidth >= 200).length, last: imgs.length ? imgs[imgs.length - 1].getAttribute('src') : '', fits: imgs.every(i => i.getBoundingClientRect().right <= gr.right + 1), sx: document.documentElement.scrollWidth > innerWidth + 1 };
    }, dark);
    ok(R.n === 148 && R.loaded === 148 && /bg148\.jpg$/.test(R.last), tag + ' picker shows 148 avatars (v2391) and every one loads', R);
    ok(R.fits && !R.sx, tag + ' grid fits, nothing sideways', R);
    ok(!errs.length, tag + ' no page errors', errs);
    if (W === 390) await p.screenshot({ path: '/tmp/v2187_picker.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2187_avatar_picker_28 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
