// qa_v2260_pot_of_gold_help.js -- games QA 04.
// Pot of Gold, Carry ties OFF: the app pays NOBODY on a tied hole (calcPotOfGold, v823 -- Tyler: a tied hole is void,
// it does not split among those tied). The Games help said a tie "splits that hole's prize pool among the players
// who tied". The help now says what the app does; the payout is unchanged (checked here both ways).
//   Hand check: 4 players, gross, base 1 -> the SI-1 hole is an 18 pot. Two players tie for low on it.
//     carry OFF: 0 / 0 / 0 / 0 on that hole (the help used to promise +4.5 / +4.5 / -4.5 / -4.5).
//     carry ON : the 18 rolls to the next hole played; win that one outright (its own 16 + 18 = 34 pot, 8.5 a man):
//                winner +25.5, the other three -8.5 each.
//   node qa_v2260_pot_of_gold_help.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const R = await p.evaluate(() => {
    console.warn = () => {}; const out = {};
    // the Pot of Gold entry of the Games help
    const sum = [...document.querySelectorAll('summary')].find(s => /Pot of Gold/.test(s.textContent) && s.parentElement && /Carryover/.test(s.parentElement.textContent));
    const para = sum ? [...sum.parentElement.querySelectorAll('p')].find(x => /Carryover/.test(x.textContent)) : null;
    out.help = para ? para.textContent.replace(/\s+/g, ' ').trim() : null;
    out.setup = (document.getElementById('potofgold-carry') ? document.getElementById('potofgold-carry').closest('label').textContent.replace(/\s+/g, ' ').trim() : null);
    // the engine: hole 1 is SI 1 (an 18 pot at base 1), hole 2 is SI 3 (16)
    const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [1,3,5,7,9,11,13,15,17,2,4,6,8,10,12,14,16,18];
    const mk = (carry) => { const players = ['Ann A', 'Bob B', 'Cal C', 'Dee D'].map((nm, i) => ({ id: 'p' + i, name: nm, hcp: 0, rawHcp: 0, baseHcp: 0 }));
      const scores = { p0: [4, 4], p1: [4, 5], p2: [5, 5], p3: [6, 5] }; Object.keys(scores).forEach(k => { scores[k] = scores[k].concat(new Array(16).fill(null)); });
      return { code: 'POG', players, scores, pars: PARS, sis: SIS, hcpRules: { pct: 100, holes: 18 }, games: { potofgold: { net: false, carry: carry, base: 1, potMode: 'split' } } }; };
    const off = calcPotOfGold(mk(false)), on = calcPotOfGold(mk(true));
    out.off = off && off.money; out.on = on && on.money; out.offH1 = off && (off.results || off.result || []).find && ((off.results || []).find(r => r.hole === 1) || null);
    return out;
  });
  ok(!!R.help, 'the Games help has a Pot of Gold "Carryover" paragraph', R.help);
  ok(R.help && !/splits that hole/.test(R.help) && !/among the players who tied/.test(R.help), 'the help no longer says a tie splits the hole among the tied players', R.help);
  ok(R.help && /Off, a tie just voids that hole.s prize pool/.test(R.help) && /nobody wins it/.test(R.help), 'the help says: with carry off a tied hole is void, nobody wins it', R.help);
  ok(R.help && /rolls onto the next hole/.test(R.help), 'the carry-on half of the sentence is unchanged', R.help);
  // engine, hand-checked
  ok(R.off && JSON.stringify([R.off.p0, R.off.p1, R.off.p2, R.off.p3]) === '[12,-4,-4,-4]', 'carry OFF: the tied 18 pot pays nobody; hole 2 (16 pot, 4 a man) pays Ann +12, the rest -4', R.off);
  ok(R.offH1 && R.offH1.voided === true && R.offH1.tied === true, 'carry OFF: the engine marks the tied hole void', R.offH1);
  ok(R.on && JSON.stringify([R.on.p0, R.on.p1, R.on.p2, R.on.p3]) === '[25.5,-8.5,-8.5,-8.5]', 'carry ON: the 18 rolls onto hole 2 (34 pot, 8.5 a man): Ann +25.5, the rest -8.5', R.on);
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2260_pot_of_gold_help on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2260_pot_of_gold_help on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
