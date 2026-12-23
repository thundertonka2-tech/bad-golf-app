// qa_v2260_ctp_pool_tile.js -- games QA 05.
// Closest to the Pin, "One pool for the round":
//   1. it had NO game tile on the scoring screen (and no Board card) until the round was finished -- the engine
//      returned nothing while the pool could not pay yet; a 0-unit pool / nothing logged / all square never showed
//   2. once settled the Board card + tile read "1 of 4 logged" and "not logged yet" on every hole it HAD logged
//   3. (pay each hole too) a tied hole counted twice ("3 of 2 logged"); "Nobody on the green" read "not logged yet"
// Payouts are untouched. Hand check used below: 4 players, 5 a player = a 20 pool; Steve is closest on 4 and 8,
// Gregory on 17, nobody on 12 -> Steve has the most CTPs: +15, the other three -5 each.
//   node qa_v2260_ctp_pool_tile.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 2 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; showToast = () => {};
      try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {}
      const { mk, cat } = window.__G; const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const D = { 4: { pid: 'P1', ft: 5, in: 0 }, 8: { pid: 'P1', ft: 3, in: 0 }, 12: { none: true }, 17: { pid: 'P0', ft: 9, in: 1 } };
      const board = async (label, sh, fn) => { const g = mk(Object.assign({ n: 4, seed: 21 }, sh)); fn(g, cat(g), cat(g, true)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        state.game = g; state.currentHole = g.finishedAt ? 18 : Math.max(1, (sh.thru || 0) + 1); state.viewOnlyMode = !!g.finishedAt; _bgGT.openScore = {}; _bgGT.closedBoard = {};
        const ag = computeAllGameMoney(g); const r = { money: g.players.map(x => ag.combined[x.id]), row: ag.byGame.filter(x => x.key === 'ctp').length };
        switchTab('board'); renderBoard(); await sleep(300); try { bgGtPaint(true); } catch (e) {}
        const card = [...document.querySelectorAll('#game-results-list .game-result')].find(c => /Closest/.test(c.textContent)); r.card = card ? card.innerText.replace(/\n+/g, ' / ') : null;
        const tile = [...document.querySelectorAll('#panel-board .bg-gt-card')].find(c => /Closest/.test(c.textContent));
        if (tile) { const tg = tile.querySelector('[data-gt-toggle]'); if (tg && !tile.classList.contains('bg-gt-open')) tg.click(); await sleep(150); r.tile = tile.innerText.replace(/\n+/g, ' / '); r.tileBad = /NaN|undefined|null|Infinity/.test(r.tile); }
        r.over = document.documentElement.scrollWidth > innerWidth + 1;
        if (!g.finishedAt) { state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await sleep(800); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
          r.scoreTiles = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].filter(c => c.dataset.gtKey !== 'putts-gir' /* v2335 (Tyler 12/21): tracked putts and greens have their own tile; this counts games */).map(c => (c.querySelector('.bg-gt-name') || c).textContent.trim()); r.scoreOpen = document.querySelectorAll('#score-game-tiles .bg-gt-card.bg-gt-open:not([data-gt-key="putts-gir"])').length; r.overScore = document.documentElement.scrollWidth > innerWidth + 1; }
        out[label] = r; };
      const pool = (g, C, extra) => Object.assign({}, C.ctp, { mode: 'pool', holes: [4, 8, 12, 17] }, extra || {});
      await board('liveStart', { thru: 0 }, (g, C) => { g.games.ctp = pool(g, C); g.ctpData = {}; });
      await board('liveMid', { thru: 12 }, (g, C) => { g.games.ctp = pool(g, C); g.ctpData = { 4: D[4], 8: D[8], 12: D[12] }; });
      await board('liveMidPlusSkins', { thru: 12 }, (g, C) => { g.games.ctp = pool(g, C); g.games.skins = C.skins; g.ctpData = { 4: D[4], 8: D[8], 12: D[12] }; });
      await board('fin', { finished: true }, (g, C) => { g.games.ctp = pool(g, C); g.ctpData = JSON.parse(JSON.stringify(D)); });
      await board('finZero', { finished: true }, (g, C, Z) => { g.games.ctp = pool(g, Z); g.ctpData = JSON.parse(JSON.stringify(D)); });
      await board('finNothing', { finished: true }, (g, C) => { g.games.ctp = pool(g, C); g.ctpData = {}; });
      await board('finSquare', { finished: true }, (g, C) => { g.games.ctp = pool(g, C); g.ctpData = { 4: { pid: 'P0' }, 8: { pid: 'P1' }, 12: { pid: 'P2' }, 17: { pid: 'P3' } }; });
      await board('eachTie', { finished: true }, (g, C) => { g.games.ctp = Object.assign({}, C.ctp, { holes: [4, 8, 12] }); g.ctpData = { 4: { pid: 'P0', co: ['P1'], ft: 4, in: 0 }, 8: { pid: 'P1', ft: 2, in: 6 }, 12: { none: true } }; });
      await board('eachLive', { thru: 12 }, (g, C) => { g.games.ctp = Object.assign({}, C.ctp, { holes: [4, 8, 12, 17] }); g.ctpData = { 4: D[4], 8: D[8], 12: D[12] }; });
      return out;
    }, dark);
    if (SH && W === 390) { await p.evaluate(async () => { const { mk, cat } = window.__G; const g = mk({ n: 4, thru: 12, seed: 21 }); g.games.ctp = Object.assign({}, cat(g).ctp, { mode: 'pool', holes: [4, 8, 12, 17] }); g.ctpData = { 4: { pid: 'P1', ft: 5, in: 0 }, 8: { pid: 'P1', ft: 3, in: 0 }, 12: { none: true } }; state.game = g; state.currentHole = 13; state.viewOnlyMode = false; _bgGT.openScore = {}; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); const t = document.querySelector('#score-game-tiles .bg-gt-card'); if (t) t.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 300)); }); await p.screenshot({ path: SH + '_ctp_pool_score_tile_390.jpg', type: 'jpeg', quality: 80 }); }
    // 1. a tile all round
    ok(R.liveStart.scoreTiles && R.liveStart.scoreTiles.some(t => /Closest/.test(t)), tag + ' first tee: the CTP pool has a game tile on the scoring screen', R.liveStart.scoreTiles);
    ok(R.liveStart.scoreOpen === 1, tag + ' ...open, as the only game', R.liveStart.scoreOpen);
    ok(R.liveMid.scoreTiles && R.liveMid.scoreTiles.some(t => /Closest/.test(t)), tag + ' after 12: the tile is there', R.liveMid.scoreTiles);
    ok(R.liveMid.card && /3 of 4 logged/.test(R.liveMid.card) && /H4: Steve Miller \(5' 0"\)/.test(R.liveMid.card) && /H12 — nobody on the green/.test(R.liveMid.card) && /H17 — not logged yet/.test(R.liveMid.card), tag + ' after 12: 3 of 4 logged -- the winners, the Nobody hole, the hole still to come', R.liveMid.card);
    ok(R.liveMid.card && /One pool of 20 — most CTPs takes it when the round is done/.test(R.liveMid.card), tag + ' after 12: says what the pool is worth and when it pays', R.liveMid.card);
    ok(JSON.stringify(R.liveMid.money) === '[0,0,0,0]' && R.liveMid.row === 0, tag + ' after 12: no units move before the finish (as before)', R.liveMid);
    ok(R.liveMidPlusSkins.scoreTiles && R.liveMidPlusSkins.scoreTiles.length === 2 && R.liveMidPlusSkins.scoreOpen === 0, tag + ' with Skins too: two tiles, both closed', R.liveMidPlusSkins);
    ok(!R.liveMid.over && !R.liveMid.overScore && !R.liveStart.overScore, tag + ' nothing runs off the side');
    // 2. settled
    ok(JSON.stringify(R.fin.money) === '[-5,15,-5,-5]' && R.fin.row === 1, tag + ' finished: hand check -- Steve +15, the others -5 (unchanged)', R.fin.money);
    ok(R.fin.card && /4 of 4 logged/.test(R.fin.card) && !/not logged yet/.test(R.fin.card), tag + ' finished: "4 of 4 logged", no "not logged yet"', R.fin.card);
    ok(R.fin.card && /H4: Steve Miller \(5' 0"\)/.test(R.fin.card) && /H8: Steve Miller \(3' 0"\)/.test(R.fin.card) && /H17: Gregory Jackson \(9' 1"\)/.test(R.fin.card), tag + ' finished: each logged hole names its winner and distance', R.fin.card);
    ok(R.fin.card && /Steve Miller: most CTPs \(2\) \+15/.test(R.fin.card), tag + ' finished: the pool line -- Steve Miller: most CTPs (2) +15', R.fin.card);
    ok(R.fin.tile && /Nobody on the green/.test(R.fin.tile) && /Steve Miller/.test(R.fin.tile) && !/Not logged yet/.test(R.fin.tile) && !R.fin.tileBad, tag + ' finished: the tile reads the same', R.fin.tile);
    // 0 units / nothing logged / all square: still a tile, never a payout
    ok(R.finZero.card && /Steve Miller: most CTPs \(2\)/.test(R.finZero.card) && JSON.stringify(R.finZero.money) === '[0,0,0,0]' && R.finZero.row === 0, tag + ' a 0-unit pool shows who took the most CTPs and moves nothing', R.finZero);
    ok(R.finNothing.card && /0 of 4 logged/.test(R.finNothing.card) && /no CTP logged, no units move/.test(R.finNothing.card) && JSON.stringify(R.finNothing.money) === '[0,0,0,0]', tag + ' nothing logged: the tile says the pool is void', R.finNothing);
    ok(R.finSquare.card && /all square, no units move/.test(R.finSquare.card) && JSON.stringify(R.finSquare.money) === '[0,0,0,0]', tag + ' all square: the tile says so, nothing moves', R.finSquare);
    // 3. pay each hole
    ok(R.eachTie.card && /3 of 3 logged/.test(R.eachTie.card), tag + ' pay each hole: a tied hole is ONE logged hole, Nobody is an answer ("3 of 3 logged")', R.eachTie.card);
    ok(R.eachTie.card && /H12 — nobody on the green/.test(R.eachTie.card) && R.eachTie.tile && /Nobody on the green/.test(R.eachTie.tile), tag + ' pay each hole: the Nobody hole says so on the card and the tile', R.eachTie);
    ok(JSON.stringify(R.eachTie.money) === '[0,20,-10,-10]', tag + ' pay each hole: payouts unchanged (tie on 4 splits: Gregory +5 -5 = 0, Steve +5 +15 = +20, others -10)', R.eachTie.money);
    ok(R.eachLive.card && /3 of 4 logged/.test(R.eachLive.card) && /H4: Steve Miller \(5' 0"\) \+15/.test(R.eachLive.card), tag + ' pay each hole, live: per-hole units still shown', R.eachLive.card);
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2260_ctp_pool_tile on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2260_ctp_pool_tile on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
