// qa_v2260_gps_low_net_chip.js -- v2260 QA (tourney): the GPS Low Net pool chip while a cart is still out ranks by net
// to par over the holes played, not by strokes so far (which put whoever had played fewest holes "1st").
//   node qa_v2260_gps_low_net_chip.js golf-app.html
const L = require('./qa_v2260_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const { ctx, p, errs } = await L.openPage(b, 390, false, FILE);
  const chips = async (spec) => p.evaluate(async (spec) => {
    const E = __qaToday(__qaBuild(spec)); __qaInstall(E, spec.me); const T = E.T; state.game = E.rows[0].data; supa = supa || {};
    const pay = await t2ComputeCombinedPayouts(T); const snap = JSON.stringify(pay.rows.map(r => [r.id, r.net]));
    window._t2FieldLead = {}; await _t2RefreshFieldLead(T.id); const o = {};
    E.rows.forEach(r => r.data.players.forEach(pp => { window._gpsT2StatCache = null; o[pp.name] = (_gpsTourneyStatuses(r.data, pp.id).find(s => /lowNet/.test(String(s.gk))) || {}).text || null; }));
    const sp = t2ComputeFieldSidePots(E.rows, t2EffectiveSidePots(T)); const ln = sp.perDay[0].pots.find(x => x.key === 'lowNet');
    return { o, snap, money: ln.rows.map(r => [r.name, r.money]), paying: ln.paying };
  }, spec);
  // event B, played today; the cart that is only thru 9 (Paul, Robert) is playing badly: triple and double bogeys
  const B = L.withGross(L.S.evB(), 1);
  B.gross['Paul Husebo#1'] = L.PARS.map(x => x + 3); B.gross['Robert Homan#1'] = L.PARS.map(x => x + 3);
  const r = await chips(B);
  ok(r.paying === false && r.money.every(m => m[1] === 0), 'Low Net is not paid while a cart is out', r.money);
  ok(/8th|7th/.test(r.o['Paul Husebo'] || '') && /8th|7th/.test(r.o['Robert Homan'] || '') && !/1st/.test(r.o['Paul Husebo'] || ''), 'the two players at +3 a hole thru 9 are at the bottom, not "1st"', r.o);
  ok(/^Tied 1st$/.test(r.o['Tim Payne'] || '') && /^Tied 1st$/.test(r.o['Kevin Wells'] || '') && /^Tied 1st$/.test(r.o['Rambo'] || ''), 'the three finished at net -1 share the lead', r.o);
  ok(/^6th$/.test(r.o['Tyler OConnor'] || ''), 'Tyler (net +6, finished) is 6th, ahead of the two at +20 thru 9', r.o);
  // event A, everyone finished: ranks by net strokes exactly as before (what the pool pays on)
  const A = L.withGross(L.S.evA(), 1);
  const a = await chips(A);
  ok(/^Tied 3rd$/.test(a.o['Kevin Wells'] || '') && /^Tied 3rd$/.test(a.o['Rambo'] || '') && /^7th$/.test(a.o['Heath Stanley'] || '') && /^1st$/.test(a.o['MC Donk'] || ''), 'a finished day is unchanged (Kevin / Rambo tied 3rd, Heath 7th, MC 1st)', a.o);
  ok(a.paying === true && JSON.stringify(a.money.filter(m => m[1] > 0)) === JSON.stringify([['MC Donk', 70]]), 'and the pool pays the same winner the same units (MC +70)', a.money);
  ok(!errs.length, 'no page errors', errs);
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_gps_low_net_chip ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
