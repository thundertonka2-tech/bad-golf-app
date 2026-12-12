// qa_v2260_banker_no_banker_score_rows.js -- games QA 01.
// A Banker hole can have NO banker by design: the recorded pick names somebody who is no longer in the game
// (v1507 "refuse, do not guess"), or the Banker game is under 3 players after a removal. The banner header prints
// an em dash for that -- but the banker's own press row read banker.name and threw, BEFORE renderScoreEntry
// rebuilt the score rows: the new hole kept showing the previous hole's scores, and every other banner vanished.
//   node qa_v2260_banker_no_banker_score_rows.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; showToast = () => {};
      try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const mk = (names) => { const players = names.map((nm, i) => ({ id: 'P' + i, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ')[1], hcp: [5, 4, 0, 9][i], rawHcp: [5, 4, 0, 9][i], baseHcp: [5, 4, 0, 9][i], teeLabel: 'Blue' }));
        const scores = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => h < 12 ? par + 1 + i : null); });   // 12 holes in; hole 12 (par 3) reads 4 5 6 7
        const ids = players.map(x => x.id), nms = players.map(x => x.name);
        return { code: 'BKQ' + Math.floor(Math.random() * 1e6), players, scores, pars: PARS.slice(), sis: SIS.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 7200000, updatedAt: Date.now(),
          games: { banker: { net: true, mode: 'pick', loserStart: 16, birdieDouble: 'anyone', birdieMag: 'double', birdieBasis: 'gross', order: 'setup', defaultBet: 2, participants: ids, participantNames: nms },
                   wolf: { value: 5, net: true, pay: 'man', participants: ids, participantNames: nms } },
          bankerData: { holes: {}, picks: {}, bankerOrder: ids.slice() }, wolfData: { holes: {} } }; };
      const show = async (g, h) => { state.game = g; state.currentHole = h; state.viewOnlyMode = false; let err = null; try { switchTab('score'); renderScoreEntry(); } catch (e) { err = String(e).slice(0, 160); } await sleep(350); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        const hdr = (document.querySelector('#panel-score .hole-num, #hole-number, #score-hole-num') || {}).textContent || '';
        return { err, hdr, vals: [...document.querySelectorAll('#score-entries .score-entry .val')].map(v => v.textContent.trim()), rows: document.querySelectorAll('#score-entries .score-entry').length,
          banner: (document.getElementById('game-banners') || {}).innerText || '', change: !!document.getElementById('banker-clear-pick'), bkRow: !!document.querySelector('#banker-player-bets .bg-bk-banker'),
          betRows: document.querySelectorAll('#banker-player-bets .banker-pbet-input').length, over: document.documentElement.scrollWidth > innerWidth + 1 }; };
      // A) the picked banker for hole 13 has left the round
      { const g = mk(['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins']); g.bankerData.picks[12] = 'P0'; g.bankerData.picks[13] = 'P3';
        out.a12 = await show(g, 12);
        g.leftRound = { byId: { P3: 12 } };
        out.aBanker = getBankerForHole(g, 13) ? 'someone' : null;
        out.a13 = await show(g, 13); }
      // B) the pick names an id that is not on this phone's card at all (the MULLIGAN73 case)
      { const g = mk(['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins']); g.bankerData.picks[12] = 'P0'; g.bankerData.picks[13] = 'someone-else';
        out.b12 = await show(g, 12); out.b13 = await show(g, 13); }
      // C) a 3-player Banker round after one player was removed: the game is dropped ("needs 3 or more"), the screen still works
      { const g = mk(['Gregory Jackson', 'Steve Miller', 'Tyler OConnor']); g.games.banker.mode = 'rotation'; delete g.games.wolf;
        out.c12 = await show(g, 12);
        g.players = g.players.slice(0, 2); delete g.scores.P2; g.removedPlayerIds = ['P2']; g.games.banker.participants = ['P0', 'P1']; g.games.banker.participantNames = g.players.map(x => x.name);
        out.c13 = await show(g, 13);
        const ag = computeAllGameMoney(g); out.cDropped = ag.byGame.filter(x => x.dropped).map(x => x.label); }
      return out;
    }, dark);
    // A
    ok(!R.a12.err && R.a12.vals.join(',') === '4,5,6,7' || R.a12.vals.slice().sort().join(',') === '4,5,6,7', tag + ' A: hole 12 shows its scores', R.a12);
    ok(R.aBanker === null, tag + ' A: hole 13 has no banker (the picked player left) -- by design', R.aBanker);
    ok(!R.a13.err, tag + ' A: the score screen does not throw on the hole with no banker', R.a13.err);
    ok(R.a13.rows === 4 && R.a13.vals.filter(v => /^\d+$/.test(v)).length === 0, tag + ' A: hole 13 shows its OWN (empty) score rows, not hole 12\'s numbers', R.a13.vals);
    ok(/Banker:\s*—/.test(R.a13.banner) && R.a13.change, tag + ' A: the banner says "Banker: —" and offers Change pick', R.a13.banner.slice(0, 120));
    ok(!R.a13.bkRow, tag + ' A: no banker press row when there is no banker', R.a13);
    ok(/wolf/i.test(R.a13.banner), tag + ' A: the other game\'s banner (Wolf) is still there', R.a13.banner.slice(-200));
    ok(!R.a13.over, tag + ' A: nothing runs off the side');
    // B
    ok(!R.b13.err && R.b13.rows === 4 && R.b13.vals.filter(v => /^\d+$/.test(v)).length === 0, tag + ' B: a pick that matches nobody: hole 13 paints its own empty rows', R.b13);
    ok(/doesn’t match anyone|doesn't match anyone/.test(R.b13.banner) && R.b13.change, tag + ' B: the "pick doesn\'t match anyone" warning + Change pick are shown', R.b13.banner.slice(0, 200));
    ok(/wolf/i.test(R.b13.banner), tag + ' B: Wolf\'s banner is still there', R.b13.banner.slice(-160));
    // C
    ok(!R.c12.err && R.c12.bkRow, tag + ' C: 3 players: the banker row is there as before', R.c12);
    ok(!R.c13.err && R.c13.rows === 2 && R.c13.vals.filter(v => /^\d+$/.test(v)).length === 0, tag + ' C: down to 2 players: hole 13 paints its two empty rows', R.c13);
    ok(R.cDropped.some(l => /Banker/.test(l) && /3 or more/.test(l)), tag + ' C: the Banker game shows as dropped (needs 3 or more)', R.cDropped);
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2260_banker_no_banker_score_rows on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2260_banker_no_banker_score_rows on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
