// qa/qa_v2182_games_umbrella_birdie.js -- v2182 Tyler decision Q3: Umbrella's birdie point has a Net/Gross option.
// New games default GROSS (a natural birdie only); a round saved without the option keeps NET (old totals unchanged).
//   node qa/qa_v2182_games_umbrella_birdie.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {};
      const out = {};
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [1,11,3,15,13,2,7,17,5,8,10,18,14,12,6,4,16,9];
      // hole 1 (par 4, SI 1): Al (hcp 18) makes a gross 4 = NET birdie; nobody makes a gross birdie. Holes 2-18: everyone par.
      const mk = (basis, net) => {
        const players = [{ id: 'a1', name: 'Al Ace', hcp: 18 }, { id: 'a2', name: 'Bo Bee', hcp: 0 }, { id: 'b1', name: 'Cy Cee', hcp: 0 }, { id: 'b2', name: 'Di Dee', hcp: 0 }];
        const sc = {}; players.forEach(x => { sc[x.id] = PARS.slice(); });
        sc.a2[0] = 5; sc.b1[0] = 4; sc.b2[0] = 5;   // hole 1: Al 4 (net 3), Bo 5, Cy 4, Di 5
        const cfg = { value: 1, net: net !== false, teamA: ['a1', 'a2'], teamB: ['b1', 'b2'] }; if (basis) cfg.birdieBasis = basis;
        return { code: 'UB1', players, scores: sc, pars: PARS, sis: SIS, hcpRules: { pct: 100, holes: 18 }, finishedAt: Date.now(), games: { umbrella: cfg } };
      };
      const run = (basis, net) => { const r = calcUmbrella(mk(basis, net)); const h1 = r.result.holeRows.find(x => x.hole === 1); return { aPts: r.result.aPts, bPts: r.result.bPts, h1: h1 ? [h1.aWins, h1.bWins] : null, money: r.money.a1 }; };
      out.legacy = run(undefined); out.gross = run('gross'); out.net = run('net'); out.grossGame = run(undefined, false);
      // ---- setup ----
      const tick = (el, v) => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
      window.showToast = () => {};
      ['Al', 'Bo', 'Cy', 'Di'].forEach((nm, i) => { try { addPlayerRow(nm, 'Q' + i, 0, false, true); } catch (e) {} });
      document.querySelectorAll('input[type=checkbox][id^="game-"]').forEach(x => { if (x.checked) tick(x, false); });
      tick(document.getElementById('game-umbrella'), true);
      const sel = document.getElementById('umbrella-birdie-basis');
      out.ui = sel ? { val: sel.value, opts: [...sel.options].map(o => o.value + '=' + o.textContent.trim()), label: (document.querySelector('label[for="umbrella-birdie-basis"]') || {}).textContent, inOpts: !!sel.closest('#opts-umbrella') } : null;
      let s = gatherSetup(); out.saveDefault = s && s.games.umbrella ? s.games.umbrella.birdieBasis : 'none';
      sel.value = 'net'; s = gatherSetup(); out.saveNet = s && s.games.umbrella ? s.games.umbrella.birdieBasis : 'none';
      const names = getCurrentSetupPlayers().map(x => x.name);
      const cfgOf = (u) => ({ players: names.map((x, i) => ({ id: 'p' + i, name: x, hcp: 0 })), games: { umbrella: Object.assign({ value: 1, teamA: ['p0', 'p1'], teamB: ['p2', 'p3'] }, u) } });
      applySavedConfig(cfgOf({ net: true })); out.reLegacyNet = sel.value;
      applySavedConfig(cfgOf({ net: false })); out.reLegacyGross = sel.value;
      applySavedConfig(cfgOf({ net: true, birdieBasis: 'gross' })); out.reGross = sel.value;
      applySavedConfig(cfgOf({ net: true, birdieBasis: 'net' })); out.reNet = sel.value;
      out.blurb = (GAME_BLURBS.umbrella || {}).body || '';
      return out;
    }, dark);
    ok(R.legacy.h1 && R.legacy.h1[0] - R.gross.h1[0] === 1, tag + ' hole 1: the net birdie wins the birdie point on legacy, not on gross', [R.legacy, R.gross]);
    ok(R.legacy.aPts === R.net.aPts && R.legacy.money === R.net.money, tag + ' saved without the option = net birdies (old totals unchanged)', [R.legacy, R.net]);
    ok(R.legacy.aPts - R.gross.aPts === 171, tag + ' gross: Al 18 net birdies (strokes on every hole) no longer win the birdie point (1+2+...+18 = 171 pts)', [R.gross, R.legacy]);
    ok(R.grossGame.aPts === 0 && R.grossGame.bPts === 0, tag + ' a gross Umbrella saved without the option is unchanged (no gross birdie, all square)', R.grossGame);
    ok(R.ui && R.ui.val === 'gross' && /^gross=Gross/.test(R.ui.opts[0]) && /^net=Net/.test(R.ui.opts[1]) && R.ui.inOpts, tag + ' setup: "Birdie point counts on" Gross (default) | Net', R.ui);
    ok(R.saveDefault === 'gross' && R.saveNet === 'net', tag + ' setup saves birdieBasis', [R.saveDefault, R.saveNet]);
    ok(R.reLegacyNet === 'net' && R.reLegacyGross === 'gross' && R.reGross === 'gross' && R.reNet === 'net', tag + ' reopening keeps the rule it was played under', [R.reLegacyNet, R.reLegacyGross, R.reGross, R.reNet]);
    ok(/gross by default/.test(R.blurb), tag + ' "?" help says gross by default', R.blurb);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
