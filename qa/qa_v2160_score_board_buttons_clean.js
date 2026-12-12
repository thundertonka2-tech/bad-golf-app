// qa/qa_v2160_score_board_buttons_clean.js -- Tyler 12/02: no emoji on the Score / Board buttons, the tile look.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important} .bnav,#bottom-nav,.bottom-nav,nav{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true;
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
      const pl = [{ id: 'a', name: 'Tyler OConnor', firstName: 'Tyler', hcp: 4 }, { id: 'b', name: 'Bingo Bongo', firstName: 'Bingo', hcp: 10 }];
      state.game = { code: 'QBTN', course: 'Buffalo Creek', players: pl, createdAt: Date.now(), pars: PARS, sis: PARS.map((_, i) => i + 1),
        scores: { a: PARS.map((x, h) => h < 6 ? x : null), b: PARS.map((x, h) => h < 6 ? x + 1 : null) }, games: { skins: { mode: 'perskin', value: 5, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ['a', 'b'] } } };
      state.currentHole = 7; state.viewOnlyMode = false;
      switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 900));
      ['btn-invite-friends', 'btn-board-edit-settings', 'btn-board-edit-scorecard'].forEach(id => { const e = document.getElementById(id); if (e) e.style.display = ''; });
      try { document.getElementById('btn-board-edit-settings').parentElement.style.display = 'flex'; } catch (e) {}
      // a label set by code later still loses its emoji
      const fin = document.getElementById('btn-finish-round'); if (fin) fin.textContent = '🏁 Finish round';
      await new Promise(r => setTimeout(r, 200));
      const RX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
      const vis = [...document.querySelectorAll('#panel-board button')].filter(x => x.offsetParent && !x.closest('.bg-gt-row, .bg-ss-row, .bg-ss-cell, .junk-chip'));
      const txt = vis.map(x => ({ id: x.id, t: x.textContent.trim() }));
      const ids = ['btn-bets-breakdown', 'btn-text-settle', 'btn-invite-friends', 'btn-board-edit-settings', 'btn-board-edit-scorecard', 'btn-finish-round'];
      const look = ids.map(id => { const e = document.getElementById(id); if (!e || !e.offsetParent) return { id, hidden: true }; const cs = getComputedStyle(e); return { id, t: e.textContent.trim(), r: parseFloat(cs.borderTopLeftRadius), h: Math.round(e.getBoundingClientRect().height), bg: cs.backgroundColor }; });
      // icon-only buttons on the score screen keep their icon
      switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
      const photo = document.getElementById('btn-share-join-score'); const iconOnly = photo ? (photo.querySelector('svg') ? 'svg' : photo.textContent.trim()) : null;   // v2182 Q30: outline SVG icon
      return { emoji: txt.filter(x => RX.test(x.t)), look, iconOnly };
    }, dark);
    ok(R.emoji.length === 0, 'A ' + tag + ' no emoji left on the Board buttons', R.emoji);
    const L = Object.fromEntries(R.look.map(x => [x.id, x]));
    ok(L['btn-bets-breakdown'].t === 'Unit totals' && L['btn-text-settle'].t === 'Text final standings' && L['btn-board-edit-settings'].t === 'Edit round settings' && L['btn-board-edit-scorecard'].t === 'Edit scorecard' && L['btn-finish-round'].t === 'Finish round', 'B ' + tag + ' plain labels, including one set by code later', R.look);
    ok(R.look.filter(x => !x.hidden).every(x => x.r >= 12 && x.h >= 46), 'C ' + tag + ' tile look: 14px corners, 48px', R.look);
    ok(R.iconOnly !== '' && R.iconOnly != null, 'D ' + tag + ' an icon-only button keeps its icon', R.iconOnly);
    if (W === 390) await p.evaluate(() => { switchTab('board'); document.getElementById('btn-bets-breakdown').scrollIntoView({ block: 'start' }); });
    if (W === 390) await p.screenshot({ path: '/tmp/v2160_board.png' }).catch(() => {});
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
