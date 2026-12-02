// qa/qa_v2155_hammer_tiles_history.js -- Tyler 12/02: Hammer panel in the tile look, with the hole history at the bottom.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true;
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
      const mk = (mode, pl, nine) => ({ code: 'QH' + mode, course: 'Buffalo Creek', players: pl, createdAt: Date.now(), holes: nine ? 9 : 18, nineMode: nine ? 'back9' : 'all18',
        pars: nine ? PARS.slice(9) : PARS, sis: (nine ? PARS.slice(9) : PARS).map((_, i) => i + 1),
        scores: Object.fromEntries(pl.map((x, i) => [x.id, (nine ? PARS.slice(9) : PARS).map((par, h) => h < 3 ? par + (h === 0 ? i : (h === 1 ? (i ? 0 : 1) : 0)) : null)])),
        games: { hammer: { mode: mode, value: 2, net: false, participants: pl.map(x => x.id) } },
        hammerData: { holes: { 2: { stake: 2, result: 'play', folded: [] }, 3: { stake: 1, result: 'foldB', folded: ['c'] } } } });
      const two = [{ id: 'a', name: 'Tyler OConnor', firstName: 'Tyler', hcp: 4 }, { id: 'b', name: 'Apple Test', firstName: 'Apple', hcp: 10 }];
      const three = two.concat([{ id: 'c', name: 'Kevin Wells', firstName: 'Kevin', hcp: 8 }]);
      const read = async (g) => {
        state.game = g; state.currentHole = 4; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        try { renderHammerEntry(); } catch (e) { return { err: String(e) }; }
        const c = document.querySelector('#hammer-entry-section .bg-hm'); if (!c) return { none: document.getElementById('hammer-entry-section').innerHTML.slice(0, 200) };
        c.scrollIntoView({ block: 'center' });
        const hr = c.getBoundingClientRect();
        return { title: N(c.querySelector('.bg-hm-t').textContent), big: N(c.querySelector('.bg-t2x-big').innerText), throwH: Math.round(c.querySelector('.bg-hm-throw').getBoundingClientRect().height),
          folds: [...c.querySelectorAll('.bg-hm-fold')].map(x => N(x.innerText)), st: N((c.querySelector('.bg-hm-st') || {}).textContent),
          hist: [...c.querySelectorAll('.bg-hm-hr')].map(x => N(x.innerText)), last: !!c.querySelector('.bg-hm-hr.is-last'),
          emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(c.textContent), clip: [...c.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > hr.right + 1 || q.left < hr.left - 1); }).length };
      };
      const T = await read(mk('team', two, false));
      // tap Throw -> doubles, Undo appears
      document.querySelector('#hammer-entry-section .bg-hm-throw').click(); await new Promise(r => setTimeout(r, 300));
      const T2 = { big: N(document.querySelector('#hammer-entry-section .bg-t2x-big').innerText), undo: !!document.querySelector('#hammer-entry-section .bg-hm-undo'), stake: state.game.hammerData.holes[4] && state.game.hammerData.holes[4].stake };
      document.querySelector('#hammer-entry-section [data-hammer="foldB"]').click(); await new Promise(r => setTimeout(r, 300));
      const T3 = { st: N(document.querySelector('#hammer-entry-section .bg-hm-st').textContent), on: !!document.querySelector('#hammer-entry-section .bg-hm-fold.active') };
      const I = await read(mk('individual', three, false));
      const B = await read(mk('team', two, true));
      return { T, T2, T3, I, B };
    }, dark);
    const { T, T2, T3, I, B } = R;
    ok(T && T.title === 'Hammer' && T.big === '2 This hole' && T.throwH >= 44 && T.folds.length === 2 && /Tyler/.test(T.folds[0]) && /Apple/.test(T.folds[1]) && !T.emoji, 'A ' + tag + ' team: header with value big, Throw button, a fold tile per side, no emoji', T);
    ok(T.hist.length === 3 && /^HOLE 3/.test(T.hist[0]) && /Apple folded/.test(T.hist[0]) && /^HOLE 2/.test(T.hist[1]) && /×2/.test(T.hist[1]) && /^HOLE 1/.test(T.hist[2]) && T.last, 'B ' + tag + ' history at the bottom, last hole first and ringed, doubled and folded holes marked', T.hist);
    ok(T2.big === '4 This hole ×2' && T2.undo && T2.stake === 2, 'C ' + tag + ' Throw doubles it and shows Undo', T2);
    ok(T3.on && /wins this hole/.test(T3.st), 'D ' + tag + ' tapping a fold tile marks it and says who wins', T3);
    ok(I && I.folds.length === 3 && /Per player/.test(I.big) && I.hist.length === 3 && /Kevin declined/.test(I.hist[0]), 'E ' + tag + ' individual: a tile per player, history with who declined', I);
    ok(B && /^HOLE 12/.test(B.hist[0]), 'F ' + tag + ' a back-nine round numbers its history 10-18', B && B.hist);
    ok(T.clip === 0 && I.clip === 0, 'G ' + tag + ' nothing runs off the screen', [T.clip, I.clip]);
    if (W === 390) { await p.evaluate(async () => { state.game.hammerData.holes[4] = { stake: 1, result: 'play', folded: [] }; }); }
    if (W === 390) await p.locator('#hammer-entry-section .bg-hm').screenshot({ path: '/tmp/v2155_hammer.png' }).catch(e => console.log(e.message.slice(0, 100)));
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
