// qa/qa_v2182_extras_spectator_score_inert.js -- Tyler 12/03: "spectate mode -- the spectator may only reach the GPS screen
// and the scorecards. The Score button must do nothing for a spectator -- no navigation into score entry, no prompts."
// Spectating Kevin's live tournament card (real Bad Wednesday fixture) from Home, light 390 and dark 320.
//   node qa/qa_v2182_extras_spectator_score_inert.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ({ dark, EV }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const live = JSON.parse(JSON.stringify(rows.find(r => r.code !== 'PINE27').data)); delete live.finishedAt; delete live.reopenedAt; live.courseId = live.courseId || 'qa-course';
      saveGame = async () => true; loadGame = async c => (c === live.code ? live : null); t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); loadTourneyRawRounds = async () => rows; t2GetPlayers = async () => [];
      bgAmInRound = () => false; getMeName = async () => 'Somebody Else'; findMyLiveRound = async () => null; subscribeToGame = () => {};
      let confirms = 0; const _uc = uiConfirm; uiConfirm = async (...a) => { confirms++; return true; };
      let gpsOpened = 0; try { gpsView.open = async (o) => { gpsOpened++; window.__gpsOpts = o; }; } catch (e) {}
      switchTab('home'); await wait(300);
      await openSpectateGps(live.code); await wait(300);
      const S = () => ({ code: state.game && state.game.code, vo: !!state.viewOnlyMode, panel: (document.querySelector('.panel.active') || {}).id, spect: bgIsSpectating(),
        setupForm: (document.getElementById('panel-setup') || {}).classList ? document.getElementById('panel-setup').classList.contains('active') : false,
        modal: [...document.querySelectorAll('.modal-overlay.show')].map(m => m.id).filter(id => id !== 'auth-modal' && id !== 'edit-name-modal'), editCard: !!(document.getElementById('score-edit-modal') && document.getElementById('score-edit-modal').classList.contains('show')), holeEdit: !!document.getElementById('bg-hole-edit') });
      const out = { start: S(), gpsOpened, spectOpts: window.__gpsOpts };
      const cen = document.querySelector('#bottom-nav .bnav-logo'); out.center = { dis: cen && cen.getAttribute('aria-disabled'), sp: cen && cen.dataset.spectating, op: cen && cen.style.opacity, lbl: cen && cen.textContent.trim() };
      await bnavCenter(); await wait(400); out.afterCenter = S(); out.confirms1 = confirms;
      cen.click(); await wait(400); out.afterCenterClick = S();
      switchTab('score'); await wait(200); out.afterSwitchScore = S();
      try { const ts = document.getElementById('tab-score'); ts.disabled = false; ts.click(); } catch (e) {} await wait(200); out.afterTabScore = S();
      bnavGo('score'); await wait(300); out.afterBnavGo = S();
      await openScoreEditCard(); await wait(200); out.afterEditCard = S();
      try { const gs = document.getElementById('gps-score'); if (gs && gs.onclick) gs.onclick({}); } catch (e) {} await wait(200); out.afterGpsScore = S();
      // the scorecards are reachable: a game bubble on the map lands on the Games board, Back goes to the map
      state._gpsReturn = 14; bgGoGameTile(/quota/i); await wait(1200); out.afterBubble = S(); out.boardTiles = document.querySelectorAll('#panel-board .bg-gt-card, #panel-board .bg-ss-card').length;
      bgOpenHoleScoreEdit(live.players[0].id, 3); await wait(150); out.afterCell = S();
      const cell = document.querySelector('#panel-board [data-ss-hole]'); if (cell) { cell.click(); await wait(200); } out.afterCellTap = S(); out.cellFound = !!cell;
      gpsOpened = 0; document.getElementById('btn-back-score').click(); await wait(400); out.back = { s: S(), gpsOpened };
      out.confirms = confirms;
      // leaving spectate restores the Play circle
      switchTab('home'); await wait(300); const c2 = document.querySelector('#bottom-nav .bnav-logo'); out.left = { spect: bgIsSpectating(), dis: c2.getAttribute('aria-disabled'), game: !!state.game };
      // control 1: a FINISHED round being viewed keeps the old Score behaviour (fresh round form)
      const fin = JSON.parse(JSON.stringify(live)); fin.finishedAt = Date.now(); state.game = fin; state.viewOnlyMode = true; switchTab('board'); await wait(300);
      out.fin = { spect: bgIsSpectating() }; switchTab('score'); await wait(500); out.fin.after = S();
      try { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); } catch (e) {}
      // control 2: my own live round -- Score works
      const mine = JSON.parse(JSON.stringify(live)); mine.code = 'MINE' + Date.now(); state.game = mine; state.viewOnlyMode = false; state._scoreResumeAsked = true; switchTab('score'); await wait(400);
      out.mine = { spect: bgIsSpectating(), s: S() };
      uiConfirm = _uc;
      return out;
    }, { dark, EV });
    const same = (s) => s.code === R.start.code && s.vo && s.spect;
    ok(R.start.spect && R.start.vo && R.gpsOpened === 1 && R.spectOpts && R.spectOpts.spectate, tag + ' setup: spectating a friend\'s live card on the GPS map', R.start);
    ok(R.center.dis === 'true' && R.center.sp === '1' && R.center.op === '0.45', tag + ' the Play circle is drawn dimmed / aria-disabled while spectating', R.center);
    ok(same(R.afterCenter) && same(R.afterCenterClick) && R.afterCenter.panel === R.start.panel && !R.afterCenter.setupForm && R.confirms1 === 0 && !R.afterCenter.modal.length, tag + ' Play/Round circle: nothing (no prompt, no new round, still spectating)', [R.afterCenter, R.afterCenterClick, R.confirms1]);
    ok(same(R.afterSwitchScore) && R.afterSwitchScore.panel === R.start.panel && !R.afterSwitchScore.setupForm, tag + ' switchTab(score): nothing (used to drop the round for a new-round form)', R.afterSwitchScore);
    ok(same(R.afterTabScore) && R.afterTabScore.panel === R.start.panel, tag + ' top Score tab: nothing', R.afterTabScore);
    ok(same(R.afterBnavGo) && !R.afterBnavGo.editCard && same(R.afterEditCard) && !R.afterEditCard.editCard, tag + ' bnavGo(score) / Edit scorecard: no score sheet', [R.afterBnavGo, R.afterEditCard]);
    ok(same(R.afterGpsScore) && R.afterGpsScore.panel === R.start.panel, tag + ' GPS Score pill: nothing', R.afterGpsScore);
    ok(same(R.afterBubble) && R.afterBubble.panel === 'panel-board' && R.boardTiles > 0, tag + ' a game bubble on the map opens the Games board (score tiles / scorecard) instead of score entry', [R.afterBubble, R.boardTiles]);
    ok(same(R.afterCell) && !R.afterCell.holeEdit && !R.afterCellTap.holeEdit, tag + ' score cells do nothing', [R.afterCell, R.afterCellTap, R.cellFound]);
    ok(R.back.gpsOpened === 1 && R.back.s.code === R.start.code, tag + ' Back from the board returns to the watch map', R.back);
    ok(R.confirms === 0, tag + ' no prompt anywhere', R.confirms);
    ok(!R.left.spect && R.left.dis === null && !R.left.game, tag + ' leaving spectate: Play circle is live again', R.left);
    ok(!R.fin.spect && R.fin.after.panel === 'panel-setup' && !R.fin.after.vo, tag + ' control: viewing a FINISHED round keeps the old Score behaviour (new round form)', R.fin);
    ok(!R.mine.spect && R.mine.s.panel === 'panel-score', tag + ' control: my own live round still scores', R.mine);
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
