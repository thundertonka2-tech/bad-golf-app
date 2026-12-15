// qa/qa_v2182_games_help_text.js -- v2182 Tyler decision Q9: the Low Net Pool, Wolf and Vegas help (setup "?" sheet + Info tab)
// say exactly what the app does -- and the engine is checked against each claim.   node qa/qa_v2182_games_help_text.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      console.warn = () => {};
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const info = re => { const d = [...document.querySelectorAll('details.bet-explainer')].find(x => re.test(N(x.querySelector('summary').textContent))); return d ? N(d.querySelector('.bet-body').textContent) : ''; };
      const out = { lownet: GAME_BLURBS.lownet.body, wolf: GAME_BLURBS.wolf.body, vegas: GAME_BLURBS.vegas.body, iLownet: info(/Low Net Pool/), iWolf: info(/Wolf \/ Captain/), iVegas: info(/^\S*\s*Vegas \(4 players/) };
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const P4 = [{ id: 'a', name: 'Al A', hcp: 0 }, { id: 'b', name: 'Bo B', hcp: 0 }, { id: 'c', name: 'Cy C', hcp: 0 }, { id: 'd', name: 'Di D', hcp: 0 }];
      const base = () => ({ code: 'HT', players: JSON.parse(JSON.stringify(P4)), scores: {}, pars: PARS, sis: SIS, hcpRules: { pct: 100, holes: 18 }, games: {} });
      // Vegas hole 1: A&B 4+5 = 45, C&D 5+6 = 56 -> 11 points x 0.25 = 2.75, split: +1.375 each winner
      { const g = base(); g.scores = { a: [4], b: [5], c: [5], d: [6] }; g.games.vegas = { value: 0.25, net: false, birdieBasis: 'gross', rotate: 'fixed', participants: ['a', 'b', 'c', 'd'] }; const r = calcVegas(g); out.vegasHole = [r.money.a, r.money.b, r.money.c, r.money.d]; }
      // Vegas both teams birdie on hole 1 (par 4): no flip, next hole doubles
      { const g = base(); g.scores = { a: [3, 4], b: [5, 5], c: [3, 4], d: [6, 6] }; g.games.vegas = { value: 1, net: false, birdieBasis: 'gross', rotate: 'fixed', participants: ['a', 'b', 'c', 'd'] }; const r = calcVegas(g); out.vegasBoth = r.holeResults.map(h => ({ m: h.multiplier, note: h.flipNote })); }
      // Wolf 2 v 2 hole (per man) and a Lone Wolf hole
      { const g = base(); g.scores = { a: [4, 4], b: [5, 5], c: [5, 5], d: [6, 6] }; g.wolfData = { holes: { 1: { choice: 'partner', partnerId: 'b' }, 2: { choice: 'lone' } } }; g.games.wolf = { value: 2, net: true, pay: 'man', participants: ['a', 'b', 'c', 'd'] };
        const r = calcWolf(g); out.wolf2 = r.money; }
      // Low Net Pool: everyone ties -> entries go back (nothing moves)
      { const g = base(); P4.forEach(x => g.scores[x.id] = PARS.slice()); g.finishedAt = Date.now(); g.games.lowNetPool = { value: 5, participants: ['a', 'b', 'c', 'd'] }; out.lnTie = calcLowNetPool(g); }
      return out;
    }, dark);
    // Low Net Pool
    ok(/own handicap slider/.test(R.lownet) && /replaces the round\'s percentage/.test(R.lownet) && /0% plays the pool gross/.test(R.lownet) && !/whatever the round/.test(R.lownet), tag + ' Low Net "?": its own slider, replaces the round %, 0% = gross', R.lownet);
    ok(/9-hole round/.test(R.lownet) && /everyone ties, the entries simply go back/.test(R.lownet) && /leaves the round still puts in/.test(R.lownet), tag + ' Low Net "?": nine, all-tie, leaver rules', R.lownet);
    ok(/Handicap for Low Net Pool/.test(R.iLownet) && !/whatever the round/.test(R.iLownet) && /entries just go back/.test(R.iLownet), tag + ' Low Net Info tab matches', R.iLownet);
    ok(R.lnTie === null, tag + ' engine: an all-way Low Net tie moves nothing (entries back)', R.lnTie);
    // Wolf
    ok(/3 or more players/.test(R.wolf) && /2x/.test(R.wolf) && /3x/.test(R.wolf) && /per man/.test(R.wolf) && /tied hole scores nothing/.test(R.wolf) && /Net \(the default/.test(R.wolf), tag + ' Wolf "?": players, 2x/3x, per man, ties, Net/Gross', R.wolf);
    ok(/2 v 2/.test(R.iWolf) && !/1v1 against the other two/.test(R.iWolf) && /Net \(the default/.test(R.iWolf) && !/Setup options: Units per hole\.$/.test(R.iWolf), tag + ' Wolf Info tab: 2 v 2 (not "1v1"), Net/Gross listed', R.iWolf);
    // hole 1: A&B (4) beat C&D (5) per man: C, D give 2 each, A, B take 2 each. hole 2 Lone Wolf (wolf = 2nd in order = b, 5) vs a 4 -> b gives 4 to each of 3
    ok(R.wolf2 && R.wolf2.a === 2 + 4 && R.wolf2.b === 2 - 12 && R.wolf2.c === -2 + 4 && R.wolf2.d === -2 + 4, tag + ' engine: 2 v 2 pays per man, Lone Wolf 2x against each', R.wolf2);
    // Vegas
    ok(/split between the two partners/.test(R.vegas) && /next hole doubles/.test(R.vegas) && /64x/.test(R.vegas), tag + ' Vegas "?": split, both-birdie rule, 64x cap', R.vegas);
    ok(/each Team A player \+1\.375/.test(R.iVegas) && /Both teams birdie/.test(R.iVegas), tag + ' Vegas Info tab: split example + both-birdie line', R.iVegas);
    ok(JSON.stringify(R.vegasHole) === '[1.375,1.375,-1.375,-1.375]', tag + ' engine: 11 points x 0.25 split -> +1.375 / -1.375', R.vegasHole);
    ok(R.vegasBoth && R.vegasBoth[0].m === 1 && /cancels/.test(R.vegasBoth[0].note) && R.vegasBoth[1].m === 2, tag + ' engine: both teams birdie -> no flip/double, next hole 2x', R.vegasBoth);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
