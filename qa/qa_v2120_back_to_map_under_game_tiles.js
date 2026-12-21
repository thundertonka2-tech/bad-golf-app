// qa/qa_v2120_back_to_map_under_game_tiles.js -- Tyler 11/30 12:50: a "Back to map" button under the game tiles
// when a GPS bubble brought you to the Score screen.   node qa/qa_v2120_back_to_map_under_game_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    const S = await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true;
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4]; const pl = ['Tyler OConnor', 'Kevin Wells', 'Larry Perkins', 'Steve Miller'].map((nm, i) => ({ id: 'p' + i, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ')[1], hcp: 5 + i * 3, rawHcp: 5 + i * 3 }));
      const scores = {}; pl.forEach((x, i) => { scores[x.id] = PARS.map((par, h) => h < 3 ? par + ((i + h) % 2) : null); }); const ids = pl.map(x => x.id);
      state.game = { code: 'QBM', players: pl, scores, pars: PARS, sis: PARS.map((_, i) => i + 1), course: 'QA', createdAt: Date.now(), games: { skins: { mode: 'perskin', value: 5, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids } } };
      state.currentHole = 4; state.viewOnlyMode = false; state._gpsReturn = null; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const vis = () => { const w = document.getElementById('bg-gt-backmap-wrap'); return !!w && !w.hidden && w.getBoundingClientRect().height > 0; };
      const out = { before: vis() }; let opened = 0; openPlayGps = () => { opened++; };
      bgGoGameTile(/skins/i); await new Promise(r => setTimeout(r, 900));
      const btn = document.getElementById('bg-gt-backmap'); const br = btn.getBoundingClientRect(); const tiles = document.getElementById('score-game-tiles').getBoundingClientRect(); const lb = document.getElementById('btn-end-round').getBoundingClientRect();
      out.after = vis(); out.txt = btn.textContent.trim(); out.h = Math.round(br.height); out.w = Math.round(br.width); out.under = br.top >= tiles.bottom - 1 && (lb.bottom <= tiles.top + 1 || br.bottom <= lb.top + 1); out.inside = br.left >= 0 && br.right <= innerWidth + 1; out.ret = state._gpsReturn;
      btn.click(); await new Promise(r => setTimeout(r, 600)); out.opened = opened; out.cleared = state._gpsReturn == null; out.hiddenAgain = !vis(); return out; }, dark);
    ok(S.before === false, tag + ': not shown when you did not come from the map', S);
    ok(S.after && /Back to map/.test(S.txt) && S.h >= 44 && S.under && S.inside && S.ret === 4, tag + ': after a GPS bubble it sits under the game tiles, above View leaderboard, full width, 44px+', S);
    ok(S.opened === 1 && S.cleared && S.hiddenAgain, tag + ': tapping it reopens the map and the button goes away', S);
    ok(errs.length === 0, tag + ': no page errors', errs);
    if (W === 390) { await p.evaluate(async () => { bgGoGameTile(/skins/i); await new Promise(r => setTimeout(r, 900)); document.getElementById('bg-gt-backmap').scrollIntoView({ block: 'center' }); }); await p.screenshot({ path: '/tmp/v2120_backmap.png' }); }
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED')); process.exit(fails.length ? 1 : 0);
})();
