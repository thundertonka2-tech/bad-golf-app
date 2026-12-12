// qa_v2260_breakdown_lines_add_up.js -- games QA 06 (+07).
// Casual round, Board > Per-game breakdown: every player's cells add up to his Total (= his Unit totals figure).
// Each cell used to be rounded on its own, so fractional games (Vegas halves, a 3-way split, Pot of Gold shares,
// a unit cap's pro-rata cut) left rows that did not add up. Display only: the engine's rows, the settled nets and
// who-pays-who are compared with an untouched engine run and must be identical.
// 07: on the scorecard's Units tab an extra Quota bet settles at the end like Quota (it was dumped on the last hole).
//   node qa_v2260_breakdown_lines_add_up.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require('/home/claude/bad-golf-app/qa/qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(async () => {
    saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; showToast = () => {};
    const { mk, cat } = window.__G; const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = { rounds: 0, rows: 0, bad: [], moved: [], pay: [], fracRows: 0 };
    const num = s => { const v = Number(String(s).replace(/−/g, '-').replace(/[^\d.+-]/g, '')); return isFinite(v) ? v : 0; };
    let seed = 606; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const pool = ['vegas', 'potofgold', 'skins', 'nassau', 'wolf', 'banker', 'splixSixes', 'niners', 'ctp', 'p3greenie', 'birdiePool', 'junk', 'highLow', 'umbrella', 'stroke', 'stableford', 'quota', 'match', 'hammer', 'lowNetPool', 'bingoBangoBongo', 'hotPotato', 'animals', 'marks'];
    for (let i = 0; i < 46; i++) { const np = [4, 4, 3, 5][i % 4]; const g = mk({ n: np, finished: i % 4 !== 3, thru: 12, seed: 800 + i }); const C = cat(g);
      const ks = pool.filter(k => !(np !== 4 && ['vegas', 'highLow', 'umbrella'].indexOf(k) >= 0) && !(k === 'hammer' && np !== 4)); const cnt = 3 + Math.floor(rnd() * 4); const pick = i === 0 ? ['vegas', 'potofgold', 'skins'] : []; while (pick.length < cnt) { const k = ks[Math.floor(rnd() * ks.length)]; if (pick.indexOf(k) < 0) pick.push(k); }
      pick.forEach(k => { g.games[k] = C[k]; }); if (g.games.skins && i % 3 === 0) g.games.skins = Object.assign({}, C.skins, { tieRule: 'split' }); if (g.games.vegas) g.games.vegas = Object.assign({}, C.vegas, { value: 0.25 }); if (i % 5 === 1) g.unitCap = 7;
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); state.game = g; state.currentHole = g.finishedAt ? 18 : 13; state.viewOnlyMode = !!g.finishedAt;
      const before = JSON.stringify(computeAllGameMoney(g).byGame.map(x => [x.key, x.money]));
      switchTab('board'); renderBoard(); await sleep(30);
      const ag = computeAllGameMoney(g); const nets = bgSettleNets(ag.combined, g.players);
      if (JSON.stringify(ag.byGame.map(x => [x.key, x.money])) !== before) out.moved.push(i);
      const pays = calculateSettlements(ag.combined, g.players).map(x => [x.from, x.to, x.amount]); const rowsP = [...document.querySelectorAll('#settle-up-list .settle-row')].map(r => [r.querySelector('.from').getAttribute('title'), r.querySelector('.to').getAttribute('title'), Number(r.querySelector('.amt').textContent.replace(/[^\d.]/g, ''))]);
      if (JSON.stringify(pays) !== JSON.stringify(rowsP)) out.pay.push(i);
      const el = document.getElementById('money-breakdown'); const tb = el.querySelector('table'); if (!tb || el.style.display === 'none') continue; out.rounds++;
      const heads = [...tb.querySelectorAll('thead th')].map(t => t.textContent.trim()).slice(1, -1);
      [...tb.querySelectorAll('tbody tr')].forEach(tr => { const td = [...tr.querySelectorAll('td')]; const pl = g.players.find(x => displayFull(x) === td[0].textContent.trim()); if (!pl) return; out.rows++;
        if (td.slice(1, -1).some(x => /skin/.test(x.textContent))) return;   // a pool skins game before it settles prints skins, not units
        const cells = td.slice(1, -1).map(x => num(x.textContent)); const tot = num(td[td.length - 1].textContent);
        const raws = heads.map((h, k) => { const row = ag.byGame.find(x => x.label === h) || null; return row ? row.money[pl.id] : null; });
        if (Math.abs(ag.combined[pl.id] - Math.round(ag.combined[pl.id])) > 0.005 || raws.some(v => v != null && Math.abs(v - Math.round(v)) > 0.005)) out.fracRows++;
        if (tot !== nets[pl.id]) out.bad.push('#' + i + ' ' + pl.id + ' Total ' + tot + ' != settled ' + nets[pl.id]);
        if (cells.reduce((a, x) => a + x, 0) !== tot) out.bad.push('#' + i + ' [' + pick.join(',') + (g.unitCap ? ' cap' : '') + '] ' + pl.id + ' cells ' + JSON.stringify(cells) + ' add to ' + cells.reduce((a, x) => a + x, 0) + ', Total ' + tot + ' (raw total ' + ag.combined[pl.id].toFixed(3) + ')');
        raws.forEach((v, k) => { if (v != null && Math.abs(cells[k] - v) >= 1) out.bad.push('#' + i + ' ' + pl.id + ' ' + heads[k] + ' prints ' + cells[k] + ' for ' + v + ' (more than a rounding step)'); if (v != null && Math.abs(v - Math.round(v)) < 0.005 && cells[k] !== Math.round(v)) out.bad.push('#' + i + ' a whole figure moved: ' + heads[k] + ' ' + v + ' -> ' + cells[k]); }); }); }
    // the hand example: Vegas at 0.25 a point + Pot of Gold + Skins (round #0) is in the loop above.
    // 07: Units tab -- main Quota (2 players) + an extra Quota bet, both per point
    { const g = mk({ n: 4, finished: true, seed: 71 }); const C = cat(g); const ids = g.players.map(x => x.id), nm = g.players.map(x => x.name);
      g.games.quota = Object.assign({}, C.quota, { participants: ids.slice(0, 2), participantNames: nm.slice(0, 2) }); g.games.quotaMore = [{ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner', participants: [ids[1], ids[2]], participantNames: [nm[1], nm[2]] }]; g.games.skins = C.skins;
      state.game = g; const ag = computeAllGameMoney(g); const M = bgUnitsCardModel(g);
      out.u = { x1: (ag.byGame.find(x => x.key === 'quotaX1') || {}).money, main: (ag.byGame.find(x => x.key === 'quota') || {}).money, end: M ? M.end.map(e => e.key) : null,
        h18: M ? ids.map(id => (M.rows[id].by[17] || []).map(x => x.label)) : null, tot: M ? ids.map(id => Math.round((M.rows[id].totN + M.rows[id].endN) * 100) / 100) : null, comb: ids.map(id => ag.combined[id]) }; }
    return out;
  });
  ok(R.rounds >= 35 && R.rows >= 140, 'breakdown tables read: ' + R.rounds + ' rounds, ' + R.rows + ' player rows', R.rounds);
  ok(R.fracRows >= 20, 'the sample really has fractional figures (' + R.fracRows + ' rows)', R.fracRows);
  ok(R.bad.length === 0, 'every row: the cells add up to the Total, the Total is the settled figure, no cell is off by a whole unit, whole figures never move (' + R.bad.length + ' problems)', R.bad.slice(0, 4));
  ok(R.moved.length === 0, 'painting the Board changes no engine row (payouts untouched)', R.moved);
  ok(R.pay.length === 0, 'Unit totals "who pays who" = calculateSettlements(engine) on every round', R.pay);
  // 07
  ok(R.u && R.u.x1 && Object.values(R.u.x1).some(v => Math.abs(v) > 0), '07: the extra Quota bet moved units in this round', R.u);
  ok(R.u && R.u.end && R.u.end.indexOf('quota') >= 0 && R.u.end.indexOf('quotaX1') >= 0, '07: Units tab files the extra Quota bet under "settles at the end", next to Quota', R.u && R.u.end);
  ok(R.u && R.u.h18 && R.u.h18.every(a => !a.some(l => /^Quota:/.test(l))), '07: nothing from a Quota bet is printed in the 18th hole\'s cell', R.u && R.u.h18);
  ok(R.u && JSON.stringify(R.u.tot) === JSON.stringify(R.u.comb), '07: each player\'s Units-tab total (holes + end) still equals his round total', R.u);
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2260_breakdown_lines_add_up on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2260_breakdown_lines_add_up on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
