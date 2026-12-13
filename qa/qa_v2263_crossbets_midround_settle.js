'use strict';
// qa_v2263_crossbets_midround_settle.js -- Tyler 12/12 (answer 4): "a cross bet can be added any time, and it counts ALL
// holes of the round, like one set at the start."
// PROOF test of the settlement engine, which v2263 does not change (so it passes on v2262 as well -- that is the point:
// opening the screen to every player adds no money path). For Match play, Nassau, Stroke play, Quota and a 3-player game:
//   1. the same bet saved mid-round (after 9 holes, by another player) settles exactly like the one saved before the start
//      -- while the round is at 9 holes, and again when it is finished;
//   2. a player whose cart has not started reads as waiting (pending), never dropped, and pays nothing yet;
//   3. nothing else in the event moves: every other game's payout lines are byte-identical with and without the bet,
//      each player's total moves by exactly his cross-bet money, and the cross bet is zero-sum
//      (a synthetic two-cart event with five cart games + the two real Kerbo fixtures of 10/24).
//   node qa_v2263_crossbets_midround_settle.js golf-app.html
const E = require('./_ev_lib.js');
const { F, HG, install, PARS18, SIS18, check, done, clone, c2 } = E;
const X = F('t2ComputeCrossGroupMatches'), COMB = F('t2ComputeCombinedPayouts');
const QA = __dirname;
const TID = 'qa-xb-2263';
const START = 1786800000000;
function cart(ci, names, hcps, o) {
  o = o || {}; const code = 'XB' + ci;
  const players = names.map((n, i) => ({ id: 't2p' + i + '-' + code, name: n, firstName: n.split(' ')[0], lastName: n.split(' ').slice(1).join(' '), hcp: hcps[i], rawHcp: hcps[i], baseHcp: hcps[i], teeLabel: 'Blue', playsGross: false }));
  const scores = {}; players.forEach((p, k) => { scores[p.id] = PARS18.map((par, h) => (o.holes != null && h >= o.holes) ? null : par + ((h * 7 + k * 3 + ci * 5) % 4) - 1); });
  const ids = players.map(p => p.id), nms = players.map(p => p.name);
  return { code, players, scores, pars: PARS18.slice(), sis: SIS18.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127 }],
    hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18, noHandicaps: false }, course: 'QA Course', courseId: 'qa-course',
    games: { skins: { value: 1, net: true, participants: ids, participantNames: nms },
             nassau: { value: 2, format: 'stroke', net: true, segments: 'fbo', participants: ids.slice(0, 2), participantNames: nms.slice(0, 2), pair: nms.slice(0, 2) },
             match: { value: 3, net: true, participants: ids.slice(2, 4), participantNames: nms.slice(2, 4), pair: nms.slice(2, 4) },
             stableford: { value: 1, net: true, participants: ids, participantNames: nms },
             quota: { value: 1, basis: 'auto', participants: ids, participantNames: nms } },
    cellAt: { scores: {} }, createdAt: START + ci, updatedAt: ((o.holes != null && o.holes < 18) ? Date.now() : START) /* v2271 (Tyler 12/12 decisions 1-4): a cart that is still playing was touched today -- a cart last touched on an earlier day is now closed out */, finishedAt: o.holes != null && o.holes < 18 ? null : START + 20000000 + ci,
    t2: { tournamentId: TID, day: 1, groupId: 'grp-' + ci, group: ci + 1, dayGameKeys: [] } };
}
const NA = ['Tyler OConnor', 'Kevin Wells', 'Rolo Castillo', 'Heath Stanley'], NB = ['Chris Curry', 'Steve Miller', 'Josh Varnado', 'Fred Hall'];
const carts = holes => [cart(0, NA, [4, 10, 16, 7], { holes }), cart(1, NB, [17, 4, 10, 8], { holes })];
const ev = bets => ({ id: TID, name: 'QA v2263', num_days: 1, status: 'active', settings: { type: 'oneday', tz: 'America/Chicago', dayGames: {}, groupGames: {}, crossBets: bets ? { 1: bets } : {} } });
const BETS = {
  'Match play':            { kind: 'match', names: ['Kevin Wells', 'Steve Miller'], value: 5, net: true, per: false, format: 'match', segments: 'o' },
  'Nassau':                { kind: 'nassau', names: ['Tyler OConnor', 'Chris Curry'], value: 2, net: true, per: false, format: 'stroke', segments: 'fbo', carry: false },
  'Stroke play (per)':     { kind: 'stroke', names: ['Rolo Castillo', 'Josh Varnado'], value: 1, net: true, per: true, format: 'stroke', segments: 'o' },
  'Quota':                 { kind: 'quota', names: ['Heath Stanley', 'Fred Hall'], value: 4, net: true, per: false, format: 'stroke', segments: 'o' },
  'Stroke play, 3 players': { kind: 'stroke', names: ['Tyler OConnor', 'Steve Miller', 'Josh Varnado'], value: 3, net: false, per: false, format: 'stroke', segments: 'o' }
};
const early = b => Object.assign({}, b, { savedAt: START - 3600000, by: 'Tyler OConnor', byUid: 'u-organizer' });        // set before the start, by the organizer
const late = b => Object.assign({}, b, { savedAt: START + 7200000, by: 'Heath Stanley', byUid: 'u-heath' });              // added after 9 holes, by another player
const strip = o => JSON.parse(JSON.stringify(o, (k, v) => (k === 'savedAt' || k === 'at' || k === 'by' || k === 'byUid') ? undefined : v));
const same = (a, b) => JSON.stringify(strip(a)) === JSON.stringify(strip(b));
async function pay(t, rounds) { HG.S.rounds = rounds; install({ tid: t.id, t, rounds }); const p = await COMB(t); return p; }
const others = p => JSON.stringify(((p && p.byGame) || []).filter(x => x.key !== 'Cross-group games'));
const crossOf = p => { const x = ((p && p.byGame) || []).find(g => g.key === 'Cross-group games'); return (x && x.money) || {}; };
const netOf = p => { const o = {}; ((p && p.rows) || []).forEach(r => { o[String(r.id)] = c2(r.net); }); return o; };
const total = m => c2(Object.values(m).reduce((a, b) => a + (Number(b) || 0), 0));

(async () => {
  await new Promise(r => setTimeout(r, 1500));
  for (const name of Object.keys(BETS)) {
    const b = BETS[name];
    // ---- 1. after 9 holes: mid-round add == set before the start
    { const R = carts(9), rows = R.map(g => ({ data: g }));
      const a = X(ev({ x1: early(b) }), rows), m = X(ev({ x1: late(b) }), rows);
      check(name + ': at 9 holes, a bet added now reads exactly like one set before the start', same(a, m), JSON.stringify(strip(m)).slice(0, 300));
      const all = [].concat(m.matches, m.nassaus, m.nassauGroups);
      check(name + ': at 9 holes the bet is live and still open (pending), nothing dropped', all.length === 1 && m.dropped.length === 0 && m.pendingAny === true, JSON.stringify({ n: all.length, dropped: m.dropped, pend: m.pendingAny }));
      // it counts the nine already played, not just the holes after it was added
      const played = JSON.stringify(all[0]);
      const none = X(ev({ x1: late(b) }), carts(0).map(g => ({ data: g })));
      const zero = JSON.stringify([].concat(none.matches, none.nassaus, none.nassauGroups)[0] || null);
      check(name + ': the nine holes played BEFORE it was added are in it (not a fresh start from hole 10)', played !== zero && /"(thru|through|holesPlayed|played|holes)"/.test(played), played.slice(0, 200)); }
    // ---- finished round: identical settlement, identical payout
    { const R1 = carts(18), R2 = carts(18);
      const a = X(ev({ x1: early(b) }), R1.map(g => ({ data: g }))), m = X(ev({ x1: late(b) }), R2.map(g => ({ data: g })));
      check(name + ': finished, the mid-round bet settles exactly like the one set before the start', same(a, m) && !m.pendingAny && m.dropped.length === 0);
      const p0 = await pay(ev(null), carts(18)), pE = await pay(ev({ x1: early(b) }), carts(18)), pL = await pay(ev({ x1: late(b) }), carts(18));
      check(name + ': event payout rows are identical for the early and the mid-round bet', JSON.stringify(pE.rows) === JSON.stringify(pL.rows) && JSON.stringify(pE.byGame) === JSON.stringify(pL.byGame));
      check(name + ': every other game\'s payout lines are byte-identical with and without the bet', others(p0) === others(pL), others(pL).slice(0, 200));
      const cm = crossOf(pL), n0 = netOf(p0), n1 = netOf(pL);
      check(name + ': the cross bet is zero-sum and moves some units', total(cm) === 0 && Object.values(cm).some(v => v !== 0), JSON.stringify(cm));
      const diffOk = Object.keys(n1).every(k => c2(n1[k] - (n0[k] || 0)) === c2(cm[k] || 0));
      check(name + ': each player\'s event total moves by exactly his cross-bet units, nobody else moves', diffOk && Object.keys(cm).filter(k => cm[k]).every(k => b.names.map(n => n.toLowerCase()).indexOf(k) >= 0), JSON.stringify({ cm }));
      check(name + ': only the players named in the bet have cross-bet units', Object.keys(cm).filter(k => cm[k]).length <= b.names.length); }
    // ---- 2. the other cart has not started
    { const R = [carts(9)[0]];
      const m = X(ev({ x1: late(b) }), R.map(g => ({ data: g })));
      const t2 = ev({ x1: late(b) }); t2.num_days = 1;
      const waits = (m.dropped || []).filter(d => d.pending) .length + [].concat(m.matches, m.nassaus, m.nassauGroups).filter(x => x.pending || x.waiting || x.settled === false).length;
      const hard = (m.dropped || []).filter(d => !d.pending);
      // one launched cart + another still to launch: the event harness reports the day as open through the unfinished card
      check(name + ': a player whose cart has not started reads as waiting, not dropped', waits >= 1 && hard.length === 0 && m.pendingAny === true, JSON.stringify(m.dropped).slice(0, 300));
      const p0 = await pay(ev(null), [carts(9)[0]]), p1 = await pay(t2, [carts(9)[0]]);
      check(name + ': while he waits nobody is paid or charged for the bet, and the started cart\'s games do not move', others(p0) === others(p1) && Object.values(crossOf(p1)).every(v => !v) && JSON.stringify(netOf(p0)) === JSON.stringify(netOf(p1)), JSON.stringify(crossOf(p1))); }
  }
  // ---- 3. the real Kerbo fixtures (10/24): add a bet between two real players, everything else stands
  for (const [label, file, rowsKey, bet] of [
    ['Kerbo field skins + CTP (8 players)', 'fixture_kerbo_fieldskins_2026-10-24.json', 'raw', { kind: 'stroke', names: ['Mike Davison', 'Jeremy Waddle'], value: 5, net: true, per: false, format: 'stroke', segments: 'o' }],
    ['Kerbo cross match (4 players)', 'fixture_kerbo_crossmatch_2026-10-24.json', 'rows', { kind: 'quota', names: ['Gregory Jackson', 'Larry Perkins'], value: 5, net: true, per: false, format: 'stroke', segments: 'o' }]]) {
    const fx = require(QA + '/' + file);
    const mkT = withBet => { const t = clone(fx.t); t.num_days = t.num_days || 1; t.settings = t.settings || {}; if (withBet) t.settings.crossBets = { 1: { xq: late(bet) } }; return t; };
    const rounds = () => clone(fx[rowsKey]).map(r => r.data || r);
    const p0 = await pay(mkT(false), rounds()), p1 = await pay(mkT(true), rounds());
    check(label + ': the event still pays out', !!(p0 && p1 && p0.rows && p1.rows));
    if (!(p0 && p1)) continue;
    const key = g => g.key === 'Cross-group games';
    const before = (p0.byGame || []).filter(g => !key(g)), after = (p1.byGame || []).filter(g => !key(g));
    check(label + ': every other game\'s payout lines are byte-identical after a player adds a cross bet', JSON.stringify(before) === JSON.stringify(after));
    const c0 = crossOf(p0), c1 = crossOf(p1), n0 = netOf(p0), n1 = netOf(p1);
    const delta = {}; Object.keys(Object.assign({}, c0, c1)).forEach(k => { const d = c2((c1[k] || 0) - (c0[k] || 0)); if (d) delta[k] = d; });
    check(label + ': the new bet is zero-sum and touches only its two players', total(delta) === 0 && Object.keys(delta).every(k => bet.names.map(n => n.toLowerCase()).indexOf(k) >= 0), JSON.stringify(delta));
    // The event total is each player's games added up and then squared to zero to the cent. On a fixture whose pots do not
    // divide evenly (8.33 / 3.89 here) the one stray cent can land on a different player once the order of the totals
    // changes -- existing behaviour for ANY cross bet, reported, not changed here. So: exact to within that one cent.
    const off = Object.keys(Object.assign({}, n0, n1)).map(k => c2(c2((n1[k] || 0) - (n0[k] || 0)) - c2(delta[k] || 0))).filter(v => v !== 0);
    check(label + ': event totals move by exactly the bet (a stray rounding cent at most) and still add up to zero', off.every(v => Math.abs(v) <= 0.011) && off.length <= 2 && total(n1) === 0 && total(n0) === 0, JSON.stringify({ n0, n1, delta }));
    if (off.length) console.log('  note: ' + label + ' -- the rounding cent moved between two players (' + off.join(', ') + ')');
    check(label + ': the bets that were already there settle the same', JSON.stringify((p0.cross && p0.cross.matches) || []) === JSON.stringify((p1.cross && p1.cross.matches) || []));
  }
  done('qa_v2263_crossbets_midround_settle');
})();
