// qa/qa_v2183_badge_art.js -- Tyler 12/3: illustrated badge medallions everywhere a badge coin is drawn.
//   node qa/qa_v2183_badge_art.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const st = { badges: { snowman: { count: 2, first: 1, last: 2, seen: true }, ace: { count: 1, first: 1, last: 1, seen: true }, teetimes: { count: 30, n: 30, level: 2, first: 1, last: 3, seen: true } }, seenAt: 0 };
      bgBadgesLoad = async () => st; bgBadgesSave = async () => {}; bgBadgesBackfill = () => {}; bgBadgesRecompute = async () => [];
      try { switchTab('badges'); } catch (e) {}
      await renderBadgesTab();
      const el = document.getElementById('badges-body');
      const imgs = [...el.querySelectorAll('.bgb-cat img.bdg-art')];
      await Promise.all(imgs.map(i => { i.loading = 'eager'; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); }); }));
      const coins = [...el.querySelectorAll('.bgb-cat .bdg-coin')];
      const onC = el.querySelector('.bgb-cat .bdg-coin.on'), offC = el.querySelector('.bgb-cat .bdg-coin.off');
      const out = {
        coins: coins.length, art: coins.filter(c => c.classList.contains('has-art') && c.querySelector('img.bdg-art')).length,
        loaded: imgs.filter(i => i.naturalWidth > 0).length, bad: imgs.filter(i => !(i.naturalWidth > 0)).map(i => i.src.split('/').pop()).slice(0, 8),
        offGrey: getComputedStyle(offC.querySelector('.bdg-art')).filter, onBorder: getComputedStyle(onC.querySelector('.bdg-face')).borderTopWidth,
        fbHidden: getComputedStyle(onC.querySelector('.bdg-face > .bdg-emo, .bdg-face > svg')).visibility,
        pip: !!el.querySelector('.bdg-coin.has-art .bdg-pip'),
        fill: (() => { const f = onC.querySelector('.bdg-face').getBoundingClientRect(), i = onC.querySelector('.bdg-art').getBoundingClientRect(); return Math.abs(f.width - i.width) < 1 && Math.abs(f.top - i.top) < 1; })(),
        sx: document.documentElement.scrollWidth > innerWidth + 1 };
      // a broken image falls back to the old face
      const t = document.createElement('div'); t.innerHTML = bgBadgeCoin(BG_BADGES[0], 48, { count: 1 }); document.body.appendChild(t);
      const im = t.querySelector('img.bdg-art'); im.src = 'assets/badges/__missing__.webp';
      await new Promise(r => setTimeout(r, 500));
      out.fallback = !t.querySelector('img.bdg-art') && !t.querySelector('.has-art') && getComputedStyle(t.querySelector('.bdg-face > *')).visibility === 'visible';
      t.remove();
      return out;
    })()`);
    ok(R.coins === 77 && R.art === 77, tag + ': all 77 coins carry the illustrated art', [R.coins, R.art]);
    ok(R.loaded === 77, tag + ': every badge image loads', R.bad);
    ok(/grayscale/.test(R.offGrey), tag + ': locked badges are the art, greyed', R.offGrey);
    ok(R.onBorder === '0px' && R.fbHidden === 'hidden' && R.fill, tag + ': art fills the coin, no double ring', R);
    ok(R.pip, tag + ': level / ×N pip still on top of the art');
    ok(R.fallback, tag + ': broken image falls back to the old face');
    ok(!R.sx, tag + ': nothing sideways');
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#panel-badges').screenshot({ path: '/tmp/v2183_badges_' + W + (dark ? '_dark' : '') + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2183_badge_art ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
