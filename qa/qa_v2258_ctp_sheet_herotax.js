// qa/qa_v2258_ctp_sheet_herotax.js -- Tyler 12/11: "make sure that screen supports the hero tax if it is on."
// The Who was closest? sheet states the hole's rule and what the picked winner's score does; the field engine pays it.
//   node qa/qa_v2258_ctp_sheet_herotax.js golf-app.html [shotsPrefix]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures_v2253_bunker86.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const tag = W + 'px';
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 3 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const run = (extra, pickIdx) => p.evaluate(async (o) => {
      if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
      const g = JSON.parse(JSON.stringify(o.G)); g.code = 'HT' + Math.floor(Math.random() * 1e6); g.ctpData = {}; delete g.groupGames;
      g.games.ctp = Object.assign({ holes: [4, 8, 12, 17], value: 5, fieldOnly: true }, o.extra);
      saveGame = async () => true; state.game = g; state.currentHole = 8; state.viewOnlyMode = false;
      document.querySelectorAll('#bg-ctp-sheet').forEach(x => x.remove());
      bgCtpSheetOpen(8); await new Promise(r => setTimeout(r, 120));
      if (o.pickIdx != null) { document.querySelectorAll('#bg-ctp-sheet .bg-ctp-p')[o.pickIdx].click(); await new Promise(r => setTimeout(r, 120)); }
      const ov = document.getElementById('bg-ctp-sheet'); const v = ov.querySelector('.bg-ctp-verdict'); const r = ov.querySelector('.bg-ctp-rule');
      return { rule: r ? r.textContent : '', verdict: v ? v.textContent : '', cls: v ? v.className : '', over: document.documentElement.scrollWidth > innerWidth };
    }, { G, extra, pickIdx, dark });
    // hole 8 (par 3): Rolo 5 (double), Kevin 4 (bogey), Tyler 3 (par)
    const A = await run({ heroTax: true, parReq: true }, 0);
    ok(/Hero Tax on/.test(A.rule) && /^💸 Hero Tax: Rolo made double — gives 5 to every other player in the field\.$/.test(A.verdict) && /bg-ctp-tax/.test(A.cls) && !A.over, tag + ': Hero Tax on, Rolo closest with a double: the sheet says he pays 5 to everyone', A);
    if (SH) await p.locator('#bg-ctp-sheet .modal').screenshot({ path: SH + '_tax_' + W + (dark ? '_dark' : '') + '.png' });
    const B = await run({ heroTax: true, parReq: true }, 2);
    ok(/^✅ Tyler made par — wins the hole\.$/.test(B.verdict) && /bg-ctp-ok/.test(B.cls), tag + ': Tyler closest with par: wins the hole', B);
    const C = await run({ parReq: true }, 1);
    ok(/^Par or better to win it/.test(C.rule) && /Kevin made bogey — par or better to win it, so the hole scores nothing\./.test(C.verdict), tag + ': par-or-better only: a bogey pays nothing (no tax)', C);
    const D = await run({ mode: 'pool', heroTax: true }, 0);
    ok(!D.rule && !D.verdict, tag + ': one pool for the round: no rule line, no verdict (the pool has neither)', D);
    const E2 = await run({}, 0);
    ok(!E2.rule && !E2.verdict, tag + ': plain CTP: nothing extra', E2);
    // the engine charges what the sheet says: Rolo closest on 8 with heroTax across the 6-player field
    const M = await p.evaluate((G) => {
      const A = JSON.parse(JSON.stringify(G)); A.finishedAt = 1; A.games.ctp = { holes: [4, 8, 12, 17], value: 5, fieldOnly: true, heroTax: true, parReq: true }; A.ctpData = { 8: { pid: 't2p0-1797015294757-1d29', ft: 20, in: 0 } };
      const B = { code: 'B2', t2: A.t2, pars: A.pars, finishedAt: 1, games: { ctp: A.games.ctp }, players: [{ id: 'p', name: 'Paul Copioli' }, { id: 'r', name: 'Rich Lemieux' }, { id: 't', name: 'Tar Heel Boy' }], scores: { p: A.pars.slice(), r: A.pars.slice(), t: A.pars.slice() }, ctpData: {} };
      const r = t2ComputeFieldCtp([{ data: A }, { data: B }]); const L = (r && (Array.isArray(r) ? r : (r.money || r.totals))) || []; return L.map(x => x.first + ' ' + x.net);
    }, G);
    ok(M.indexOf('Rolo -25') >= 0 && M.filter(x => / 5$/.test(x)).length === 5, tag + ': the field engine charges it: Rolo −25, everyone else +5', M);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2258_ctp_sheet_herotax on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2258_ctp_sheet_herotax on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
