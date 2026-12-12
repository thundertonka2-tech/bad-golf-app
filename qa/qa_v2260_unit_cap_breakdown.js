// qa_v2260_unit_cap_breakdown.js -- games QA 02.
// Unit restrictions (v2186, max loss): the totals on the Board are the capped ones, but the Per-game breakdown had no
// column for the cap's adjustment, so its cells did not add up to the Total (and a one-game capped round had no
// breakdown at all). The engine's own 'unitcap' row is now the last column.
//   Hand check (this file's round): Skins 5 a skin, Nassau 10 a side, 4 players, max loss 10.
//   Raw: Gregory +40, Steve +20, Tyler -80, Larry +20.  Tyler is capped at -10: 70 comes back to him, taken off the
//   three who are up in proportion (40:20:20) -> Gregory -35, Steve -17.5, Larry -17.5.  Capped: +5, +2.5, -10, +2.5.
//   node qa_v2260_unit_cap_breakdown.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require('/home/claude/bad-golf-app/qa/qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; showToast = () => {};
      const { mk, cat } = window.__G; const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const num = s => { const v = Number(String(s).replace(/−/g, '-').replace(/[^\d.+-]/g, '')); return isFinite(v) ? v : 0; };
      const board = async (g) => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); state.game = g; state.currentHole = 18; state.viewOnlyMode = !!g.finishedAt; _bgGT.openScore = {}; _bgGT.closedBoard = {};
        const ag = computeAllGameMoney(g); const nets = bgSettleNets(ag.combined, g.players);
        switchTab('board'); renderBoard(); await sleep(60);
        const el = document.getElementById('money-breakdown'); const tb = el.querySelector('table'); const r = { shown: el.style.display !== 'none' && !!tb, heads: [], rows: {}, combined: ag.combined, nets, byGame: ag.byGame.map(x => [x.key, x.money]) };
        if (r.shown) { r.heads = [...tb.querySelectorAll('thead th')].map(t => t.textContent.trim()); [...tb.querySelectorAll('tbody tr')].forEach(tr => { const td = [...tr.querySelectorAll('td')]; const pl = g.players.find(x => displayFull(x) === td[0].textContent.trim()); if (pl) r.rows[pl.id] = { cells: td.slice(1, -1).map(x => num(x.textContent)), total: num(td[td.length - 1].textContent) }; }); }
        await sleep(450); r.over = document.documentElement.scrollWidth > innerWidth + 1;
        r.tileTxt = (document.getElementById('money-breakdown').innerText || '').replace(/\s+/g, ' ').slice(0, 900);   // the tile look reads the same table
        return r; };
      // 1) the hand-check round: Skins + Nassau, max loss 10
      { const g = mk({ n: 4, finished: true, seed: 72 }); g.games.skins = cat(g).skins; g.games.nassau = cat(g).nassau; g.unitCap = 10; out.two = await board(g);
        const g0 = mk({ n: 4, finished: true, seed: 72 }); g0.games.skins = cat(g0).skins; g0.games.nassau = cat(g0).nassau; out.twoNoCap = await board(g0); }
      // 2) one game + a cap that bites
      { const g = mk({ n: 4, finished: true, seed: 73 }); g.games.skins = cat(g).skins; g.unitCap = 5; out.one = await board(g); }
      // 3) a cap nobody reaches: no extra column
      { const g = mk({ n: 4, finished: true, seed: 72 }); g.games.skins = cat(g).skins; g.games.nassau = cat(g).nassau; g.unitCap = 500; out.loose = await board(g); }
      // 4) a live round (thru 12) with a cap that bites
      { const g = mk({ n: 4, thru: 12, seed: 72 }); g.games.skins = cat(g).skins; g.games.wolf = cat(g).wolf; g.unitCap = 3; out.live = await board(g); }
      return out;
    }, dark);
    const ids = ['P0', 'P1', 'P2', 'P3'];
    // 1
    ok(JSON.stringify(ids.map(id => R.two.combined[id])) === '[5,2.5,-10,2.5]', tag + ' hand check: capped totals are +5, +2.5, -10, +2.5', R.two.combined);
    ok(R.two.shown && R.two.heads[R.two.heads.length - 2] === 'Unit restrictions', tag + ' the breakdown has a "Unit restrictions" column, last before Total', R.two.heads);
    ok(R.two.heads.filter(h => h === 'Unit restrictions').length === 1, tag + ' ...exactly once', R.two.heads);
    const capCol = R.two.heads.indexOf('Unit restrictions') - 1;
    const wantAdj = { P0: -35, P1: -17.5, P2: 70, P3: -17.5 };   // cells print whole units, so -17.5 reads -17 or -18
    ok(capCol >= 0 && ids.every(id => Math.abs(((R.two.rows[id] || { cells: [] }).cells[capCol]) - wantAdj[id]) <= 0.5), tag + ' its cells are the hand-check adjustment (-35, -17.5, +70, -17.5)', R.two.rows);
    ok(JSON.stringify((R.two.byGame.find(x => x[0] === 'unitcap') || [0, null])[1]) === JSON.stringify(wantAdj), tag + ' the engine row behind it is exactly -35 / -17.5 / +70 / -17.5', R.two.byGame);
    ok(ids.every(id => R.two.rows[id] && Math.abs(R.two.rows[id].cells.reduce((a, x) => a + x, 0) - R.two.combined[id]) <= 0.51), tag + ' every player\'s cells add up to his capped total (to the whole unit)', R.two.rows);
    ok(R.two.rows.P2 && R.two.rows.P2.cells.reduce((a, x) => a + x, 0) === -10, tag + ' the capped player\'s cells add to exactly -10 (-30 -50 +70)', R.two.rows.P2);
    ok(ids.every(id => R.two.rows[id] && R.two.rows[id].total === R.two.nets[id]), tag + ' Total = the settled whole units', [R.two.rows, R.two.nets]);
    ok(/Unit restrictions/.test(R.two.tileTxt), tag + ' the tile look of the breakdown carries the line too', R.two.tileTxt.slice(0, 300));
    ok(!R.two.over, tag + ' the Board does not run off the side');
    ok(R.twoNoCap.shown && R.twoNoCap.heads.indexOf('Unit restrictions') < 0, tag + ' no cap set: no such column', R.twoNoCap.heads);
    // 2
    ok(R.one.byGame.some(x => x[0] === 'unitcap'), tag + ' one game: the cap bit in this round', R.one.byGame);
    ok(R.one.shown && R.one.heads.join('|') === 'Player|Skins|Unit restrictions|Total', tag + ' one game + a cap: the breakdown shows (Skins, Unit restrictions, Total)', R.one.heads);
    ok(ids.every(id => R.one.rows[id] && Math.abs(R.one.rows[id].cells.reduce((a, x) => a + x, 0) - R.one.combined[id]) <= 0.51), tag + ' ...and adds up', [R.one.rows, R.one.combined]);
    // 3
    ok(R.loose.shown && R.loose.heads.indexOf('Unit restrictions') < 0, tag + ' a cap nobody reaches adds no column', R.loose.heads);
    // 4
    ok(R.live.byGame.some(x => x[0] === 'unitcap') && R.live.shown && R.live.heads.indexOf('Unit restrictions') >= 0, tag + ' a live round: the column is there once the cap bites', R.live.heads);
    ok(ids.every(id => R.live.rows[id] && Math.abs(R.live.rows[id].cells.reduce((a, x) => a + x, 0) - R.live.combined[id]) <= 1.01), tag + ' ...and adds up (whole-unit cells)', [R.live.rows, R.live.combined]);
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2260_unit_cap_breakdown on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2260_unit_cap_breakdown on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
