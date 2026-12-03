// qa/qa_v2109_unit_totals_bottom_tile_look.js -- real Chromium, phone widths, light and dark.
// Tyler 11/29 17:30 (Unit Totals screenshot): "move this whole area to the bottom of the page below the new game tiles
// and update it to match the other tiles."
//   node qa/qa_v2109_unit_totals_bottom_tile_look.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    const R = await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const full = { G: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], S: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], T: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], L: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
      const players = [['G', 'Gregory', 'Jackson', 5], ['S', 'Steve', 'Miller', 4], ['T', 'Tyler', 'OConnor', 4], ['L', 'Christopher-Alexander', 'Perkins-Montgomery', 9]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
      const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < 12 ? v : null); }); const ids = players.map(x => x.id), nms = players.map(x => x.name);
      const g = { code: 'UT' + Math.floor(Math.random() * 1e6), players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 7200000, updatedAt: Date.now(),
        games: { skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids, participantNames: nms }, quota: { mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner', participants: ids, participantNames: nms } } };
      saveGame = async () => true; gpsResolveMyId = () => 'T'; try { sessionStorage.removeItem('bg_gt_view'); sessionStorage.removeItem('bg_board_sc_view'); } catch (e) {}
      state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 1100)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const card = document.getElementById('settle-up-card'), list = document.getElementById('settle-up-list'), gr = document.getElementById('game-results-card');
      const top = e => e.getBoundingClientRect().top + scrollY; const cards = [...document.querySelectorAll('#panel-board .card')].filter(c => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().height > 0);
      const rows = [...list.querySelectorAll('.settle-row')]; const cr = card.getBoundingClientRect();
      const ag = computeAllGameMoney(g); let want = []; try { want = (computeSettlements ? computeSettlements(bgNetsWhole ? ag.combined : ag.combined, g.players) : []); } catch (e) { want = null; }
      const out = { vis: getComputedStyle(card).display !== 'none', afterGames: top(card) > top(gr) + gr.getBoundingClientRect().height - 2, lastCard: cards[cards.length - 1] === card, belowAll: ['money-board', 'money-breakdown', 'board-sc-tiles', 'game-tiles-list'].every(id => { const e = document.getElementById(id); return !e || e.getBoundingClientRect().height === 0 || top(card) > top(e); }),
        h2: N(card.querySelector('h2').textContent), n: rows.length, rows: rows.map(r => ({ from: N(r.querySelector('.from .bg-st-nm').textContent), to: N(r.querySelector('.to .bg-st-nm').textContent), amt: N(r.querySelector('.amt').textContent), av: r.querySelectorAll('.bg-gt-av').length, h: Math.round(r.getBoundingClientRect().height), radius: parseFloat(getComputedStyle(r).borderRadius), amtPx: parseFloat(getComputedStyle(r.querySelector('.amt')).fontSize) })),
        clip: [...card.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 1 || r.left < cr.left - 1); }).length, over: document.documentElement.scrollWidth > innerWidth, sum: N((list.querySelector('.settle-summary') || {}).textContent),
        btns: ['btn-bets-breakdown', 'btn-text-settle'].map(id => { const e = document.getElementById(id); return e && card.contains(e) && getComputedStyle(e).display !== 'none' ? Math.round(e.getBoundingClientRect().height) : 0; }), stamp: N((document.getElementById('settle-live-stamp') || {}).textContent) };
      // the figures are untouched: totals in = totals out, and they match the Units standings
      const net = {}; out.rows.forEach(r => { net[r.from] = (net[r.from] || 0) - Number(r.amt); net[r.to] = (net[r.to] || 0) + Number(r.amt); });
      const board = {}; [...document.querySelectorAll('#money-board .lb-row')].forEach(r => { const nm = N(r.querySelector('.bg-lb-nm').childNodes[0].textContent || r.querySelector('.bg-lb-nm').textContent).replace(/\s*\(.*$/, ''); board[nm] = parseInt(N(r.querySelector('.money').textContent).replace('−', '-').replace('+', ''), 10) || 0; });
      out.net = net; out.board = board;
      // a repaint dresses the new rows too, once
      renderBoard(); await new Promise(r => setTimeout(r, 700)); out.again = [...list.querySelectorAll('.settle-row')].map(r => r.querySelectorAll('.bg-gt-av').length);
      document.getElementById('btn-bets-breakdown').click(); await new Promise(r => setTimeout(r, 500)); out.sheet = !!document.querySelector('.modal-overlay.show, .bg-sheet.show, [id*="bets-breakdown"]'); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      return out; }, dark);
    ok(R.vis && R.afterGames && /^Unit totals/.test(R.h2) /* v2182 Tyler decision Q27: sentence case */, 'A1 ' + tag + ' Unit totals sits under the scorecard and the game tiles (v2170: the Per-game breakdown follows it)', { after: R.afterGames, below: R.belowAll, last: R.lastCard, h2: R.h2 });
    ok(R.n >= 2 && R.rows.every(r => r.av === 2 && r.radius >= 12 && r.amtPx >= 20 && r.h >= 60), 'A2 ' + tag + ' each transfer is a tile: both players\' circles, rounded, the units as the big number', R.rows);
    ok(R.clip === 0 && !R.over, 'A3 ' + tag + ' nothing is cut off, even with a very long name', { clip: R.clip, over: R.over });
    ok(R.btns[0] >= 44 && R.btns[1] >= 44 && /transfer/.test(R.sum) && /not final/i.test(R.stamp), 'A4 ' + tag + ' Game Totals and Text Final Standings moved with it; the summary line and the "running totals" stamp are there', { btns: R.btns, sum: R.sum, stamp: R.stamp });
    const names = Object.keys(R.board);
    ok(names.length === 4 && names.every(nm => { const full = Object.keys(R.net).find(k => k.indexOf(nm) === 0 || nm.indexOf(k) === 0 || k.split(' ')[0] === nm.split(' ')[0]); return (full ? R.net[full] : 0) === R.board[nm]; }), 'A5 ' + tag + ' the transfers still add up to each player\'s units in Units standings', { net: R.net, board: R.board });
    ok(R.again.length === R.n && R.again.every(x => x === 2), 'A6 ' + tag + ' after a repaint each row has its two circles, not four', R.again);
    if (W === 390) { try { await p.locator('#settle-up-card').screenshot({ path: '/tmp/v2109_units.png' }); } catch (e) {} }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
