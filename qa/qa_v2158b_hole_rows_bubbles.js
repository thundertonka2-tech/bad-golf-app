// qa/qa_v2158b_hole_rows_bubbles.js -- Tyler 12/02: Skins hole rows use the player bubble ("use the player bubble here as well").
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const W of [390, 320]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important} .bnav,#bottom-nav,.bottom-nav,nav{display:none!important}' });
    const R = await p.evaluate(async () => {
      saveGame = async () => true; try { sessionStorage.removeItem('bg_gt_view'); } catch (e) {}
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
      const pl = [{ id: 'a', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 0 }, { id: 'b', name: 'Bingo Bongo', firstName: 'Bingo', lastName: 'Bongo', hcp: 0 }, { id: 'c', name: 'Big Bets', firstName: 'Big', lastName: 'Bets', hcp: 0 }];
      const ids = pl.map(x => x.id);
      state.game = { code: 'QSK', course: 'Buffalo Creek', players: pl, createdAt: Date.now(), pars: PARS, sis: PARS.map((_, i) => i + 1),
        scores: { a: [4, 4, 5].concat(new Array(15).fill(null)), b: [4, 4, 4].concat(new Array(15).fill(null)), c: [4, 4, 6].concat(new Array(15).fill(null)) },
        games: { skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, net: false, participants: ids, participantNames: pl.map(x => x.name) } } };
      state.currentHole = 4; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 700)); try { bgGtPaint(true); } catch (e) {} await new Promise(r => setTimeout(r, 300));
      let card = [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].find(x => /Skins/.test(x.textContent));
      if (card && !card.classList.contains('bg-gt-open')) { card.querySelector('[data-gt-toggle]').click(); await new Promise(r => setTimeout(r, 300)); card = [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].find(x => /Skins/.test(x.textContent)); }
      return [...card.querySelectorAll('.bg-gt-hl')].map(x => ({ t: N(x.innerText), av: !!x.querySelector('.bg-ss-av'), b: N((x.querySelector('.bg-gt-hn') || {}).textContent) }));
    });
    const won = R.find(r => /Bingo Bongo/.test(r.t)), tied = R.filter(r => /Tied/.test(r.t));
    ok(won && won.av && won.b === 'Bingo Bongo' && /\+\d+/.test(won.t), W + ' the hole Bingo won shows his bubble + name in bold', R);
    ok(tied.length >= 1 && tied.every(r => !r.av), W + ' tied holes stay plain text', R);
    ok(errs.length === 0, W + ' no page errors', errs);
    if (W === 390) await p.locator('#game-tiles-list .bg-gt-card.bg-gt-open').first().screenshot({ path: '/tmp/v2158_skins.png' }).catch(() => {});
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
