'use strict';
// qa/qa_v2098_cross_stroke_quota_one_game.js -- Tyler 11/28: "we should be able to do quota with multiple people not
// just two." -> Stroke play / Quota across groups with 3+ players is ONE game: the winner takes the units from every
// other player; tied winners split. Hand-computed against the real engine (t2ComputeCrossGroupMatches).
//   node qa/qa_v2098_cross_stroke_quota_one_game.js golf-app.html && node qa/qa_v2098_cross_stroke_quota_one_game.js www/index.html
const L = require('./v1998_lib.js');
const { F, check, money } = L;
const X = F('t2ComputeCrossGroupMatches'), B = F('bgT2CrossBetsBuild'), LBL = F('bgT2CrossBetLabel'), BM = F('bgXbetBuildMany'), ST = F('_t2SettleCrossGroupTotal');
const flat = (n, k) => Array(n).fill(k), SIS = [...Array(18).keys()].map(i => i + 1);
function grp(code, gid, specs, opts) {
  const g = L.mkRound(code, specs, Object.assign({ t2: true, groupId: gid, pars: flat(18, 4), sis: SIS }, opts || {}));
  g.players.forEach((p, i) => { p.hcp = specs[i].hcp; p.rawHcp = specs[i].hcp; p.baseHcp = specs[i].hcp; });
  g.t2.group = (opts && opts.group) || 1; return g;
}
const carts = (o) => { o = o || {};
  const a = grp('G1', 'g1', [{ name: 'Tyler OConnor', hcp: 2, scores: o.tyler || flat(18, 4) }, { name: 'Steve Miller', hcp: 6, scores: o.steve || flat(18, 5) }], { group: 1 });
  const b = grp('G2', 'g2', [{ name: 'Britt Hall', hcp: o.brittHcp == null ? 20 : o.brittHcp, scores: o.britt || flat(18, 5) }, { name: 'Brian Myers', hcp: 12, scores: o.brian || flat(18, 5) }], Object.assign({ group: 2 }, o.bOpts || {}));
  return [a, b]; };
const ev = bets => ({ id: 'qa-t', num_days: 1, settings: { groupGames: {}, crossBets: { 1: bets } } });
const bet = (kind, names, o) => Object.assign({ kind: kind, names: names, value: 10, net: false, per: false, format: 'stroke', segments: 'o', savedAt: 1000, by: 'Tyler OConnor' }, o || {});
const run = (t, a, b) => X(t, [{ data: a }, { data: b }]);
const T = 'Tyler OConnor', S = 'Steve Miller', BR = 'Britt Hall', BN = 'Brian Myers';
const by = G => { const o = {}; (G.players || []).forEach(p => { o[p.name.split(' ')[0]] = money(G.money[p.key]); }); return o; };
const sum = G => money(Object.values(G.money).reduce((x, y) => x + y, 0));

console.log('\n== 1. the builder: 3+ on Stroke play / Quota is one bet ==');
{
  let d = B({ kind: 'quota', names: [T, S, BR], value: 5, per: true, net: false });
  check('quota x3 -> ONE bet, three names, flat, net', d.bets.length === 1 && d.bets[0].names.join('|') === [T, S, BR].join('|') && d.bets[0].per === false && d.bets[0].net === true && d.bets[0].kind === 'quota', JSON.stringify(d));
  d = B({ kind: 'stroke', names: [T, S, BR, BN], value: 5, net: false });
  check('stroke x4 gross -> ONE bet, four names, gross', d.bets.length === 1 && d.bets[0].names.length === 4 && d.bets[0].net === false);
  d = B({ kind: 'quota', names: [T, BR], value: 5, per: true });
  check('quota x2 is still the pair bet (per point kept)', d.bets.length === 1 && d.bets[0].names.length === 2 && d.bets[0].per === true);
  check('a name ticked twice does not make a third player', B({ kind: 'stroke', names: [T, BR, 'tyler oconnor'], value: 5 }).bets[0].names.length === 2);
  check('player (not manager) not in it -> message', typeof B({ kind: 'quota', names: [T, S, BR], value: 5, mustInclude: 'brian myers' }) === 'string');
  check('player in it -> one bet', B({ kind: 'quota', names: [T, S, BR], value: 5, mustInclude: 'britt hall' }).bets.length === 1);
  check('Nassau x3 untouched: pairs by default, one in group mode', B({ kind: 'nassau', names: [T, S, BR], value: 5 }).bets.length === 3 && B({ kind: 'nassau', names: [T, S, BR], value: 5, mode: 'group' }).bets.length === 1);
  check('Match x3 is still a message', typeof B({ kind: 'match', names: [T, S, BR], value: 5 }) === 'string');
  const lb = LBL(bet('quota', [T, S, BR], { value: 5 }));
  check('label says one game from each player', lb.game === 'Quota' && lb.who === 'Tyler v Steve v Britt' && /from each player/.test(lb.terms), JSON.stringify(lb));
  const g = carts()[0];
  const m = BM(g, { kind: 'quota', names: [T, BR, BN], others: [{ name: BR, card: 'c2' }, { name: BN, card: 'c2' }], value: 5, per: true });
  check('in-round sheet: 3 ticked -> one bet with three names', m.bets && m.bets.length === 1 && m.bets[0].names.length === 3 && m.bets[0].per === false, JSON.stringify(m));
  const m2 = BM(g, { kind: 'stroke', names: [T, BR], others: [{ name: BR, card: 'c2' }], value: 5 });
  check('in-round sheet: 2 ticked -> the pair bet', m2.bets && m2.bets.length === 1 && m2.bets[0].names.length === 2);
}
console.log('\n== 2. Stroke play, one game ==');
{
  let [a, b] = carts();
  let r = run(ev({ s3: bet('stroke', [T, S, BR]) }), a, b), G = r.nassauGroups[0];
  check('gross: Tyler 72 v Steve 90 v Britt 90 -> Tyler +20, the others -10, zero-sum, settled, not a pair bet', r.nassauGroups.length === 1 && r.nassaus.length === 0 && G.xkind === 'stroke' && G.settled && JSON.stringify(by(G)) === JSON.stringify({ Tyler: 20, Steve: -10, Britt: -10 }) && sum(G) === 0, JSON.stringify(G && by(G)));
  check('its one segment is Total, Tyler the winner, strokes kept', G.segments.length === 1 && G.segments[0].name === 'Total' && G.segments[0].winners.length === 1 && G.segments[0].winnerFirst === 'Tyler' && G.totals[G.players[0].key].strokes === 72, JSON.stringify(G.segments[0]));
  [a, b] = carts({ britt: flat(18, 4) });
  r = run(ev({ s3: bet('stroke', [T, S, BR]) }), a, b); G = r.nassauGroups[0];
  check('tie for first (Tyler 72, Britt 72, Steve 90): the two split Steve\'s 10 -> +5 / +5 / -10', JSON.stringify(by(G)) === JSON.stringify({ Tyler: 5, Steve: -10, Britt: 5 }) && G.segments[0].split === true && G.segments[0].winners.length === 2 && sum(G) === 0, JSON.stringify(by(G)));
  [a, b] = carts({ britt: flat(18, 4), brian: flat(18, 4) });
  r = run(ev({ s4: bet('stroke', [T, S, BR, BN]) }), a, b); G = r.nassauGroups[0];
  check('three tie for first of four: each gets a third of the loser\'s 10, zero-sum', Math.abs(G.money[G.players[0].key] - 10 / 3) < 1e-9 && G.money[G.players[1].key] === -10 && Math.abs(Object.values(G.money).reduce((x, y) => x + y, 0)) < 1e-9, JSON.stringify(G.money));
  [a, b] = carts({ steve: flat(18, 4), britt: flat(18, 4) });
  r = run(ev({ s3: bet('stroke', [T, S, BR]) }), a, b); G = r.nassauGroups[0];
  check('everyone tied: nobody pays, no winner named', JSON.stringify(by(G)) === JSON.stringify({ Tyler: 0, Steve: 0, Britt: 0 }) && G.segments[0].winners.length === 0 && G.settled);
  [a, b] = carts();
  r = run(ev({ s3: bet('stroke', [T, S, BR], { net: true }) }), a, b); G = r.nassauGroups[0];
  // net: Tyler 72-2=70, Steve 90-6=84, Britt 90-20=70 -> Tyler & Britt split
  check('net: Tyler 70, Steve 84, Britt 70 -> Tyler +5, Britt +5, Steve -10', JSON.stringify(by(G)) === JSON.stringify({ Tyler: 5, Steve: -10, Britt: 5 }), JSON.stringify(by(G)));
  r = run(ev({ s3: bet('stroke', [T, S, BR], { value: 0 }) }), a, b); G = r.nassauGroups[0];
  check('0 units: no money, the winner is still named', sum(G) === 0 && Object.values(G.money).every(x => x === 0) && G.segments[0].winnerFirst === 'Tyler');
}
console.log('\n== 3. Quota, one game ==');
{
  let [a, b] = carts();
  // Tyler: 18 pars = 36 pts v quota 34 -> +2 | Steve: 18 bogeys = 18 v 30 -> -12 | Britt: 18 v 16 -> +2
  let r = run(ev({ q3: bet('quota', [T, S, BR], { net: true }) }), a, b), G = r.nassauGroups[0];
  check('Tyler +2, Steve -12, Britt +2 over quota -> Tyler and Britt split Steve\'s 10', G && G.xkind === 'quota' && JSON.stringify(by(G)) === JSON.stringify({ Tyler: 5, Steve: -10, Britt: 5 }) && G.settled && sum(G) === 0, JSON.stringify(G && [by(G), G.totals]));
  check('points and quota kept for the cards', G.totals[G.players[0].key].pts === 36 && G.totals[G.players[0].key].quota === 34 && G.totals[G.players[1].key].pts === 18 && G.qpts && Object.keys(G.qpts[G.players[0].key]).length === 18, JSON.stringify(G.totals));
  [a, b] = carts({ brittHcp: 22 });
  // Britt quota 14 -> +4: Britt alone
  r = run(ev({ q4: bet('quota', [T, S, BR, BN], { net: true }) }), a, b); G = r.nassauGroups[0];
  // Brian hcp 12: quota 24, 18 pts -> -6
  check('four players, Britt +4 wins alone: +30, the other three -10', JSON.stringify(by(G)) === JSON.stringify({ Tyler: -10, Steve: -10, Britt: 30, Brian: -10 }), JSON.stringify(by(G)));
}
console.log('\n== 4. alongside other bets, in progress, removed, duplicates ==');
{
  let [a, b] = carts();
  let r = run(ev({ p1: bet('stroke', [T, BR]), s3: bet('stroke', [T, S, BR], { savedAt: 1001 }), q3: bet('quota', [T, S, BR], { savedAt: 1002, net: true }), n3: bet('nassau', [T, S, BR], { savedAt: 1003, segments: 'fbo', value: 5 }) }), a, b);
  check('a pair bet, a 3-way Stroke, a 3-way Quota and a 3-way Nassau all stand side by side', r.nassaus.length === 1 && r.nassauGroups.length === 3 && r.nassauGroups.filter(G => G.xkind === 'stroke').length === 1 && r.nassauGroups.filter(G => G.xkind === 'quota').length === 1 && r.nassauGroups.filter(G => !G.xkind).length === 1 && r.dropped.length === 0, JSON.stringify([r.nassaus.length, r.nassauGroups.map(G => G.xkind || 'nassau'), r.dropped]));
  r = run(ev({ s3: bet('stroke', [T, S, BR]), s3b: bet('stroke', [BR, T, S], { savedAt: 2000, value: 99 }) }), a, b);
  check('the same three set twice: the first saved stands, the other is reported', r.nassauGroups.length === 1 && r.nassauGroups[0].value === 10 && r.conflicts.length === 1, JSON.stringify([r.nassauGroups.length, r.conflicts]));
  r = run(ev({ s3: bet('stroke', [T, S, BR], { off: true }) }), a, b);
  check('a removed game is gone', r.nassauGroups.length === 0 && r.dropped.length === 0);
  const half = flat(18, 5).map((v, i) => i < 9 ? v : null);
  [a, b] = carts({ britt: half, brian: half });
  try { delete b.finishedAt; b.finished = false; b.updatedAt = Date.now(); /* v2271 (Tyler 12/12 decision 4): still playing = touched today */ } catch (e) {}
  r = run(ev({ s3: bet('stroke', [T, S, BR]) }), a, b); const G = r.nassauGroups[0];
  check('other cart through 9 only: in progress, nobody paid yet', G && G.pending && !G.settled && Object.values(G.money).every(x => x === 0) && G.played === 9 && r.pendingAny, JSON.stringify(G && [G.pending, G.money, G.played]));
  [a, b] = carts();
  r = run(ev({ s3: bet('stroke', [T, S, 'Nobody Here']) }), a, b);
  check('a name on no card: never silent (waiting row, dropped row, or settled among the two who are here)', (r.dropped.length + r.nassauGroups.length) === 1, JSON.stringify([r.dropped, r.nassauGroups.length]));
  // a cart's own round can carry one too (the in-round sheet)
  [a, b] = carts(); a.xbets = { x1: bet('quota', [T, BR, BN], { net: true, savedAt: 500 }) };
  r = run({ id: 'qa-t', num_days: 1, settings: { groupGames: {} } }, a, b);
  check('saved on a cart\'s round (in-round sheet): settles the same way', r.nassauGroups.length === 1 && r.nassauGroups[0].xkind === 'quota' && r.nassauGroups[0].settled && sum(r.nassauGroups[0]) === 0, JSON.stringify(r.nassauGroups.map(by)));
  a.xbets = { x1: bet('stroke', [T, S, 'Tyler OConnor']) };
  check('pure settle: fewer than two players -> nothing', ST([], {}) === null);
}
L.done ? L.done('qa_v2098_cross_stroke_quota_one_game') : null;
