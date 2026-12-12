// qa_v2263_pin_banker_ctp_takes_bank.js -- PIN for Tyler's decision #6 ("Closest-to-the-pin taking the bank: leave as is").
// The rule as it stands in v2262, pinned so it cannot drift:
//   on the hole after a par 3, whoever was closest to the pin banks; the player whose turn it was LOSES that turn --
//   he does not get it back on the next hole; the rotation carries on by hole as if he had banked.
// This is a pin, not a fix: it passes on v2262 and must keep passing.
//   node qa_v2263_pin_banker_ctp_takes_bank.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require((process.env.BG_REPO || '/home/claude/bad-golf-app') + '/qa/qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(() => {
    saveGame = async () => true; console.warn = () => {};
    const { mk, cat } = window.__G; const out = {};
    // pars: 4 4 5 3 4 4 4 3 4 | 4 4 3 4 5 4 5 3 4  -> par 3s on 4, 8, 12, 17
    const round = (o) => { const g = mk({ n: 4, finished: true, seed: 21 }); g.games.banker = Object.assign({}, cat(g).banker, { mode: 'rotation', order: 'setup', loserStart: 99, ctpBank: !!o.ctpBank }); g.bankerData = { holes: {}, picks: {} }; g.ctpData = {}; return g; };
    const who = g => { const a = []; for (let h = 1; h <= 18; h++) { const bk = getBankerForHole(g, h); a.push(bk ? bk.id : null); } return a; };
    const engine = g => { try { const r = calcBanker(g); const m = {}; (r.holeResults || []).forEach(x => { m[x.hole] = x.bankerId || (x.banker && x.banker.id) || x.bankerPid || null; }); if (!Object.keys(m).some(k => m[k])) m.keys = Object.keys((r.holeResults || [])[0] || {}); return m; } catch (e) { return { err: String(e) }; } };
    out.pars = round({}).pars;
    out.plain = who(round({ ctpBank: false }));
    { const g = round({ ctpBank: true }); out.onNoCtp = who(g); }                                        // option on, nothing marked
    { const g = round({ ctpBank: true }); g.bankerData.holes[4] = { ctpPid: 'P2' }; out.marked = who(g); out.markedEngine = engine(g);
      const g0 = round({ ctpBank: true }); const m1 = computeAllGameMoney(g).combined, m0 = computeAllGameMoney(g0).combined; out.sum = Object.values(m1).reduce((a, c) => a + c, 0); out.moneyMoved = JSON.stringify(m1) !== JSON.stringify(m0); }
    { const g = round({ ctpBank: true }); g.ctpData['4'] = { pid: 'P2', ft: 8 }; out.fromCtpGame = who(g); }  // no mark on the Banker panel: the CTP game's winner
    { const g = round({ ctpBank: true }); g.bankerData.holes[4] = { ctpPid: 'P0' }; out.ownTurn = who(g); }   // the closest player is the one whose turn it is anyway
    { const g = round({ ctpBank: false }); g.bankerData.holes[4] = { ctpPid: 'P2' }; out.optionOff = who(g); } // option off: a mark changes nothing
    { const g = round({ ctpBank: true }); g.bankerData.holes[4] = { ctpPid: 'P2' }; g.bankerData.holes[8] = { ctpPid: 'P3' }; g.bankerData.holes[12] = { ctpPid: 'P1' }; g.bankerData.holes[17] = { ctpPid: 'P0' }; out.all = who(g); }
    return out;
  });
  const rot = Array.from({ length: 18 }, (_, i) => 'P' + (i % 4));
  ok(R.pars[3] === 3 && R.pars[7] === 3 && R.pars[11] === 3 && R.pars[16] === 3, 'fixture: par 3s on holes 4, 8, 12 and 17', R.pars);
  ok(R.plain.join() === rot.join(), 'option off: the bank rotates one player a hole (P0, P1, P2, P3, P0 ...)', R.plain);
  ok(R.onNoCtp.join() === rot.join(), 'option on, nobody marked closest: plain rotation', R.onNoCtp);
  ok(R.optionOff.join() === rot.join(), 'option off: a closest-to-the-pin mark changes nothing', R.optionOff);
  // the pinned rule
  ok(R.marked[4] === 'P2', 'hole 5 (after the par-3 4th, P2 closest): P2 takes the bank', R.marked);
  ok(rot[4] === 'P0' && R.marked[4] !== 'P0', 'hole 5 was P0\'s turn: P0 does not bank it', R.marked);
  ok(R.marked[5] === 'P1', 'hole 6: the rotation carries on with P1 -- P0 does NOT get his turn back', R.marked);
  ok(R.marked.map((x, i) => i === 4 ? rot[i] : x).join() === rot.join(), 'every other hole is exactly the plain rotation (only hole 5 changed)', R.marked);
  ok(R.marked.indexOf('P0', 1) === 8, 'P0\'s next bank after hole 1 is hole 9 (his hole-5 turn is gone)', R.marked);
  ok(R.marked.filter(x => x === 'P0').length === R.plain.filter(x => x === 'P0').length - 1 && R.marked.filter(x => x === 'P2').length === R.plain.filter(x => x === 'P2').length + 1, 'over the round P0 banks one hole fewer and P2 one more', [R.plain.filter(x => x === 'P0').length, R.marked.filter(x => x === 'P0').length]);
  ok(!R.markedEngine.err && R.markedEngine[5] === 'P2' && R.markedEngine[6] === 'P1' && R.markedEngine[4] === 'P3', 'the units engine settles hole 5 with P2 as banker, hole 6 with P1 (hole 4 was P3)', R.markedEngine);
  ok(R.moneyMoved === true, 'and the round\'s units differ from the plain rotation (the option really is in the money)', R.moneyMoved);
  ok(Math.abs(R.sum) < 0.02, 'the round still sums to zero', R.sum);
  ok(R.fromCtpGame.join() === R.marked.join(), 'no mark on the Banker panel: the CTP game\'s own winner takes the bank the same way', R.fromCtpGame);
  ok(R.ownTurn.join() === rot.join(), 'the closest player is the one whose turn it was: nothing changes', R.ownTurn);
  { const want = rot.slice(); want[4] = 'P2'; want[8] = 'P3'; want[12] = 'P1'; /* hole 18 follows the par-3 17th */ want[17] = 'P0';
    ok(R.all.join() === want.join(), 'all four par 3s marked: only holes 5, 9, 13 and 18 go to the closest player; every other hole is the plain rotation', R.all); }
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_pin_banker_ctp_takes_bank on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_pin_banker_ctp_takes_bank on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
