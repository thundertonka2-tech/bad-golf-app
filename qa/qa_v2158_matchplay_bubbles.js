// qa/qa_v2158_matchplay_bubbles.js -- Tyler 12/02: Match play tile with player bubbles instead of the text line.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important} .bnav,#bottom-nav,.bottom-nav,nav{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; try { sessionStorage.removeItem('bg_gt_view'); } catch (e) {}
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
      const pl = [{ id: 'a', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 0 }, { id: 'b', name: 'Apple Test Review (no delete)', firstName: 'Apple', lastName: 'Test Review (no delete)', hcp: 0 }];
      const run = async (aS, bS) => {
        const mI = { value: 5, net: false, pair: [pl[0].name, pl[1].name], participants: ['a', 'b'], participantNames: [pl[0].name, pl[1].name] };
        state.game = { code: 'QMP' + aS.length + bS.join(''), course: 'Buffalo Creek', players: pl, createdAt: Date.now(), pars: PARS, sis: PARS.map((_, i) => i + 1),
          scores: { a: aS.concat(new Array(18 - aS.length).fill(null)), b: bS.concat(new Array(18 - bS.length).fill(null)) }, games: { match: Object.assign({}, mI, { instances: [mI] }) } };
        state.currentHole = aS.length + 1; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 700)); try { bgGtPaint(true); } catch (e) {} await new Promise(r => setTimeout(r, 300));
        const card = [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].find(x => /Match play/.test(x.textContent));
        if (!card) return { none: true };
        if (!card.classList.contains('bg-gt-open')) { card.querySelector('[data-gt-toggle]').click(); await new Promise(r => setTimeout(r, 300)); }
        const c2 = [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].find(x => /Match play/.test(x.textContent));
        const ps = [...c2.querySelectorAll('.bg-gt-mu-p')];
        const hr = c2.getBoundingClientRect();
        return { n: ps.length, chips: ps.map(x => ({ t: N(x.innerText), cls: x.className, av: !!x.querySelector('.bg-ss-av') })), foot: N((c2.querySelector('.bg-gt-mu-f') || {}).textContent), dry: /vs Apple Test Review/.test(c2.textContent),
          clip: [...c2.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > hr.right + 1 || q.left < hr.left - 1); }).length };
      };
      const live = await run([4, 4, 5], [4, 3, 5]);           // Apple 1 up thru 3
      const as = await run([4, 4], [4, 4]);
      const done = await run(PARS.map(x => x + 1), PARS);     // Apple wins big
      return { live, as, done };
    }, dark);
    const L = R.live, A = R.as, D = R.done;
    ok(L.n === 2 && L.chips.every(c => c.av) && !L.dry, 'A ' + tag + ' two player bubbles, no dry text line', L);
    ok(/Tyler$/.test(L.chips[0].t) && /Apple 1 up/.test(L.chips[1].t) && /is-lead/.test(L.chips[1].cls) && /^Thru 3 · 5 units/.test(L.foot), 'B ' + tag + ' leader is green with "1 up"; "Thru 3 · 5 units" under it', L);
    ok(A.chips.every(c => /All square/.test(c.t) && /is-as/.test(c.cls)), 'C ' + tag + ' all square on both bubbles', A.chips);
    ok(/Apple Won/.test(D.chips[1].t) && /Tyler Lost/.test(D.chips[0].t) && /^Final · 5 units$/.test(D.foot), 'D ' + tag + ' finished: Won (with the score) / Lost, "Final · 5 units"', D);
    ok(L.clip === 0, 'E ' + tag + ' fits', L.clip);
    if (W === 390) { await p.evaluate(async () => { state.game.scores = { a: [4,4,5].concat(new Array(15).fill(null)), b: [4,3,5].concat(new Array(15).fill(null)) }; renderBoard(); await new Promise(r => setTimeout(r, 600)); bgGtPaint(true); }); await p.waitForTimeout(300); await p.locator('#game-tiles-list .bg-gt-card').first().screenshot({ path: '/tmp/v2158_match.png' }).catch(() => {}); }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
