// qa/qa_v2182_games_ctp_tee_par.js -- v2182 Tyler decision Q8: Closest to the Pin "must make par" / Hero Tax judges each closest
// player against HIS OWN tee par (like Par 3 Greenie): group CTP and the event's field CTP.
//   node qa/qa_v2182_games_ctp_tee_par.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ({ EV, dark }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {};
      const out = {};
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const WP = PARS.slice(); WP[3] = 4;   // hole 4: par 3 on the card (Blue), par 4 from the White tee
      // hole 4 CTP; `who` is closest with `score`
      const mk = (who, score, rule) => {
        const players = [{ id: 'a', name: 'Al Ace', hcp: 0, teeLabel: 'Blue' }, { id: 'b', name: 'Bo Bee', hcp: 0, teeLabel: 'Blue' }, { id: 'w', name: 'Wi White', hcp: 0, teeLabel: 'White' }];
        const sc = {}; players.forEach(x => { sc[x.id] = PARS.slice(); }); sc[who][3] = score;
        const cfg = Object.assign({ value: 5, holes: [4], participants: ['a', 'b', 'w'] }, rule);
        return { code: 'CT1', players, scores: sc, pars: PARS, sis: SIS, teePars: { White: WP }, tees: [{ label: 'Blue' }, { label: 'White' }], hcpRules: { pct: 100, holes: 18 }, finishedAt: Date.now(), ctpData: { 4: { pid: who, ft: 6, in: 0 } }, games: { ctp: cfg } };
      };
      const run = (who, score, rule) => { const r = calcCtp(mk(who, score, rule)); return { me: r.money[who], ev: (r.events || []).map(e => ({ noPar: !!e.noPar, hero: !!e.heroTax })) }; };
      out.whiteFourPar = run('w', 4, { parReq: true });     // a 4 is par from the White tee: collects
      out.whiteFiveHero = run('w', 5, { heroTax: true });   // bogey from his tee: Hero Tax
      out.whiteFourHero = run('w', 4, { heroTax: true });
      out.blueFourPar = run('a', 4, { parReq: true });      // a 4 on the Blue card par 3: still worse than par
      out.blueThreePar = run('a', 3, { parReq: true });
      // ---- field CTP (event): Tyler is closest on hole 8 (card par 3); he plays a tee where 8 is a par 4 and makes 4 ----
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)) }));
      rows.forEach(r => { r.data.games.ctp.parReq = true; });
      const pine = rows.find(r => r.code === 'PINE27').data; const ty = pine.players.find(x => x.id === 'g1b'), kv = pine.players.find(x => x.id === 'g1a');
      const fwd = pine.pars.slice(); fwd[7] = 4; fwd[11] = 3; pine.teePars = { Red: fwd }; ty.teeLabel = 'Red';
      pine.scores[ty.id][7] = 4; pine.scores[kv.id][11] = 4;   // Kevin (Blue) makes 4 on the par-3 12th
      const F = t2ComputeFieldCtp(rows); const d = F.perDay[0];
      const h8 = d.holes.find(x => x.hole === 8), h12 = d.holes.find(x => x.hole === 12);
      out.field = { h8: { par: h8.par, noPar: h8.noPar, w: h8.winnerFirst }, h12: { par: h12.par, noPar: h12.noPar }, ty: (F.totals.find(x => x.first === 'Tyler') || {}).net };
      return out;
    }, { EV, dark });
    ok(R.whiteFourPar.me === 10 && !R.whiteFourPar.ev[0].noPar, tag + ' group CTP: a 4 from the White tee (his par 4) collects', R.whiteFourPar);
    ok(R.whiteFiveHero.me === -10 && R.whiteFiveHero.ev[0].hero, tag + ' group CTP: a 5 from the White tee pays the Hero Tax', R.whiteFiveHero);
    ok(R.whiteFourHero.me === 10 && !R.whiteFourHero.ev[0].hero, tag + ' group CTP Hero Tax: par from his own tee is no Hero Tax', R.whiteFourHero);
    ok(R.blueFourPar.me === 0 && R.blueFourPar.ev[0].noPar, tag + ' group CTP: a 4 on the Blue par 3 is still worse than par', R.blueFourPar);
    ok(R.blueThreePar.me === 10, tag + ' group CTP: a 3 on the Blue par 3 collects', R.blueThreePar);
    ok(R.field.h8.par === 4 && !R.field.h8.noPar && R.field.h8.w === 'Tyler', tag + ' field CTP: judged on Tyler\'s own tee par (4) -- he collects', R.field);
    ok(R.field.h12.par === 3 && R.field.h12.noPar, tag + ' field CTP: Kevin\'s 4 on the Blue par 3 is still worse than par', R.field);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
