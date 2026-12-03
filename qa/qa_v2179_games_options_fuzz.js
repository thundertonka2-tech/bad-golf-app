// qa/qa_v2179_games_options_fuzz.js -- every game x every option it has (pool/per-point, payouts, net/gross, handicap %, carry/
// tie rules, presses, team modes 2-man/4-man, manual quotas ...) x round shapes, with game data (banker bets/presses, hammer
// throws/folds, huckles, animals, marks, junk, 11's keeps). Invariants as in the engine fuzz.
//   node qa/qa_v2179_games_options_fuzz.js golf-app.html
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(() => { saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; showToast = () => {}; });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(() => {
    const { mk, cat, check, rnd } = window.__G; const out = { n: 0, fails: [], variants: 0 };
    const A2 = g => g.players.slice(0, 2).map(x => x.id), B2 = g => g.players.slice(2, 4).map(x => x.id);
    // key -> list of (g => override) variants
    const V = {
      skins: [{ mode: 'pool', buyin: 10, tieRule: 'none' }, { tieRule: 'split' }, { tieRule: 'none' }, { require: 'net' }, { require: 'gross', tieRule: 'split' }, { hcpPct: 50 }, { hcpPct: 0 }, { mode: 'pool', buyin: 0 }],
      nassau: [g => ({ instances: [Object.assign({}, cat(g).nassau.instances[0], { segments: 'fb', carry: true, birdiePay: 2, eaglePay: 5, hioPay: 10 })] }), g => ({ instances: [Object.assign({}, cat(g).nassau.instances[0], { net: false, carry: true })] }),
               g => { const i0 = cat(g).nassau.instances[0]; const ids = g.players.map(x => x.id), nm = g.players.map(x => x.name); return { instances: [Object.assign({}, i0, { participants: ids.slice(0, 2), participantNames: nm.slice(0, 2), pair: nm.slice(0, 2), format: 'match' }), Object.assign({}, i0, { participants: ids.slice(-2), participantNames: nm.slice(-2), pair: nm.slice(-2), format: 'stroke', carry: true })] }; }],
      match: [g => { const ids = g.players.map(x => x.id), nm = g.players.map(x => x.name); const mI = (a, b2, v, net) => ({ value: v, net, pair: [nm[a], nm[b2]], participants: [ids[a], ids[b2]], participantNames: [nm[a], nm[b2]] }); return { instances: [mI(0, 1, 10, true), mI(0, ids.length - 1, 5, false)] }; }],
      stroke: [{ net: false }, { hcpPct: 80 }, { buyin: 0 }],
      banker: [{ net: false }, { mode: 'pick' }, { birdieDouble: 'all', birdieMag: 'triple-eagle' }, { birdieDouble: 'off' }, { birdieBasis: 'net' }, { autoPress: true, autoPressDown: 2 }, { par3TriplePress: true }, { order: 'random' }, { loserStart: 10 }, { defaultBet: 0, value: 0 }],
      wolf: [{ net: false }, { pay: undefined }],
      hammer: [{ mode: 'individual' }, { carry: true }, { net: false }, { mode: 'individual', carry: true }],
      vegas: [g => ({ rotate: 'fixed', teamA: A2(g), teamB: B2(g) }), g => ({ rotate: 'switch9', teamA: A2(g), teamB: B2(g) }), { birdieBasis: 'net' }, { net: false }, { maxDoubles: 2 }],
      dvegas: [{ net: false }, { birdieBasis: 'net' }],
      sixes: [{ net: false }],
      splixSixes: [{ mode: 'pool', buyin: 10, value: 0, payout: 'winner' }, { mode: 'pool', buyin: 10, value: 0, payout: '8020' }, { net: true }],
      niners: [{ mode: 'pool', buyin: 10, value: 0, payout: 'winner' }, { mode: 'pool', buyin: 10, value: 0, payout: '8020' }, { blitz: true }, { net: false }],
      highLow: [{ birdieDouble: true }, { birdieDouble: true, birdieBasis: 'net' }, { net: false }],
      animals: [{ animals: ['gorilla', 'snake'] }, { value: 0 }],
      marks: [{ birdieBasis: 'net' }],
      hotPotato: [{ trigger: 'double bogey' }, { trigger: 'OB' }, { trigger: 'water' }, { maxDoubles: 2 }],
      stableford: [{ mode: 'pool', buyin: 10, value: 0, payout: 'winner' }, { mode: 'pool', buyin: 10, value: 0, payout: '8020' }, { net: false }],
      quota: [{ mode: 'pool', buyin: 10, value: 0, payout: 'winner' }, { mode: 'pool', buyin: 10, value: 0, payout: '8020' }, g => ({ basis: 'manual', quotas: g.players.reduce((o, x, i) => (o[x.id] = 20 + i * 3, o), {}) }), g => ({ basis: 'manual', quotas: {} })],
      teamQuota: [{ mode: 'pool', buyin: 10, value: 0 }, g => ({ teamMode: '4man', teamA: g.players.map(x => x.id), teamB: [] }), g => ({ basis: 'manual', quotas: g.players.reduce((o, x, i) => (o[x.id] = 18 + i, o), {}) })],
      teamMatch: [{ net: false }, { nextBall: true }],
      teamLowball: [{ net: false }, { nextBall: true }, g => ({ teamMode: '4man', teamA: g.players.map(x => x.id), teamB: [] })],
      ryderCup: [{ seg1: 'scramble', seg2: 'altshot', seg3: 'bestball' }, { net: false }, { seg1: 'bestball', seg2: 'bestball', seg3: 'bestball' }],
      scramble: [{ scoring: 'stroke' }, { teamHcp: true, teamHcpPcts: [35, 15] }, g => ({ teamMode: '4man', teamA: g.players.map(x => x.id), teamB: [] })],
      shamble: [{ balls: 2 }, { net: false }, { hcpPct: 50, minDrives: 3 }, g => ({ teamMode: '4man', teamA: g.players.map(x => x.id), teamB: [] })],
      comboScore: [{ net: false }, g => ({ teamMode: '4man', teamA: g.players.map(x => x.id), teamB: [] })],
      umbrella: [{ net: false }],
      p3greenie: [{ birdieOverride: true }, { ignore3Putt: true }, { bfEnabled: false }],
      birdiePool: [{ birdieBasis: 'net' }, { needBirdie: true }, { eagle: 0, hio: 0 }],
      lowNetPool: [{ hcpPct: 80 }, { value: 0 }],
      girPool: [{ value: 0 }], puttsPool: [{ value: 0 }],
      potofgold: [{ potMode: 'split' }, { potMode: 'split', bonus: true }, { potMode: 'split', carry: false }, { net: false, potMode: 'split' }, g => ({ base: null, values: g.pars.map((x, i) => i % 3), _legacyValues: true })],
      longDrive: [g => ({ holes: [2, 5], any: false }), { any: true, holes: [] }],
      ctp: [{ mode: 'pool' }, { heroTax: true, parReq: true }, { parReq: true }, g => ({ holes: g.pars.map((x, i) => x === 3 ? i + 1 : 0).filter(Boolean) })],
      longPutt: [{ value: 0 }],
      junk: [{ snake: 0 }],
      bingoBangoBongo: [{ value: 0 }],
      elevens: [{ payout: '8020' }, { payout: '7030' }, { net: false }, { hcpPct: 80 }],
      teamElevens: [{ payout: '8020' }, { net: false }]
    };
    const shapes = [{ n: 4, holes: 18, finished: true, seed: 31, tag: '4p/fin' }, { n: 4, holes: 18, thru: 12, seed: 32, tag: '4p/thru12' }, { n: 4, holes: 9, finished: true, seed: 33, tag: '4p/9h' }, { n: 3, holes: 18, finished: true, seed: 34, tag: '3p/fin' }, { n: 5, holes: 18, finished: true, leaver: true, seed: 35, tag: '5p/leaver' }, { n: 4, holes: 18, finished: true, tie: true, seed: 36, tag: '4p/tie' }, { n: 2, holes: 18, finished: true, seed: 37, tag: '2p/fin' }, { n: 4, holes: 18, finished: true, pickup: true, diffTee: true, hcps: [-3, 0, 18, 36], seed: 38, tag: '4p/pickup+plus' }];
    const addData = (g) => { const ids = g.players.map(x => x.id);
      for (let h = 1; h <= 18; h++) { g.bankerData.holes[h] = { playerBets: ids.reduce((o, id, i) => (o[id] = 1 + ((h + i) % 3), o), {}), presses: (h % 4 === 0) ? [{ playerId: ids[1 % ids.length], pressed: true }] : [], bankerRepresses: h % 7 === 0 ? 1 : 0, blindPress: h % 9 === 0 };
        g.hammerData.holes[h] = h % 5 === 0 ? { stake: 2, result: 'foldA' } : (h % 6 === 0 ? { stake: 4, result: 'play' } : { stake: 1, result: 'play', folded: h % 4 === 0 ? [ids[0]] : [] }); }
      g.huckleData = { huckles: [{ callerId: ids[0], opponentId: ids[1 % ids.length], segment: 'front', callHole: 5, nassauIdx: 0 }] };
      g.animalData = { 2: { gorilla: [ids[0]] }, 6: { snake: [ids[1 % ids.length]] }, 9: { shark: [ids[0]] } };
      g.elevensData = {}; ids.forEach((id, k) => { g.elevensData[id] = {}; for (let h = 1; h <= 18; h++) g.elevensData[id][h] = { v: (h + k) % 3 === 0 ? 'x' : 'k', at: 1 }; }); g.elevensData['T:A'] = {}; g.elevensData['T:B'] = {}; for (let h = 1; h <= 18; h++) { g.elevensData['T:A'][h] = { v: h % 3 ? 'k' : 'x', at: 1 }; g.elevensData['T:B'][h] = { v: h % 2 ? 'k' : 'x', at: 1 }; }
      g.shambleData = {}; for (let h = 1; h <= 18; h++) g.shambleData[h] = { pid: ids[h % ids.length], at: 1 };
      g.potatoData = { 2: { holder: [ids[0]] }, 4: { holder: [ids[1 % ids.length]] }, 8: { holder: [ids[0]] }, 15: { holder: [ids[ids.length - 1]] } };
      g.longDriveData = { pid: ids[0], byHole: { 2: { pid: ids[1 % ids.length] }, 5: { pid: ids[0] } } }; g.ctpData['8'] = { pid: ids[0], ft: 4, in: 2 };
    };
    Object.keys(V).forEach(k => V[k].forEach((ov, vi) => { out.variants++; shapes.forEach(sh => [false, true].forEach(zero => {
      const g = mk(sh); addData(g); if (zero) { Object.keys(g.bankerData.holes).forEach(h => { g.bankerData.holes[h].playerBets = {}; }); } let c = cat(g, zero)[k]; const o = typeof ov === 'function' ? ov(g) : ov; c = Object.assign({}, c, o); if (zero) ['value', 'buyin', 'defaultBet', 'birdie', 'eagle', 'hio', 'bfValue', 'base'].forEach(f => { if (typeof c[f] === 'number') c[f] = 0; });
      if (zero && Array.isArray(c.values)) c.values = c.values.map(() => 0);
      if (Array.isArray(c.instances) && zero) c.instances = c.instances.map(i => Object.assign({}, i, { value: 0 }));
      g.games[k] = c; const r = check(g, k + '#' + vi + JSON.stringify(typeof ov === 'function' ? 'fn' : ov).slice(0, 60) + ' ' + sh.tag + (zero ? '/$0' : '')); out.n++; r.bad.forEach(x => out.fails.push(x));
      if (zero && r.ag) { const rk = k === 'match' ? 'matchPlay' : k; const row = r.ag.byGame.find(b => b.key === rk); if (row && Object.values(row.money).some(v => Math.abs(v) > 0.001)) out.fails.push(k + '#' + vi + ' ' + sh.tag + ' $0 game moved units ' + JSON.stringify(row.money)); }
    })); }));
    return out;
  });
  const uniq = {}; R.fails.forEach(f => { const k = f.replace(/ \dp\/\S+/, '').replace(/[-\d.]+(?![^{]*})/g, '#').slice(0, 150); (uniq[k] = uniq[k] || []).push(f); });
  Object.keys(uniq).forEach(k => console.log('  FAIL x' + uniq[k].length + '  ' + uniq[k][0].slice(0, 500)));
  errs.forEach(e => console.log('  PAGEERROR ' + e));
  console.log('variants', R.variants, 'runs', R.n);
  console.log(R.fails.length || errs.length ? 'FAILED (' + R.fails.length + ')' : 'ALL ' + R.n + ' OPTION RUNS PASSED');
  await b.close(); process.exit(R.fails.length || errs.length ? 1 : 0);
})();
