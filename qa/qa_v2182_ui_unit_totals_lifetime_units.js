// qa/qa_v2182_ui_unit_totals_lifetime_units.js -- v2182 Tyler decisions Q27 + Q28 (wording).
//   Q27 "Unit totals" (sentence case) everywhere: the Board h2, the shared picture's section, the League settle card
//       (no "Unit Totals" string left in the app script; Round complete already said "Unit totals").
//   Q28 the Home / Stats tile that shows the lifetime units result is called "Lifetime units", not "Lifetime Games".
//   v2182 Tyler 12/03 home card B: and now just "Units" (the B card's short labels).
//   node qa/qa_v2182_ui_unit_totals_lifetime_units.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const SRC = fs.readFileSync(FILE, 'utf8');
  const LS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/v2179_flows_finished_9hole_ls.json'), 'utf8'));
  const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  // static: the code writes no "Unit Totals" / "Lifetime Games" label any more (comments may still mention them)
  const left = (SRC.match(/.{0,50}(?:<h\d>|['`])Unit Totals.{0,30}/g) || []);
  ok(!left.length, 'S1 no "Unit Totals" heading or string left in the page or the script', left.slice(0, 5));
  ok(/section\('Unit totals'\)/.test(SRC) && /id="lg-settle-card"><h2>Unit totals<\/h2>/.test(SRC), 'S2 the picture export section and the League settle card say "Unit totals"');
  ok(!/'Lifetime Games'/.test(SRC) && !/tile\(moneyTxt, 'Lifetime units'/.test(SRC) && /tile\(moneyTxt, 'Units'/.test(SRC), 'S3 the stat tile label is "Units" (v2182 Tyler 12/03 home card B; was "Lifetime units")');
  const b = await chromium.launch();
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.route(/supabase\.co/, r => r.abort()); await ctx.route(/^https?:/, r => r.abort());
    await ctx.addInitScript(ls => { if (!sessionStorage.getItem('__seeded')) { for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.setItem('__seeded', '1'); } }, LS);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const W8 = ms => new Promise(r => setTimeout(r, ms)); saveGame = async () => true;
      // a 4-player live round (Skins) on the Board
      const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const players = ['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins'].map((nm, i) => ({ id: 'p' + i, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ')[1], hcp: 4 + i, rawHcp: 4 + i, baseHcp: 4 + i }));
      const scores = {}; players.forEach((pl, i) => { scores[pl.id] = pars.map((v, h) => h < 12 ? v + ((h + i) % 3) - 1 : null); });
      const ids = players.map(x => x.id), nms = players.map(x => x.name);
      const g = { code: 'QA2182', players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'Buffalo Creek Golf Club', createdAt: Date.now() - 7200000, updatedAt: Date.now(),
        games: { skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids, participantNames: nms } } };
      state.game = g; state.viewOnlyMode = false;
      switchTab('board'); try { renderBoard(); } catch (e) {} await W8(1200);
      const su = document.getElementById('settle-up-card'); const h2 = su && su.querySelector('h2');
      const board = { h2: h2 ? h2.childNodes[0].textContent.trim() : null, txt: (document.getElementById('panel-board') || document.body).innerText };
      // Stats tile (signed in as the fixture's player)
      _authUser = { id: 'qa-uid', email: 'qa@x' }; isSignedIn = () => true; getMeName = async () => 'Tyler OConnor'; bgMyNames = () => ['Tyler OConnor'];
      state.game = null; switchTab('stats'); await W8(2500);
      const pn = document.getElementById('panel-stats'); const leaf = re => [...pn.querySelectorAll('*')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()));
      return { board, lu: [...pn.querySelectorAll('.bg-hk-t .bg-hk-l')].filter(e => e.textContent.trim() === 'Units').length, old: leaf(/^Lifetime units$/).length, lg: leaf(/^Lifetime games$/i).length };   // v2182 Tyler 12/03 home card B: "Units"
    }, dark);
    ok(R.board.h2 === 'Unit totals', tag + ' A1 Board: the section heading reads "Unit totals"', R.board.h2);
    ok(!/Unit Totals/.test(R.board.txt), tag + ' A2 Board: no "Unit Totals" anywhere on the screen');
    ok(R.lu >= 1 && R.old === 0 && R.lg === 0, tag + ' A3 Stats: the tile reads "Units" (no "Lifetime units" / "Lifetime Games")', R);
    ok(!errs.length, tag + ' Z no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
