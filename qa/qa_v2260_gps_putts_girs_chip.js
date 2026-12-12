// qa_v2260_gps_putts_girs_chip.js -- v2260 QA (tourney2), Tyler decision 5: the GPS Fewest Putts / Most GIRs pool chips
// while a cart is still out rank by rate (putts per hole putted -- lower is better; greens per hole played -- higher is
// better), not by the running count (which put whoever had played fewest holes "1st" in putts and last in GIRs).
// Unchanged once everyone has played the same number of holes. Chips only -- the pools pay exactly as before.
//   node qa_v2260_gps_putts_girs_chip.js golf-app.html
const L = require('./qa_v2260_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const { ctx, p, errs } = await L.openPage(b, 390, false, FILE);
  const chips = async (spec, today) => p.evaluate(async ([spec, today]) => {
    let E = __qaBuild(spec); if (today) E = __qaToday(E); __qaInstall(E, spec.me); const T = E.T; state.game = E.rows[0].data; supa = supa || {};
    const pay = await t2ComputeCombinedPayouts(T);
    window._t2FieldLead = {}; await _t2RefreshFieldLead(T.id); const o = { putts: {}, girs: {} };
    E.rows.forEach(r => r.data.players.forEach(pp => { window._gpsT2StatCache = null; const st = _gpsTourneyStatuses(r.data, pp.id);
      o.putts[pp.name] = (st.find(s => /puttsPool/.test(String(s.gk))) || {}).text || null; o.girs[pp.name] = (st.find(s => /girPool/.test(String(s.gk))) || {}).text || null; }));
    const sp = t2ComputeFieldSidePots(E.rows, t2EffectiveSidePots(T)); const pot = k => { const x = sp.perDay[0].pots.find(y => y.key === k); return { paying: x.paying, rows: x.rows.map(r => [r.name, r.money, r.stat, r.winner]) }; };
    return { o, putts: pot('putts'), girs: pot('girs'), nets: JSON.stringify(pay.rows.map(r => [r.name, r.net])) };
  }, [spec, !!today]);
  // Event B with Fewest Putts + Most GIRs pools; everyone shoots par on every hole, so a green in regulation = a 2-putt (or more).
  const two = () => L.PARS.map(() => 2);
  const PUTTS = {
    'Kevin Wells': L.PARS.map((x, i) => i < 6 ? 1 : 2),            // 30 putts in 18 (1.67 a hole), 12 greens
    'Tyler OConnor': two(), 'Rambo': two(), 'Rolo Castillo': two(), 'Tim Payne': two(), 'Heath Stanley': two(),   // 36 putts in 18 (2.00), 18 greens
    'Paul Husebo': [3, 3, 3, 3, 2, 2, 2, 2, 2].concat(new Array(9).fill(2)),      // thru 9: 22 putts (2.44 a hole), 9 greens of 9
    'Robert Homan': [1, 1, 1, 1, 2, 2, 2, 2, 2].concat(new Array(9).fill(2)) };   // thru 9: 14 putts (1.56 a hole), 5 greens of 9
  const mk = (id, stage3) => { const s = L.withGross(L.S.evB(), 1); s.id = id; s.settings.tourneySidePots = { lowNet: { on: true, value: 5 }, putts: { on: true, value: 5 }, girs: { on: true, value: 5 } };
    s.days[1].groups[2].stage = stage3; s.days[1].groups.forEach(G => { const pd = {}; const thru = G.stage === 'done' ? 18 : 9; G.players.forEach((pl, i) => { s.gross[pl.name + '#1'] = L.PARS.slice(); pd['d1g' + G.n + String.fromCharCode(97 + i)] = PUTTS[pl.name].map((v, h) => h < thru ? v : null); }); G.extra = { puttsData: pd }; });
    return s; };
  const rank = (rows, hi) => { const o = {}; rows.forEach(r => { const better = rows.filter(x => hi ? x[2] > r[2] : x[2] < r[2]).length + 1, tie = rows.filter(x => x[2] === r[2]).length > 1; o[r[0]] = (tie ? 'Tied ' : '') + better + (better === 1 ? 'st' : better === 2 ? 'nd' : better === 3 ? 'rd' : 'th'); }); return o; };

  // 1. live day, cart 3 thru 9
  const r = await chips(mk('T-pg1', 'thru9'), true);
  ok(r.putts.paying === false && r.girs.paying === false && r.putts.rows.every(m => m[1] === 0) && r.girs.rows.every(m => m[1] === 0), 'neither pool is paid while a cart is out', [r.putts.paying, r.girs.paying]);
  ok(r.o.putts['Robert Homan'] === '1st' && r.o.putts['Kevin Wells'] === '2nd', 'Fewest Putts: Robert (1.56 a hole thru 9) 1st, Kevin (1.67, finished) 2nd', r.o.putts);
  ok(['Tyler OConnor', 'Rambo', 'Rolo Castillo', 'Tim Payne', 'Heath Stanley'].every(k => r.o.putts[k] === 'Tied 3rd'), 'Fewest Putts: the five at 2.00 a hole read "Tied 3rd"', r.o.putts);
  ok(r.o.putts['Paul Husebo'] === '8th', 'Fewest Putts: Paul (22 putts in 9 holes, 2.44 a hole) is last, not 2nd for having played half a round', r.o.putts);
  ok(['Paul Husebo', 'Tyler OConnor', 'Rambo', 'Rolo Castillo', 'Tim Payne', 'Heath Stanley'].every(k => r.o.girs[k] === 'Tied 1st'), 'Most GIRs: Paul (9 of 9 greens) shares the lead with the players at 18 of 18', r.o.girs);
  ok(r.o.girs['Kevin Wells'] === '7th' && r.o.girs['Robert Homan'] === '8th', 'Most GIRs: Kevin (12 of 18) 7th, Robert (5 of 9) 8th', r.o.girs);
  // 2. a player with no putts logged yet has no rate: he is behind everyone who has one (he "led" with 0 putts)
  const S2 = mk('T-pg2', 'thru9'); S2.days[1].groups[2].extra.puttsData['d1g3a'] = new Array(18).fill(null);
  const r2 = await chips(S2, true);
  ok(r2.o.putts['Paul Husebo'] === '8th' && r2.o.putts['Robert Homan'] === '1st', 'Fewest Putts: no putts logged yet -> last, not "1st with 0 putts"', r2.o.putts);
  // 3. everyone has played the same number of holes: the chips rank by the count, as before (what the pools pay on)
  const r3 = await chips(mk('T-pg3', 'done'), false);
  ok(JSON.stringify(r3.o.putts) === JSON.stringify(rank(r3.putts.rows, false)) || Object.keys(r3.o.putts).every(k => r3.o.putts[k] === rank(r3.putts.rows, false)[k]), 'finished day: Fewest Putts chips rank by total putts, unchanged', [r3.o.putts, r3.putts.rows]);
  ok(Object.keys(r3.o.girs).every(k => r3.o.girs[k] === rank(r3.girs.rows, true)[k]), 'finished day: Most GIRs chips rank by greens hit, unchanged', [r3.o.girs, r3.girs.rows]);
  ok(r3.o.putts['Kevin Wells'] === '1st' && r3.o.girs['Kevin Wells'] === '8th' && r3.o.putts['Paul Husebo'] === '8th', 'finished day: Kevin 30 putts 1st / 12 greens last; Paul 40 putts last', [r3.o.putts, r3.o.girs]);
  ok(r3.putts.paying === true && JSON.stringify(r3.putts.rows.filter(m => m[1] > 0).map(m => [m[0], m[1]])) === JSON.stringify([['Kevin Wells', 35]]), 'finished day: Fewest Putts pays Kevin +35 (8 entries of 5), as before', r3.putts.rows);
  ok(r3.girs.paying === true && r3.girs.rows.filter(m => m[3]).length === 6 && Math.abs(r3.girs.rows.reduce((a, m) => a + m[1], 0)) < 1e-9, 'finished day: Most GIRs pays the six tied on 18 greens, zero-sum, as before', r3.girs.rows);
  // 4. same event with the day past and cart 3 stuck at 9: the pools pay on the count among those who finished (unchanged rule)
  const r4 = await chips(mk('T-pg4', 'thru9'), false);
  ok(r4.putts.paying === true && r4.putts.rows.filter(m => m[3]).map(m => m[0]).join() === 'Kevin Wells' && r4.putts.rows.find(m => m[0] === 'Robert Homan')[1] === -5, 'past day, cart 3 stuck at 9: Fewest Putts still pays Kevin; Robert (14 putts on half a card) cannot win it', r4.putts.rows);
  ok(!errs.length, 'no page errors', errs);
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_gps_putts_girs_chip ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
