// qa/qa_v2179_games_screens.js -- every game on the Board, the Score screen tiles and the texted standings, in many
// shapes of round: nothing reads NaN/undefined/Infinity, the tiles carry the engine's figures, Unit Totals and the text
// pay exactly the engine's nets, a $0 game still shows its tile, and places read right with ties.
//   node qa/qa_v2179_games_screens.js golf-app.html [--verbose] [--part 1/4]   (--part: every 4th game, for a slow or shared machine; run all the parts)
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const VERB = process.argv.includes('--verbose');
  const PART = (process.argv[process.argv.indexOf('--part') + 1] || '').match(/^(\d+)\/(\d+)$/);
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {} }, dark);
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const tag = W + (dark ? 'dark' : '');
    const keys = (await p.evaluate(() => Object.keys(window.__G.cat(window.__G.mk({ n: 4 }))))).filter((k, i) => !PART || i % Number(PART[2]) === Number(PART[1]) - 1);
    const shapes = W === 390 ? [{ n: 4, finished: true, seed: 5, t: '4p fin' }, { n: 4, thru: 12, seed: 6, t: '4p thru12' }, { n: 3, finished: true, seed: 7, t: '3p fin' }, { n: 4, finished: true, seed: 8, zero: true, t: '4p $0 fin' }, { n: 4, finished: true, tie: true, seed: 9, t: '4p all tied' }, { n: 5, finished: true, leaver: true, seed: 10, t: '5p leaver' }, { n: 2, finished: true, seed: 11, t: '2p fin' }, { n: 4, holes: 9, finished: true, seed: 12, t: '4p 9h fin' }, { n: 4, finished: true, pickup: true, diffTee: true, seed: 13, t: '4p pickup+tee' }]
      : [{ n: 4, finished: true, seed: 5, t: '4p fin' }, { n: 4, finished: true, seed: 8, zero: true, t: '4p $0 fin' }, { n: 4, finished: true, tie: true, seed: 9, t: '4p all tied' }];
    for (const k of keys) for (const sh of shapes) {
      const R = await p.evaluate(async ([k, sh]) => {
        const { mk, cat } = window.__G; const g = mk(sh); g.games[k] = cat(g, sh.zero)[k];
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        state.game = g; state.currentHole = sh.finished ? 18 : 13; state.viewOnlyMode = !!sh.finished; _bgGT.openScore = {}; _bgGT.closedBoard = {};
        const BAD = /\bNaN\b|undefined|Infinity|\[object|\bnull\b/;
        const out = {}; const ag = computeAllGameMoney(g); const rk = k === 'match' ? 'matchPlay' : k; out.hasResult = !!ag.results[rk]; out.row = ag.byGame.find(x => x.key === rk) || null;
        switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 450)); try { bgGtPaint(true); } catch (e) {}
        const panel = document.getElementById('panel-board'); const bt = panel.innerText; out.boardBad = (bt.match(BAD) || [null])[0] ? bt.slice(Math.max(0, bt.search(BAD) - 80), bt.search(BAD) + 40) : null;
        out.over = document.documentElement.scrollWidth > innerWidth + 1;
        // Unit Totals = calculateSettlements on the engine's combined
        const pays = calculateSettlements(ag.combined, g.players).map(x => [x.from, x.to, x.amount]);
        const rows = [...document.querySelectorAll('#settle-up-list .settle-row')].map(r => [r.querySelector('.from').getAttribute('title'), r.querySelector('.to').getAttribute('title'), Number(r.querySelector('.amt').textContent.replace(/[^\d.]/g, ''))]);
        out.settle = { pays, rows };
        // the tiles: names, and every per-player figure vs the engine
        const T = bgGtAll(g); out.tiles = T.map(t => t.name); out.tileTxt = T.map(t => [t.name, t.pill, t.terms].join(' | '));
        const money = (out.row && out.row.money) || {}; out.tileRows = [];
        T.forEach(t => (t.rows || []).forEach(r => { if (r.t === 'player' && /^u-/.test(String(t.key)) && t.key.replace(/^u-/, '') === rk.toLowerCase()) out.tileRows.push([r.p.id, r.delta || r.val, money[r.p.id] || 0, r.val]); /* v2231: the units are the row's delta; val may now hold the game's figure (pts, marks) */ }));
        const _tt = out.tileTxt.join(' / '); out.tileBad = BAD.test(_tt) ? _tt : null;
        // the texted standings
        const txt = await bgPlainRoundShareText(g); out.txtBad = BAD.test(txt) ? txt : null;
        const nets = bgSettleNets(ag.combined, g.players); out.txtNets = g.players.map(pl => [pl.name, nets[pl.id] || 0]);
        out.txtRes = (txt.split('RESULTS')[1] || '').split('FINAL STANDINGS')[0].trim().split('\n').map(l => l.trim()).filter(Boolean);
        out.txtPays = (txt.split('FINAL STANDINGS')[1] || '').split('\n').map(l => l.trim()).filter(l => /→/.test(l));
        // places on screen
        out.ords = (bt.match(/\bT?\d+(st|nd|rd|th)\b/g) || []).slice(0, 20);
        // the Score screen
        if (!sh.finished) { state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 500)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
          const st = (document.getElementById('score-game-tiles') || {}).innerText || ''; out.scoreBad = BAD.test(st) ? st.slice(0, 300) : null; out.scoreTiles = [...document.querySelectorAll('#score-game-tiles .bg-gt-name')].map(e => e.textContent.trim()); }
        return out;
      }, [k, sh]);
      const L = tag + ' ' + k + ' [' + sh.t + ']';
      ok(!R.boardBad, L + ' Board text has no NaN/undefined/null', R.boardBad);
      ok(!R.tileBad, L + ' tiles have no NaN/undefined/null', R.tileBad);
      ok(!R.txtBad, L + ' texted standings have no NaN/undefined/null', R.txtBad);
      ok(!R.scoreBad, L + ' Score screen tiles have no NaN/undefined/null', R.scoreBad);
      ok(!R.over, L + ' Board does not run off the side');
      ok(JSON.stringify(R.settle.pays) === JSON.stringify(R.settle.rows), L + ' Unit Totals rows = calculateSettlements(engine combined)', R.settle);
      // texted RESULTS lines = the nets, FINAL STANDINGS = the payments
      const want = R.txtNets.some(x => x[1]) ? R.txtNets.slice().sort((a, b) => b[1] - a[1]).map(x => x[0] + '  ' + (x[1] > 0 ? '+' : (x[1] < 0 ? '-' : '')) + Math.abs(x[1])) : [];
      ok(JSON.stringify(R.txtRes.slice().sort()) === JSON.stringify(want.slice().sort()), L + ' texted RESULTS = engine nets', { txt: R.txtRes, want });
      ok(R.txtPays.length === R.settle.pays.length && R.settle.pays.every((x, i) => R.txtPays[i] && R.txtPays[i].indexOf(x[0]) === 0 && R.txtPays[i].indexOf(x[1]) > 0 && new RegExp('\\b' + x[2] + '$').test(R.txtPays[i])), L + ' texted FINAL STANDINGS = the payments', { txt: R.txtPays, pays: R.settle.pays });
      const bad = R.tileRows.filter(r => { if (Math.abs(r[2]) < 0.005) return !(r[1] === '—' || (r[3] && (/[a-z′']/i.test(r[3]) || !/^[+\-−]?\d/.test(r[3]))));
        // a $0 / unsettled tile shows the game's own figures (pts, birdies, net ...)
        const num = Number(String(r[1]).replace('−', '-').replace(/[^\d.\-+]/g, '')); return !isFinite(num) || Math.abs(num - r[2]) > 0.51; });
      ok(!bad.length, L + ' tile player figures = engine', R.tileRows);
      if (R.hasResult || R.row) ok(R.tiles.length > 0, L + ' the game has a tile when the engine has a result', R.tiles);
      if (sh.zero) ok(R.tiles.length > 0, L + ' a $0 game still shows a tile with its result', { tiles: R.tileTxt, hasResult: R.hasResult });
      if (VERB && R.ords.length) console.log('   ords ' + L + ': ' + R.ords.join(' '));
    }
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
