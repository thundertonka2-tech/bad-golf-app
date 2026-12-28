// tests/qa_v2271_dayover_lib.js -- shared by the four v2271 "day is over" money tests (Tyler's 12/12 decisions 1-4).
// Fixtures (built in the page by the repo's v2179 tournament harness), one run helper, and the golden check:
// every event where EVERY cart finished must pay byte-for-byte what v2270 paid (rows, every game's money, pending
// marks, notes, cross bets) -- recorded on the untouched v2270 build in qa_v2271_dayover_golden.json.
//   QA_WRITE_GOLDEN=1 node qa_v2271_team_quota_ab_day_over.js <v2270 golf-app.html>     re-records it
const path = require('path'), fs = require('fs');
function find(name) { const c = [path.join(__dirname, name), path.join(__dirname, '..', 'qa', name), '/home/claude/bad-golf-app/qa/' + name]; const h = c.find(p => fs.existsSync(p)); if (!h) { console.log('qa_v2271_dayover_lib: cannot find ' + name); process.exit(2); } return h; }
const Q = require(find('qa_v2260_lib.js')); const S = Q.S; const GOLD = path.join(__dirname, 'qa_v2271_dayover_golden.json');
const P = (name, hcp, team) => ({ name, hcp, team });
function three(dayGames, settings, stage3) {
  const c1 = [P('Kevin Wells', 11), P('Tyler OConnor', 6), P('Rambo', 10), P('MC Donk', 15)];
  const c2 = [P('Rolo Castillo', 21), P('Tim Payne', 8), P('Heath Stanley', 10), P('Paul Husebo', 14)];
  const c3 = [P('Robert Homan', 21), P('Josh Varnado', 13), P('Larry Perkins', 6), P('Gregory Jackson', 8)];
  return { id: 'T-x', name: 'QA 3 carts', numDays: 1, me: 'd1g1b', days: { 1: { groups: [{ n: 1, players: c1, stage: 'done' }, { n: 2, players: c2, stage: 'done' }, { n: 3, players: c3, stage: stage3 || 'done' }] } },
    settings: Object.assign({ type: 'oneday', hcpRules: { pct: 100, set: true, basis: 'full' }, dayGames: { 1: dayGames } }, settings || {}) }; }
const sd = (base, n) => { const o = {}; for (let h = 1; h <= (n || 18); h++) o[h] = { teamA: Q.PARS[h - 1] + ((h + base) % 5 === 0 ? 1 : 0) - ((h + base) % 7 === 0 ? 1 : 0) }; return o; };
const FX = {
  tq4: st => three({ teamQuota: { teamMode: '4man', mode: 'pool', buyin: 10, value: 0, net: false, basis: 'auto', payout: 'winner' } }, {}, st),          // 4-man Team Quota, each cart a team
  bb4: st => three({ teamLowball: { teamMode: '4man', value: 10, net: true } }, {}, st),                                                                    // 4-man Best Ball
  sh4: st => three({ shamble: { teamMode: '4man', value: 10 } }, {}, st),                                                                                   // Shamble
  scr: st => { const s = three({ scramble: { teamMode: '4man', value: 0 } }, { tourneyScramble: { on: true, buyin: 20, payout: 'winner', net: false } }, st); s.days[1].groups.forEach((g, i) => { g.extra = { scrambleData: sd(i + 1, (i === 2 && st && st !== 'done') ? 9 : 18) }; }); return s; },
  cupD: st => { const s = S.evD(); if (st) s.days[1].groups[1].stage = st; return s; },                                                                    // team cup: A-vs-B Team Quota 10, prize pool 20, 2 mixed carts
  evBx: st => { const s = S.evB(); s.days[1].groups[2].stage = st || 'thru9';                                                                              // event B + pair cross bets against the stuck cart
    Object.assign(s.settings.crossBets[1], { z1: { kind: 'match', names: ['Tyler OConnor', 'Paul Husebo'], value: 5, net: true, savedAt: 11 }, z2: { kind: 'stroke', names: ['Heath Stanley', 'Robert Homan'], value: 4, net: true, savedAt: 12 },
      z3: { kind: 'nassau', names: ['Tim Payne', 'Robert Homan'], value: 3, net: true, format: 'match', savedAt: 13 }, z4: { kind: 'quota', names: ['Rolo Castillo', 'Paul Husebo'], value: 6, net: false, savedAt: 14 } }); return s; },
};
const mk = (s, seed, id) => { const x = Q.withGross(s, seed || 1); x.id = id || s.id; return x; };
// Runs IN THE PAGE (stringified).  opt: { mode:'past'|'today', stamps:{group:{fin,upd}}, full:[names given all 18 holes on an unfinished cart] }
async function pageRun([spec, opt]) {
  opt = opt || {}; let E = __qaBuild(spec);
  E.rows.forEach(r => { const c = r.data.games && r.data.games.teamQuota; if (c && c.teamMode === '4man' && !(c.teamA || []).length) c.teamA = r.data.players.map(x => x.id); });   // as t2RemapGamesToGroup does at launch
  if (opt.mode === 'today') E = __qaToday(E);
  if (opt.stamps) E.rows.forEach(r => { const s = opt.stamps[r.data.t2.group]; if (!s) return; delete r.data.finishedAt; delete r.data.updatedAt; if (s.fin) r.data.finishedAt = s.fin; if (s.upd) r.data.updatedAt = s.upd; });
  if (opt.full) E.rows.forEach(r => r.data.players.forEach(p => { if (opt.full.indexOf(p.name) >= 0) r.data.scores[p.id] = (spec.gross[p.name + '#' + (r.data.t2.day || 1)] || []).slice(); }));
  __qaInstall(E, spec.me); const T = E.T; const rd = v => Math.round(v * 100) / 100;
  const pay = await t2ComputeCombinedPayouts(T);
  const games = {}; pay.byGame.forEach(g => { const m = {}; Object.keys(g.money || {}).sort().forEach(k => { m[k] = rd(g.money[k]); }); games[g.key] = { pending: !!g.pending, note: g.note || '', money: m }; });
  const cross = pay.cross ? { matches: (pay.cross.matches || []).map(m => ({ a: m.aName, b: m.bName, settled: m.settled, pending: !!m.pending, push: !!m.push, win: m.winnerKey || null, played: m.played, value: m.value, status: m.status, holes: (m.holes || []).map(h => h.res).join('') })),
    nassaus: (pay.cross.nassaus || []).map(n => ({ a: n.aName, b: n.bName, kind: n.xkind || 'nassau', aNet: rd(n.aNet || 0), pending: !!n.pending, segs: (n.segments || []).map(s => [s.name, !!s.settled, !!s.noBet, !!s.pushed, s.winnerKey || null, s.played, s.status]) })),
    groups: (pay.cross.nassauGroups || []).map(g => ({ kind: g.xkind || 'nassau', pending: !!g.pending, money: g.money })), pendingAny: !!pay.cross.pendingAny } : null;
  let html = ''; try { html = String(_t2BreakdownTableHtml(pay.byGame, pay.rows)).replace(/\s+/g, ' '); } catch (e) {}
  let cup = null; try { const cs = await t2LoadCupStandings(T); if (cs && cs.standings) cup = cs.standings.points; } catch (e) {}
  const q = {}; try { E.rows.forEach(r => { const g = r.data, c = g.games && g.games.teamQuota; if (!c) return; const cp = computeQuotaPoints(g, c, g.players); g.players.forEach(p => { const sc = g.scores[p.id] || []; q[p.name] = { pts: cp.points[p.id], full: quotaTargetFor(g, c, p), n: sc.filter(x => x != null).length, team: (E.evPlayers.find(x => x.display_name === p.name) || {}).team || null, group: g.t2.group, fin: !!g.finishedAt }; }); }); } catch (e) {}
  const pool = (fn) => { try { const r = fn(); return r ? { complete: r.complete, perDay: r.perDay.map(d => ({ complete: d.complete, money: d.money, sides: (d.sides || d.teams || []).map(s => ({ key: s.key || s.code, total: s.total, holes: s.holes, names: (s.players || []).map(x => x.name) })) })) } : null; } catch (e) { return 'ERR ' + e; } };
  return { rows: JSON.stringify(pay.rows), sum: rd(pay.rows.reduce((a, r) => a + r.net, 0)), nets: pay.rows.map(r => [r.name, r.net]), allFinished: pay.allFinished, pending: pay.pendingPots, games, cross, html, cup, q, teamStandings: pay.teamStandings,
    tq4: pool(() => t2ComputeFieldTeamQuota4(E.rows, T)), bb4: pool(() => t2ComputeFieldBestBall(E.rows, T)), sh4: pool(() => t2ComputeFieldShamble(E.rows, T)), scr: pool(() => t2ComputeFieldScramble(E.rows, T)) };
}
async function open(file) { const b = await Q.chromium.launch(); const { p, errs } = await Q.openPage(b, 390, false, file); const run = (spec, opt) => p.evaluate(pageRun, [spec, opt || { mode: 'past' }]); return { b, p, errs, run }; }
// every-cart-finished events: identical to v2270
// (v2442 full run, 2026-12-27: the golden's one "Long Putt" column key was renamed "Long Putt Pool" -- the app now uses the pool's full name
//  on the breakdown as it does everywhere else. Every number in the golden is unchanged; the regenerated file is byte-identical to the edit.)
async function golden(T, run, p) {
  const got = {};
  for (const k of ['evA', 'evD', 'evE', 'evG']) for (const seed of [1, 2]) for (const mode of ['past', 'today']) { const s = mk(S[k](), seed, 'T-gold'); const r = await run(s, { mode }); got[k + '/' + seed + '/' + mode] = { rows: r.rows, games: r.games, cross: r.cross, pending: r.pending }; T.ok(Math.abs(r.sum) < 0.01, 'golden ' + k + '/' + seed + '/' + mode + ': zero-sum', r.sum); }
  for (const k of ['tq4', 'bb4', 'sh4', 'scr', 'cupD']) for (const mode of ['past', 'today']) { const s = mk(FX[k]('done'), 1, 'T-gold'); const r = await run(s, { mode }); got[k + '/done/' + mode] = { rows: r.rows, games: r.games, cross: r.cross, pending: r.pending }; T.ok(Math.abs(r.sum) < 0.01, 'golden ' + k + '/done/' + mode + ': zero-sum', r.sum); }
  { const s = mk(S.evB(), 1, 'T-gold'); s.days[1].groups[2].stage = 'done'; const r = await run(s, { mode: 'past' }); got['evB/done/past'] = { rows: r.rows, games: r.games, cross: r.cross, pending: r.pending }; }
  { const BW = JSON.parse(fs.readFileSync(path.join(Q.QA_DIR, 'fixtures', 'badwed_1202_event.json'), 'utf8'));
    const r = await p.evaluate(async (EV) => { const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' }; const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      saveGame = async () => true; t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetRetry = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      _t2FetchFieldRounds = async () => ({ data: rows, error: null }); try { _t2FetchFieldRoundsRaw = async () => ({ data: rows, error: null }); } catch (e) {} try { t2GetMatches = async () => []; } catch (e) {} try { _t2CrossStoredFetch = async () => null; } catch (e) {} try { window._t2CrossGps = null; } catch (e) {}
      const pay = await t2ComputeCombinedPayouts(T); return { rows: JSON.stringify(pay.rows), byGame: JSON.stringify(pay.byGame.map(g => [g.key, !!g.pending, g.money])), fin: rows.every(r => !!r.data.finishedAt), n: pay.rows.length, sum: pay.rows.reduce((a, r) => a + r.net, 0) }; }, BW);
    got['badwed_1202'] = { rows: r.rows, games: r.byGame }; T.ok(r.fin && r.n >= 9 && Math.abs(r.sum) < 0.01, 'golden Bad Golf Wednesday 12/2: every cart finished, zero-sum', [r.fin, r.n, r.sum]); }
  if (process.env.QA_WRITE_GOLDEN) { fs.writeFileSync(GOLD, JSON.stringify(got)); console.log('golden written: ' + Object.keys(got).length + ' events'); }
  const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8'));
  T.ok(Object.keys(gold).length === 28, 'golden file covers 27 fully finished synthetic runs + Bad Golf Wednesday', Object.keys(gold).length);
  Object.keys(gold).forEach(k => { T.ok(!!got[k] && got[k].rows === gold[k].rows, 'golden ' + k + ': payout rows byte-identical to v2270', got[k] && got[k].rows.slice(0, 200));
    T.ok(!!got[k] && JSON.stringify(got[k]) === JSON.stringify(gold[k]), 'golden ' + k + ': every game\'s money, pending marks, notes and cross bets identical to v2270', got[k] && JSON.stringify(got[k]).slice(0, 200)); });
}
function runner(tag) { const fails = []; let n = 0; return { ok: (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); }, done: () => { fails.forEach(f => console.log('  ✗ ' + f)); console.log((fails.length ? 'FAIL' : 'PASS') + '  ' + tag + ' ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0); } }; }
const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
module.exports = { Q, S, FX, mk, open, golden, runner, midnight, sumOf: m => Object.keys(m || {}).reduce((a, k) => a + m[k], 0) };
