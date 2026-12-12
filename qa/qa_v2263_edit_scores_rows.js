// qa_v2263_edit_scores_rows.js -- round 08 (Tyler's decision #11).
// Edit scores card on a phone: one row per hole (hole, par, a box per player) -- nothing to drag sideways. Wider
// screens keep the grid. The save path is the old one: the boxes are the same input.sce-cell wired to the same
// onScoreCellEdit(), whose source must be unchanged; the same edits made through the phone list and through the wide
// grid must leave identical scores and make the same number of saves.
//   node qa_v2263_edit_scores_rows.js golf-app.html        (QA_SHOTS=dir saves a picture)
const { chromium } = require('playwright'), path = require('path');
const LIB = require((process.env.BG_REPO || '/home/claude/bad-golf-app') + '/qa/qa_v2179_games_lib.js');
const SAVE_FN_HASH = '39d0e211:3272';   // djb2 of onScoreCellEdit.toString() on v2262 -- the save function must stay untouched
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const results = {};
  for (const [W, Hh, dark, np] of [[390, 844, false, 4], [320, 568, true, 5], [900, 900, false, 4]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: Hh }, isMobile: W < 700, hasTouch: W < 700 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async ({ dark, np }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      let saves = 0; saveGame = async () => { saves++; return true; }; console.warn = () => {}; const toasts = []; showToast = (m) => { toasts.push(String(m)); };
      const { mk, cat } = window.__G; const out = {};
      const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16) + ':' + s.length; };
      out.fnHash = hash(onScoreCellEdit.toString());
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const g = mk({ n: np, thru: 12, seed: 9 }); g.games.skins = cat(g).skins; delete g.createdBy;
      state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 600));
      await openScoreEditCard(); await new Promise(r => setTimeout(r, 400));
      const host = document.getElementById('score-edit-body'), modal = document.getElementById('score-edit-modal');
      const measure = () => { const inputs = [...host.querySelectorAll('input.sce-cell')]; const rects = inputs.map(i => i.getBoundingClientRect());
        const trs = [...host.querySelectorAll('tbody tr')].filter(tr => tr.querySelector('input.sce-cell'));
        const box = modal.querySelector('.modal'); const br = box.getBoundingClientRect();
        return { shown: modal.classList.contains('show'), rowsMode: host.classList.contains('sce-rows'), tables: host.querySelectorAll('table').length, inputs: inputs.length,
          holeRows: trs.length, perRow: trs.length ? trs.map(tr => tr.querySelectorAll('input.sce-cell').length).filter((v, i, a) => a.indexOf(v) === i) : [],
          firstRow: trs[0] ? N(trs[0].cells[0].textContent) + '|' + N(trs[0].cells[1].textContent) : '', lastRow: trs.length ? N(trs[trs.length - 1].cells[0].textContent) + '|' + N(trs[trs.length - 1].cells[1].textContent) : '',
          sameHolePerRow: trs.every(tr => { const hs = [...tr.querySelectorAll('input.sce-cell')].map(i => i.dataset.h); return hs.every(x => x === hs[0]); }),
          hostSideways: host.scrollWidth > host.clientWidth + 1, boxSideways: box.scrollWidth > box.clientWidth + 1, pageSideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          minH: rects.length ? Math.round(Math.min.apply(null, rects.map(r => r.height))) : 0, minW: rects.length ? Math.round(Math.min.apply(null, rects.map(r => r.width))) : 0,
          inBox: rects.every(r => r.left >= br.left - 0.5 && r.right <= br.right + 0.5), boxScrolls: box.scrollHeight > box.clientHeight + 1,
          head: [...host.querySelectorAll('thead th')].map(th => N(th.textContent)), sticky: (() => { const th = host.querySelector('thead th'); return th ? getComputedStyle(th).position : ''; })(),
          sums: [...host.querySelectorAll('tr.sce-sum')].map(tr => N(tr.cells[0].textContent)), fs: inputs[0] ? parseFloat(getComputedStyle(inputs[0]).fontSize) : 0 }; };
      out.m = measure();
      // the same edits through whatever layout is on screen
      const P = g.players.map(x => x.id); const before = JSON.stringify(g.scores);
      const type = async (pid, h, v) => { const inp = host.querySelector('input.sce-cell[data-pid="' + pid + '"][data-h="' + h + '"]'); if (!inp) return 'no box'; inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 60)); return inp.value; };
      out.edits = [];
      out.edits.push(await type(P[0], 12, '5'));     // a new hole
      out.edits.push(await type(P[1], 0, '99'));     // over the top -> 15
      out.edits.push(await type(P[2], 3, '0'));      // zero -> cleared
      out.edits.push(await type(P[1], 5, ''));       // blank -> cleared
      out.edits.push(await type(P[0], 17, '4'));     // last hole
      out.edits.push(await type(P[3], 9, '-3'));     // negative -> cleared
      out.after = JSON.stringify(g.scores); out.changed = before !== out.after; out.saves = saves;
      out.cell = { p0h13: g.scores[P[0]][12], p1h1: g.scores[P[1]][0], p2h4: g.scores[P[2]][3], p1h6: g.scores[P[1]][5], p0h18: g.scores[P[0]][17], p3h10: g.scores[P[3]][9] };
      const tot = id => { const e = document.getElementById(id); return e ? N(e.textContent) : null; };
      const sum = (a, f, t) => { let s = 0, any = false; for (let i = f; i < t; i++) if (a[i] != null) { s += a[i]; any = true; } return any ? s : null; };
      out.tot = { out: tot('sce-tot-out-' + P[0]), inn: tot('sce-tot-in-' + P[0]), tot: tot('sce-tot-tot-' + P[0]), wantOut: sum(g.scores[P[0]], 0, 9), wantIn: sum(g.scores[P[0]], 9, 18), wantTot: sum(g.scores[P[0]], 0, 18) };
      out.focusKept = !!host.querySelector('input.sce-cell[data-pid="' + P[0] + '"][data-h="12"]');
      // Done closes and the Score screen shows the edit
      document.getElementById('score-edit-done').click(); await new Promise(r => setTimeout(r, 300)); out.closed = !modal.classList.contains('show');
      // read-only: a finished round
      const gf = mk({ n: np, finished: true, seed: 3 }); state.game = gf; state.viewOnlyMode = true; await openScoreEditCard(); await new Promise(r => setTimeout(r, 300));
      out.ro = { rowsMode: host.classList.contains('sce-rows'), inputs: host.querySelectorAll('input.sce-cell').length, rows: host.querySelectorAll('tbody tr').length, sideways: host.scrollWidth > host.clientWidth + 1, note: N(document.getElementById('score-edit-note').textContent) };
      closeScoreEditCard();
      // nine holes
      const g9 = mk({ n: np, holes: 9, thru: 4, seed: 4 }); delete g9.createdBy; state.game = g9; state.viewOnlyMode = false; await openScoreEditCard(); await new Promise(r => setTimeout(r, 300));
      out.nine = { inputs: host.querySelectorAll('input.sce-cell').length, sums: [...host.querySelectorAll('tr.sce-sum')].map(tr => N(tr.cells[0].textContent)), sideways: host.scrollWidth > host.clientWidth + 1 };
      closeScoreEditCard();
      // leave the live card open for the picture
      state.game = g; state.viewOnlyMode = false; await openScoreEditCard(); await new Promise(r => setTimeout(r, 300));
      return out;
    }, { dark, np });
    results[W] = R;
    ok(R.fnHash === SAVE_FN_HASH, tag + ' the save function onScoreCellEdit is byte-for-byte the v2262 one', R.fnHash);
    ok(R.m.shown && R.m.inputs === np * 18, tag + ' card open: a box for every player on every hole (' + (np * 18) + ')', R.m);
    if (W < 700) {
      ok(R.m.rowsMode && R.m.tables === 1 && R.m.holeRows === 18 && R.m.perRow.join() === String(np) && R.m.sameHolePerRow, tag + ' one row per hole: 18 rows, each with one box per player, all for that hole', R.m);
      ok(R.m.firstRow === '1|4' && R.m.lastRow === '18|4', tag + ' each row starts with the hole number and its par', [R.m.firstRow, R.m.lastRow]);
      ok(R.m.head.length === np + 2 && R.m.head[0] === 'Hole' && R.m.head[1] === 'Par' && R.m.head[2] === 'Gregory', tag + ' header: Hole, Par, then the players', R.m.head);
      ok(!R.m.hostSideways && !R.m.boxSideways && !R.m.pageSideways && R.m.inBox, tag + ' nothing slides sideways: not the card, not the sheet, not the page', R.m);
      ok(R.m.minH >= 44 && R.m.minW >= 36 && R.m.fs >= 16, tag + ' boxes are 44px tall, at least 36 wide, 16px text (no iPhone zoom)', R.m);
      ok(R.m.sums.join() === 'Out,In,Tot' && R.m.sticky === 'sticky', tag + ' Out / In / Tot rows, and the names stay pinned', [R.m.sums, R.m.sticky]);
      ok(R.ro.rowsMode && R.ro.inputs === 0 && R.ro.rows === 21 && !R.ro.sideways && /read-only/i.test(R.ro.note), tag + ' finished round: the same list, read-only, no boxes', R.ro);
      ok(R.nine.inputs === np * 9 && R.nine.sums.join() === 'Out,Tot' && !R.nine.sideways, tag + ' nine-hole round: nine rows, Out and Tot', R.nine);
    } else {
      ok(!R.m.rowsMode && R.m.head.indexOf('Out') >= 0 && R.m.head.indexOf('In') >= 0 && R.m.head.indexOf('Tot') >= 0 && R.m.holeRows === np, tag + ' wide screen keeps the grid (a row per player, Out / In / Tot columns)', R.m);
    }
    ok(R.edits.join('|') === '5|15|||4|' && R.changed, tag + ' typing: 5 stays 5, 99 becomes 15, 0 / blank / negative clear the box', R.edits);
    ok(R.cell.p0h13 === 5 && R.cell.p1h1 === 15 && R.cell.p2h4 === null && R.cell.p1h6 === null && R.cell.p0h18 === 4 && R.cell.p3h10 === null, tag + ' the round holds exactly what was typed (after the same checks as before)', R.cell);
    ok(R.saves === 6, tag + ' one save per edit (6)', R.saves);
    ok(String(R.tot.out).indexOf(String(R.tot.wantOut)) === 0 && String(R.tot.inn).indexOf(String(R.tot.wantIn)) === 0 && String(R.tot.tot).indexOf(String(R.tot.wantTot)) === 0, tag + ' Out / In / Tot repaint after an edit', R.tot);
    ok(R.focusKept && R.closed, tag + ' the card is not rebuilt while typing; Done closes it', [R.focusKept, R.closed]);
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) await p.screenshot({ path: path.join(SHOT, 'edit_scores_390.jpg'), type: 'jpeg', quality: 80 });
    await ctx.close();
  }
  ok(results[390] && results[900] && results[390].after === results[900].after && results[390].saves === results[900].saves, 'the same six edits through the phone list and through the wide grid leave identical scores and the same number of saves', [results[390] && results[390].saves, results[900] && results[900].saves]);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_edit_scores_rows on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_edit_scores_rows on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
