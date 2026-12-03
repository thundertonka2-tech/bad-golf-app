// qa/qa_v2186_unit_restrictions.js -- Tyler 12/3: "Unit restrictions" -- the most any one player can lose. Over the limit is
// taken off the winners, in proportion to what each is up (decision 12/3). Casual rounds: whole total. Tournament carts: the
// cart's own games only (field pools + cross bets uncapped). Card under Handicaps, same look.
//   node qa/qa_v2186_unit_restrictions.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ([EV, dark]) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const out = {};
      const sum = o => Math.round(Object.values(o).reduce((a, v) => a + v, 0) * 100) / 100;
      out.u1 = bgUnitCapAdjust({ a: -80, b: 60, c: 20 }, ['a', 'b', 'c'], 50);
      out.u2 = bgUnitCapAdjust({ a: -80, b: -70, c: 100, d: 50 }, ['a', 'b', 'c', 'd'], 50); out.u2s = sum(out.u2);
      out.u3 = bgUnitCapAdjust({ a: -40, b: 40 }, ['a', 'b'], 50);
      // casual round: the fixture's PINE27 card with its own games only
      const raw = EV.rounds.find(r => r.data.code === 'PINE27').data;
      const mk = cap => { const g = JSON.parse(JSON.stringify(raw)); delete g.t2; delete g.groupGames; g.games = { skins: { value: 20 }, stroke: { value: 30 } }; g.unitCap = cap; return g; };
      const base = computeAllGameMoney(mk(null));
      const nets = base.combined; const worst = Math.min(...Object.values(nets));
      const cap = Math.max(1, Math.floor(-worst / 2));
      const gC = mk(cap); const capped = computeAllGameMoney(gC);
      const row = capped.byGame.find(x => x.key === 'unitcap');
      const bySum = {}; capped.byGame.forEach(x => Object.keys(x.money).forEach(id => bySum[id] = (bySum[id] || 0) + x.money[id]));
      out.casual = { worst, cap, min: Math.min(...Object.values(capped.combined)), total: sum(capped.combined), row: !!row, label: row && row.label,
        rowsAdd: Object.keys(capped.combined).every(id => Math.abs((bySum[id] || 0) - capped.combined[id]) < 0.02),
        winnersOnlyPay: Object.keys(nets).every(id => !row || (nets[id] > 0 ? row.money[id] <= 0 : (nets[id] < -cap ? row.money[id] > 0 : Math.abs(row.money[id]) < 0.005))) };
      const st = calculateSettlements(capped.combined, gC.players);
      const paid = {}; st.forEach(s => paid[s.fromId] = (paid[s.fromId] || 0) + s.amount);
      out.casual.maxPaid = Math.max(0, ...Object.values(paid));
      out.offSame = JSON.stringify(computeAllGameMoney(mk(0)).combined) === JSON.stringify(base.combined);
      // tournament cart: only the cart's own games are capped
      const tg = JSON.parse(JSON.stringify(raw)); tg.groupGames = { skins: { value: 20 } }; tg.unitCap = 1;
      const tr = computeAllGameMoney(tg);
      out.t2 = { grpMoney: tr.byGame.filter(x => /^grp:/.test(x.key)).map(x => x.key), grpRow: tr.byGame.some(x => x.key === 'grp:unitcap'), topRow: tr.byGame.some(x => x.key === 'unitcap'), hasGrp: !!(tg.groupGames && Object.keys(tg.groupGames).length) };
      const v = bgGroupGamesView(tg); out.t2.view = v ? computeAllGameMoney(v).byGame.some(x => x.key === 'unitcap') : null;
      // the board paints with a capped casual round
      try { state.game = gC; saveGame = async () => true; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 500)); out.board = /Unit restrictions/.test(document.getElementById('panel-board').textContent); } catch (e) { out.board = 'ERR ' + e; }
      // the setup card: under Handicaps, switch reveals the amount, gatherSetup carries it
      try { switchTab('bets'); } catch (e) {}
      const blk = document.getElementById('setup-unitcap-block'), hcp = document.getElementById('setup-hcp-block');
      let q = blk; while (q) { if (getComputedStyle(q).display === 'none') q.style.display = 'block'; q = q.parentElement; }
      const amtF = document.getElementById('unitcap-amt-field');
      out.card = { after: !!(blk && hcp && hcp.nextElementSibling === blk), title: blk && blk.querySelector('h3').textContent, help: !!blk.querySelector('.bg-ucap-help'),
        sw: !!blk.querySelector('input.bg-sw#unitcap-on'), hiddenOff: getComputedStyle(amtF).display === 'none' };
      blk.querySelector('label.bg-opt').click(); await new Promise(r => setTimeout(r, 100));
      out.card.shownOn = getComputedStyle(amtF).display !== 'none';
      document.getElementById('unitcap-amt').value = '40';
      const R = blk.getBoundingClientRect(); out.card.fits = [...blk.querySelectorAll('*')].every(e => { const r = e.getBoundingClientRect(); return !r.width || r.right <= R.right + 1; });
      blk.scrollIntoView();
      return out;
    }, [EV, dark]);
    ok(R.u1 && R.u1.a === 30 && R.u1.b === -22.5 && R.u1.c === -7.5, tag + ' A1 one loser over the cap: back to -50, winners give up 30 by share (22.5 / 7.5)', R.u1);
    ok(R.u2 && R.u2.a === 30 && R.u2.b === 20 && Math.abs(R.u2.c + 33.33) < 0.02 && Math.abs(R.u2.d + 16.67) < 0.02 && R.u2s === 0, tag + ' A2 two losers over: 50 taken from the winners 2:1, sums to 0', [R.u2, R.u2s]);
    ok(R.u3 === null, tag + ' A3 nobody over the cap -> no change', R.u3);
    ok(R.casual.min >= -R.casual.cap - 0.01 && Math.abs(R.casual.total) < 0.02 && R.casual.row && /Unit restrictions \(max loss \d+\)/.test(R.casual.label) && R.casual.rowsAdd && R.casual.winnersOnlyPay, tag + ' B1 casual round: nobody below -cap, zero-sum, its own row, rows add to the total, only winners give back', R.casual);
    ok(R.casual.maxPaid <= R.casual.cap, tag + ' B2 settle-up: nobody pays more than the cap', R.casual);
    ok(R.offSame, tag + ' B3 cap off = exactly the old totals');
    ok(R.t2.view && R.t2.grpRow && !R.t2.topRow, tag + ' C1 tournament cart: only the cart\'s own games are capped (never the round total)', R.t2);
    ok(R.board === true, tag + ' D1 the Board shows the Unit restrictions row', R.board);
    ok(R.card.after && R.card.title === 'Unit restrictions' && R.card.help && R.card.sw && R.card.hiddenOff && R.card.shownOn && R.card.fits, tag + ' E1 card right under Handicaps, explanation, standard switch, amount only when on, fits', R.card);
    const S = await p.evaluate(() => { try { const s = gatherSetup(); return s ? s.unitCap : 'nosetup'; } catch (e) { return 'ERR ' + e; } });
    ok(S === 40 || S === 'nosetup', tag + ' E2 gatherSetup carries unitCap', S);
    await p.screenshot({ path: '/tmp/v2186_unitcap_' + W + (dark ? '_dark' : '') + '.png' });
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2186_unit_restrictions ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
