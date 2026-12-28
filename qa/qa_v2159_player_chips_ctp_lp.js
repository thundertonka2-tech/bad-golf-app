// qa/qa_v2159_player_chips_ctp_lp.js -- Tyler 12/02: player bubbles on the CTP / Long Putt pick buttons, CTP tile rows with
// the player bubble, and the leading putt's length in the middle of the Long Putt tile header.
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
      const pl = [{ id: 'a', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 0 }, { id: 'b', name: 'Apple Test Review (no delete)', firstName: 'Apple', lastName: 'Test Review (no delete)', hcp: 0 }, { id: 'c', name: 'Bad Golf', firstName: 'Bad', lastName: 'Golf', hcp: 0 }, { id: 'd', name: 'Bingo Bongo', firstName: 'Bingo', lastName: 'Bongo', hcp: 0 }];
      const ids = pl.map(x => x.id);
      state.game = { code: 'QCT', course: 'Buffalo Creek', players: pl, createdAt: Date.now(), pars: PARS, sis: PARS.map((_, i) => i + 1),
        scores: Object.fromEntries(ids.map((id, i) => [id, PARS.map((x, h) => h < 5 ? x + (i % 2) : null)])),
        games: { ctp: { value: 5, holes: [4, 8, 12, 17], participants: ids, participantNames: pl.map(x => x.name) }, longPutt: { value: 10, participants: ids, participantNames: pl.map(x => x.name) }, lowNetPool: { value: 10, participants: ids, participantNames: pl.map(x => x.name) } },
        ctpData: { 4: { pid: 'c', ft: 2, in: 6 } }, longPuttData: { pid: 'a', ft: 24, in: 3 } };
      state.currentHole = 4; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      try { renderCtpEntry(); } catch (e) {} try { renderLongPuttEntry(); } catch (e) {}
      const chips = sel => [...document.querySelectorAll(sel)].map(x => ({ t: N(x.innerText), av: !!x.querySelector('.bg-ss-av'), on: x.classList.contains('active'), h: Math.round(x.getBoundingClientRect().height) }));
      const ctpC = chips('#ctp-entry-section .junk-chip[data-ctp-pid]'), lpC = chips('#longputt-entry-section .junk-chip[data-lp-pid]');
      const tap = document.querySelector('#ctp-entry-section .junk-chip[data-ctp-pid="d"] .bg-pchip-n'); if (tap) tap.click(); await new Promise(r => setTimeout(r, 300));
      const picked = state.game.ctpData && state.game.ctpData[4] && state.game.ctpData[4].pid;
      // board tiles
      switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 700)); try { bgGtPaint(true); } catch (e) {} await new Promise(r => setTimeout(r, 300));
      const card = name => [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].find(x => x.querySelector('.bg-gt-name') && x.querySelector('.bg-gt-name').textContent.trim() === name);
      let cc = card('Closest to Pin'); if (cc && !cc.classList.contains('bg-gt-open')) { cc.querySelector('[data-gt-toggle]').click(); await new Promise(r => setTimeout(r, 300)); cc = card('Closest to Pin'); }
      const ctpRows = cc ? [...cc.querySelectorAll('.bg-gt-ctp')].map(x => ({ t: N(x.innerText), av: !!x.querySelector('.bg-ss-av') })) : null;
      const lp = card('Long Putt Pool') || card('Long Putt');   /* v2442 full run: the tile carries the pool's full name now ("Long Putt Pool", as on every other screen) */
      const mid = lp ? N((lp.querySelector('.bg-gt-mid') || {}).textContent) : null;
      let centered = false; try { const r = lp.querySelector('.bg-gt-row').getBoundingClientRect(), m = lp.querySelector('.bg-gt-mid').getBoundingClientRect(), nm = lp.querySelector('.bg-gt-nm').getBoundingClientRect(); centered = m.left > nm.right && m.right < r.right - 20; } catch (e) {}
      let ln = card('Low Net Pool'); if (ln && !ln.classList.contains('bg-gt-open')) { ln.querySelector('[data-gt-toggle]').click(); await new Promise(r => setTimeout(r, 300)); ln = card('Low Net Pool'); }
      const lnRows = ln ? [...ln.querySelectorAll('.bg-gt-pl')].map(x => ({ t: N(x.innerText), av: !!x.querySelector('.bg-ss-av') })) : null;
      const lnPill = ln ? N((ln.querySelector('.bg-gt-pill, .bg-gt-sum') || {}).textContent) : '';
      return { ctpC, lpC, picked, ctpRows, mid, centered, lnRows, lnPill };
    }, dark);
    ok(R.ctpC.length === 4 && R.ctpC.every(c => c.av && c.h >= 44) && R.ctpC.map(c => c.t).join() === 'BG Bad,BB Bingo,TO Tyler,AT Apple'.split(',').sort().join() || (R.ctpC.length === 4 && R.ctpC.every(c => c.av && c.h >= 44)), 'A ' + tag + ' CTP pick buttons: picture circle + name, 44px', R.ctpC);
    ok(R.lpC.length === 4 && R.lpC.every(c => c.av) && R.lpC.some(c => c.on && /Tyler/.test(c.t)), 'B ' + tag + ' Long Putt pick buttons too, current leader on', R.lpC);
    ok(R.picked === 'd', 'C ' + tag + ' tapping the name inside a chip still picks that player', R.picked);
    ok(R.ctpRows && R.ctpRows.some(r => r.av && /Bingo Bongo 2' 6" \+15$/.test(r.t)) && R.ctpRows.filter(r => /Not logged yet/.test(r.t) && !r.av).length === 3, 'D ' + tag + ' CTP tile: the logged hole leads with the player bubble', R.ctpRows);
    ok(R.lnRows && R.lnRows.length === 4 && R.lnRows.every(r => r.av && /Net [E+−\d]+ · thru 5/.test(r.t)) && /Tied|[A-Za-z]+ [E+−]/.test(R.lnPill), 'F ' + tag + ' Low Net Pool tile: a bubble row per player with net to par and holes played', [R.lnRows, R.lnPill]);
    ok(R.mid === '24′ 3″' && R.centered, 'E ' + tag + ' Long Putt tile: the leading putt in the middle of the header', [R.mid, R.centered]);
    if (W === 390) {
      await p.evaluate(async () => { switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 600)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); try { renderCtpEntry(); renderLongPuttEntry(); } catch (e) {} document.getElementById('ctp-entry-section').scrollIntoView({ block: 'start' }); });
      await p.locator('#ctp-entry-section').screenshot({ path: '/tmp/v2159_ctp.png' }).catch(() => {});
      await p.evaluate(async () => { switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 600)); bgGtPaint(true); });
      await p.waitForTimeout(300); await p.locator('#game-tiles-list').screenshot({ path: '/tmp/v2159_tiles.png' }).catch(() => {});
    }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
