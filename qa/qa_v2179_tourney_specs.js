// qa/qa_v2179_tourney_specs.js -- the synthetic events for the v2179 tournament QA (see qa_v2179_tourney_lib.js).
const P = (name, hcp, team) => ({ name, hcp, team });
const names = l => l.map(p => p.name);
const PARS = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4];
const flat = (d) => PARS.map((p, i) => p + (typeof d === 'function' ? d(i) : d));

// A. 1 day, 2 groups of 4, all finished. Field Quota pool 80/20, CTP on 4 holes, Birdie Bump, field Skins (pool),
//    Low Net; group bets (G1 Nassau 5, G2 a $0 head-to-head Quota); cross bets (match 10, $0 quota, 3-player stroke, nassau 2).
function evA() {
  const g1 = [P('Kevin Wells', 11), P('Tyler OConnor', 6), P('Rambo', 10), P('MC Donk', 15)];
  const g2 = [P('Rolo Castillo', 21), P('Tim Payne', 8), P('Heath Stanley', 10), P('Paul Husebo', 14)];
  const all = names(g1.concat(g2));
  return { id: 'T-A', name: 'QA Event A', numDays: 1, me: 'd1g1b', days: { 1: { groups: [
      { n: 1, players: g1, stage: 'done', ctp: { 4: { name: 'Tyler OConnor', ft: 12 }, 8: { name: 'Kevin Wells', ft: 6 } } },
      { n: 2, players: g2, stage: 'done', ctp: { 4: { name: 'Heath Stanley', ft: 9 }, 12: { name: 'Tim Payne', ft: 20 } } }] } },
    settings: { type: 'oneday', hcpRules: { pct: 100, set: true, basis: 'full' },
      dayGames: { 1: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020', participantNames: all },
        ctp: { holes: [4, 8, 12, 17], value: 5, participantNames: all },
        birdiePool: { birdie: 2, eagle: 5, hio: 10, birdieBasis: 'gross', participantNames: all } } },
      tourneySkins: { on: true, mode: 'buyin', value: 10, hcpPct: 100 },
      tourneySidePots: { lowNet: { on: true, value: 10 } },
      groupGames: { G1_1: { nassau: { value: 5, net: true, format: 'stroke', segments: 'fbo', participantNames: names(g1) } },
        G1_2: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 0, value: 0, payout: 'winner', participantNames: ['Tim Payne', 'Heath Stanley'] } } },
      crossBets: { 1: { x1: { kind: 'match', names: ['Tyler OConnor', 'Tim Payne'], value: 10, net: true, savedAt: 1 },
        x2: { kind: 'quota', names: ['Kevin Wells', 'Rolo Castillo'], value: 0, net: false, per: false, savedAt: 2 },
        x3: { kind: 'stroke', names: ['Rambo', 'Heath Stanley', 'MC Donk'], value: 5, net: true, savedAt: 3 },
        x4: { kind: 'nassau', names: ['MC Donk', 'Paul Husebo'], value: 2, net: true, segments: 'fbo', savedAt: 4 } } } } };
}

// B. 1 day, 3 groups uneven 3/3/2: group 3 is only thru 9 (provisional). Quota pool winner-take-all, Par 3 Greenie,
//    Long Putt, Low Net, Birdie Bump; a 3-player cross Quota for 5, a $0 cross match, a 2-player cross stroke per stroke.
function evB() {
  const g1 = [P('Kevin Wells', 11), P('Tyler OConnor', 6), P('Rambo', 10)];
  const g2 = [P('Rolo Castillo', 21), P('Tim Payne', 8), P('Heath Stanley', 10)];
  const g3 = [P('Paul Husebo', 14), P('Robert Homan', 21)];
  const all = names(g1.concat(g2, g3));
  return { id: 'T-B', name: 'QA Event B', numDays: 1, me: 'd1g1b', days: { 1: { groups: [
      { n: 1, players: g1, stage: 'done', ctp: { 4: { name: 'Kevin Wells', ft: 8 }, 8: { name: 'Tyler OConnor', ft: 14 } }, lp: { name: 'Rambo', ft: 31 } },
      { n: 2, players: g2, stage: 'done', ctp: { 4: { name: 'Tim Payne', ft: 11 }, 12: { name: 'Heath Stanley', ft: 3 } }, lp: { name: 'Rolo Castillo', ft: 25 } },
      { n: 3, players: g3, stage: 'thru9', ctp: { 8: { name: 'Robert Homan', ft: 5 } } }] } },
    settings: { type: 'oneday', hcpRules: { pct: 100, set: true, basis: 'full' },
      dayGames: { 1: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 10, value: 0, payout: 'winner', participantNames: all },
        p3greenie: { value: 2, participantNames: all },
        birdiePool: { birdie: 1, eagle: 3, hio: 10, birdieBasis: 'gross', participantNames: all } } },
      tourneyLongPutt: { on: true, value: 5 },
      tourneySidePots: { lowNet: { on: true, value: 5 } },
      crossBets: { 1: { y1: { kind: 'quota', names: ['Kevin Wells', 'Tim Payne', 'Paul Husebo'], value: 5, net: false, savedAt: 1 },
        y2: { kind: 'match', names: ['Tyler OConnor', 'Heath Stanley'], value: 0, net: true, savedAt: 2 },
        y3: { kind: 'stroke', names: ['Rambo', 'Rolo Castillo'], value: 1, net: true, per: true, savedAt: 3 } } } } };
}

// C. 2 days, different games per day. Day 1: Quota pool 80/20 + CTP. Day 2: Stableford pool + Birdie Bump; one group of
//    day 2 not started. Field Skins (per skin) across the event.
function evC() {
  const a = [P('Kevin Wells', 11), P('Tyler OConnor', 6), P('Rambo', 10), P('MC Donk', 15)];
  const b = [P('Rolo Castillo', 21), P('Tim Payne', 8), P('Heath Stanley', 10), P('Paul Husebo', 14)];
  const all = names(a.concat(b));
  return { id: 'T-C', name: 'QA Event C', numDays: 2, me: 'd1g1b', days: {
      1: { groups: [{ n: 1, players: a, stage: 'done', ctp: { 4: { name: 'Rambo', ft: 4 } } }, { n: 2, players: b, stage: 'done', ctp: { 8: { name: 'Paul Husebo', ft: 7 } } }] },
      2: { groups: [{ n: 1, players: [a[0], b[0], a[1], b[1]], stage: 'done' }, { n: 2, players: [a[2], b[2], a[3], b[3]], stage: 'none' }] } },
    settings: { type: 'multi', hcpRules: { pct: 100, set: true, basis: 'full' },
      dayGames: { 1: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020', participantNames: all }, ctp: { holes: [4, 8], value: 5, participantNames: all } },
        2: { stableford: { net: true, mode: 'pool', buyin: 10, value: 0, payout: 'winner', participantNames: all }, birdiePool: { birdie: 2, eagle: 5, hio: 10, birdieBasis: 'gross', participantNames: all } } },
      tourneySkins: { on: true, mode: 'perskin', value: 1, hcpPct: 100 } } };
}

// D. Team event: Team A vs Team B (2 carts of 4, each cart 2 A + 2 B), Best Ball Pool (any number of teams), the
//    tournament prize pool (tourneyPot) on the cup, team Quota on the day, a cross Nassau 2v... Ryder-style.
function evD() {
  const c1 = [P('Kevin Wells', 11, 'A'), P('Tyler OConnor', 6, 'A'), P('Rambo', 10, 'B'), P('MC Donk', 15, 'B')];
  const c2 = [P('Rolo Castillo', 21, 'A'), P('Tim Payne', 8, 'A'), P('Heath Stanley', 10, 'B'), P('Paul Husebo', 14, 'B')];
  const all = names(c1.concat(c2));
  return { id: 'T-D', name: 'QA Cup D', numDays: 1, me: 'd1g1b', days: { 1: { groups: [{ n: 1, players: c1, stage: 'done' }, { n: 2, players: c2, stage: 'done' }] } },
    settings: { type: 'team', hcpRules: { pct: 100, set: true, basis: 'full' },
      dayGames: { 1: { teamQuota: { net: false, mode: 'pool', buyin: 10, value: 0, payout: 'winner', basis: 'auto' }, quota: { net: false, mode: 'pool', basis: 'auto', buyin: 5, value: 0, payout: 'winner', participantNames: all } } },
      tourneyBestBall: { on: true, buyin: 10, net: true },
      tourneyPot: { on: true, buyin: 20 } } };
}

// E. 5-player group + a 3-player group; day 2 is a scramble day (each cart a team).
function evE() {
  const five = [P('Kevin Wells', 11), P('Tyler OConnor', 6), P('Rambo', 10), P('MC Donk', 15), P('Robert Homan', 21)];
  const three = [P('Rolo Castillo', 21), P('Tim Payne', 8), P('Heath Stanley', 10)];
  const all = names(five.concat(three));
  const sd = (base) => { const o = {}; for (let h = 1; h <= 18; h++) o[h] = { teamA: PARS[h - 1] + ((h + base) % 5 === 0 ? 1 : 0) - ((h + base) % 7 === 0 ? 1 : 0) }; return o; };
  return { id: 'T-E', name: 'QA Event E', numDays: 2, me: 'd1g1b', days: {
      1: { groups: [{ n: 1, players: five, stage: 'done' }, { n: 2, players: three, stage: 'done' }] },
      2: { groups: [{ n: 1, players: five.slice(0, 4), stage: 'done', extra: { scrambleData: sd(1) } }, { n: 2, players: three.concat([five[4]]), stage: 'done', extra: { scrambleData: sd(2) } }] } },
    settings: { type: 'multi', hcpRules: { pct: 100, set: true, basis: 'full' },
      dayGames: { 1: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 10, value: 0, payout: '8020', participantNames: all }, ctp: { holes: [4, 17], value: 2, participantNames: all } },
        2: { scramble: { teamMode: '4man', value: 0 } } },
      tourneyScramble: { on: true, buyin: 20, payout: 'winner', net: false },
      groupGames: { G1_1: { skins: { mode: 'perskin', value: 1, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participantNames: names(five) } } } } };
}

// G. Ties: Quota pool 80/20 where three players tie for 2nd (split), and a tie for 1st in a second pool day.
function evG() {
  const g1 = [P('Ann Able', 0), P('Bob Baker', 0), P('Cal Cole', 0)];
  const g2 = [P('Dee Dunn', 0), P('Eve Ellis', 0), P('Fay Fox', 0)];
  const all = names(g1.concat(g2));
  // quota 36 at hcp 0; points: bogey 1 par 2 birdie 4. All pars = 36 (0 vs quota).
  const gross = {
    'Ann Able#1': flat(i => (i === 0 || i === 1) ? -1 : 0),     // +4: two birdies -> 40 pts
    'Bob Baker#1': flat(i => i === 0 ? -1 : 0),                 // +2
    'Cal Cole#1': flat(i => i === 5 ? -1 : 0),                  // +2
    'Dee Dunn#1': flat(i => i === 9 ? -1 : 0),                  // +2
    'Eve Ellis#1': flat(0),                                     // 0
    'Fay Fox#1': flat(i => i === 3 ? 1 : 0),                    // -1
    'Ann Able#2': flat(i => i === 0 ? -1 : 0), 'Bob Baker#2': flat(i => i === 1 ? -1 : 0), 'Cal Cole#2': flat(0),
    'Dee Dunn#2': flat(0), 'Eve Ellis#2': flat(i => i === 2 ? 1 : 0), 'Fay Fox#2': flat(i => i === 2 ? 1 : 0)
  };
  return { id: 'T-G', name: 'QA Ties G', numDays: 2, me: 'd1g1a', gross: gross, days: {
      1: { groups: [{ n: 1, players: g1, stage: 'done' }, { n: 2, players: g2, stage: 'done' }] },
      2: { groups: [{ n: 1, players: g1, stage: 'done' }, { n: 2, players: g2, stage: 'done' }] } },
    settings: { type: 'multi', hcpRules: { pct: 100, set: true, basis: 'full' },
      dayGames: { 1: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 10, value: 0, payout: '8020', participantNames: all } },
        2: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 10, value: 0, payout: '8020', participantNames: all } } } } };
}

module.exports = { evA, evB, evC, evD, evE, evG, P, PARS };
