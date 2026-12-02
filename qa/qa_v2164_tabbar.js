// qa/qa_v2164_tabbar.js -- Tyler 12/2 picked option A: outline tab icons, active pill, Play = flag in the blue circle.
//   node qa/qa_v2164_tabbar.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true], [390, true]]) {
    const tag = W + (dark ? ' dark' : '') + (process.env.QA_DESK ? ' desk' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 760 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    for (const [tab, live] of [['home', false], ['rounds', false], ['crew', false], ['home', true]]) {
      const R = await p.evaluate(([tab, live]) => {
        try { switchTab(tab === 'crew' ? 'crew' : tab); } catch (e) {}
        if (live) { state.game = { code: 'QA1', players: [] }; state.viewOnlyMode = false; } else { state.game = null; }
        renderBottomNav();
        const nav = document.getElementById('bottom-nav'); const items = [...nav.querySelectorAll('.bnav-item')];
        const act = nav.querySelector('.bnav-item.active');
        const pill = act ? getComputedStyle(act.querySelector('.bn2-ic')).backgroundColor : '';
        const off = items.find(x => !x.classList.contains('active'));
        const cir = nav.querySelector('.bnav-logo .circle'); const cr = cir.getBoundingClientRect(); const nr = nav.getBoundingClientRect();
        return { n: items.length, labels: items.map(x => x.textContent.trim()), allSvg: items.every(x => x.querySelector('.bn2-ic svg use')),
          emoji: /[\u{1F300}-\u{1FAFF}☀-➿]/u.test(nav.textContent), act: act ? act.textContent.trim() : '', pill,
          offPill: off ? getComputedStyle(off.querySelector('.bn2-ic')).backgroundColor : '', flag: !!cir.querySelector('use[href="#bn2-flag"]'),
          clbl: (nav.querySelector('.bnav-logo .lbl') || {}).textContent || '', cirIn: cr.top > nr.top - 40 && cr.width >= 50,
          wide: nav.scrollWidth <= nav.clientWidth + 1, iconW: (items[0].querySelector('svg').getBoundingClientRect().width) };
      }, [tab, live]);
      ok(R.n === 4 && R.allSvg && !R.emoji, tag + ' ' + tab + ': 4 outline icons, no emoji', R);
      ok(/rgba?\(|color\(/.test(R.pill) && R.pill !== 'rgba(0, 0, 0, 0)' && R.offPill === 'rgba(0, 0, 0, 0)', tag + ' ' + tab + ': active pill only on the open tab', [R.pill, R.offPill]);
      ok(R.flag && R.clbl === (live ? 'Round' : 'Play') && R.cirIn, tag + ' ' + tab + ': flag circle with ' + (live ? 'Round' : 'Play') + ' under it', R);
      ok(R.wide && R.iconW >= 20, tag + ' ' + tab + ': fits, icons readable', R);
      await p.locator('#bottom-nav').screenshot({ path: SHOT + '/v2164_nav_' + W + (dark ? '_dark' : '') + '_' + tab + (live ? '_live' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png' });
    }
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2164 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
