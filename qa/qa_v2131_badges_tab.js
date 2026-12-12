// qa/qa_v2131_badges_tab.js -- Tyler 12/1: Badges tab = option C with the real badge icons.
//   node qa/qa_v2131_badges_tab.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const D = d => new Date(2026, 10, d, 12).getTime();
      const st = { badges: {
        snowman: { count: 1, first: D(10), last: D(10), seen: true }, bounce: { count: 2, first: D(11), last: D(11), seen: false },
        herotax: { count: 1, first: D(22), last: D(22), seen: false }, spoon: { count: 3, first: D(5), last: D(21), seen: false },
        firsttee: { count: 1, first: D(1), last: D(1), seen: true }, cleancard: { count: 1, first: D(13), last: D(13), seen: true },
        teetimes: { count: 103, n: 103, level: 3, first: D(2), last: D(18), seen: true }, courses: { count: 14, n: 14, level: 2, first: D(3), last: D(12), seen: true },
        regulars: { count: 7, n: 7, level: 0 } }, seenAt: 0 };
      bgBadgesLoad = async () => st; bgBadgesSave = async () => {}; bgBadgesBackfill = () => {}; bgBadgesRecompute = async () => [];
      let opened = null; bgOpenBadge = (id) => { opened = id; };
      try { switchTab('badges'); } catch (e) {}
      await renderBadgesTab(); await new Promise(r => setTimeout(r, 200));
      const el = document.getElementById('badges-body'); const Rc = e => e.getBoundingClientRect();
      const cards = [...el.querySelectorAll('.bgb-rc')];
      const al = [...el.querySelectorAll('.bgb-al')];
      const cats = [...el.querySelectorAll('.bgb-cat')];
      const out = {
        hdr: (el.querySelector('.bgb-hd') || {}).textContent,
        recent: cards.map(c => ({ nm: c.querySelector('.bgb-rc-nm').textContent, when: c.querySelector('.bgb-rc-when').textContent, isNew: !!c.querySelector('.bgb-rc-new'), coin: !!c.querySelector('.bdg-coin.on svg, .bdg-coin.on .bdg-face') })),
        almost: al.map(a => ({ nm: a.querySelector('.bgb-al-nm').textContent, pr: a.querySelector('.bgb-al-pr').textContent, how: a.querySelector('.bgb-al-how').textContent, coin: !!a.querySelector('.bdg-coin') })),
        cats: cats.map(c => ({ hd: c.querySelector('.bgb-cat-hd').textContent, coins: c.querySelectorAll('.bdg-coin').length, on: c.querySelectorAll('.bdg-coin.on').length, firstOn: !!c.querySelector('.bgb-wall > .bgb-w:first-child .bdg-coin.on'), lockedGrey: [...c.querySelectorAll('.bdg-coin.off')].every(x => getComputedStyle(x).filter.indexOf('grayscale') >= 0) })),
        howShown: [...el.querySelectorAll('.bgb-rc, .bgb-al, .bgb-cat')].some(x => /Welcome to Bad Golf|Win the Par-3 Greenie/.test(x.textContent)),
        oldList: !!el.querySelector('details.bdg-sec'), sx: document.documentElement.scrollWidth > innerWidth + 1,
        stripFits: cards.every(c => Rc(c).width <= 140), wallInside: cats.every(c => [...c.querySelectorAll('.bgb-w')].every(w => Rc(w).right <= Rc(c).right + 0.5)) };
      cards[0].click(); out.open1 = opened; cats[0].querySelector('.bgb-w:last-child').click(); out.open2 = opened;
      return out;
    })()`);
    ok(/Bad Golf badges/.test(R.hdr) && /8 of 77/.test(R.hdr) && /3 NEW/.test(R.hdr), tag + ': header "8 of 77 · 3 NEW"', R.hdr);
    ok(R.recent.length === 8 && R.recent[0].nm === 'Hero Tax' && R.recent[1].nm === 'Wooden Spoon' && R.recent.every(x => x.coin), tag + ': recently earned newest first, real coins', R.recent.map(x => x.nm));
    ok(R.recent[1].when === 'Nov 21 · 3×' && R.recent[0].isNew && !R.recent.find(x => x.nm === 'Snowman Season').isNew, tag + ': date · count, NEW only while unseen', R.recent.map(x => [x.nm, x.when, x.isNew]));
    ok(R.recent.some(x => x.nm === 'Tee Times' && /Level III/.test(x.when)), tag + ': levelled badge shows its level', R.recent.map(x => x.when));
    ok(R.almost.length === 3 && R.almost[0].nm === 'Regulars I' && R.almost[0].pr === '7 / 10' && R.almost[0].how === '3 more to earn it', tag + ': Almost there: Regulars 7 / 10, "3 more to earn it"', R.almost);
    ok(R.almost.some(x => /Tee Times IV/.test(x.nm) && x.pr === '103 / 200' && x.how === '97 more to Level IV'), tag + ': Tee Times IV 103 / 200', R.almost);
    ok(!R.howShown, tag + ': no how-to-earn text on the page (tap shows it)');
    ok(R.cats.length === 6 && R.cats.reduce((a, c) => a + c.coins, 0) === 77, tag + ': six categories, all 77 coins (locked shown)', R.cats.map(c => c.hd + ' ' + c.coins));
    ok(R.cats[0].on === 4 && R.cats[0].firstOn && /4 of 21/.test(R.cats[0].hd) && R.cats.every(c => c.lockedGrey), tag + ': earned first, locked greyed', R.cats.map(c => [c.on, c.firstOn, c.lockedGrey]));
    ok(R.open1 === 'herotax' && R.open2 && R.open2 !== 'herotax', tag + ': cards and coins open the badge sheet', [R.open1, R.open2]);
    ok(!R.oldList && !R.sx && R.wallInside && R.stripFits, tag + ': old list gone, nothing sideways');
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#panel-badges').screenshot({ path: '/tmp/v2131_badges_' + W + (dark ? '_dark' : '') + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2131 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
