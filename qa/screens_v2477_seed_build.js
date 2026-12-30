'use strict';
/* screens_v2477_seed_build.js -- makes qa/fixtures/screens_v2477_cup.json: two made-up tourneys played through the REAL app on the stand-in cloud, for the
   "every screen" crawl.  (1) Desert Cup: 24 players, two teams, five days (scramble, 2v2, singles all finished; team quota live, hole 10-12; singles still to come),
   with prize pools, whole-event pools, team logos, two players called Chris and very long names.  (2) Three Amigos Open: teams of 3, two days, named teams with logos.
   No real names: the shape of the days comes from fixture_michigan_2026.json, the names do not.   node qa/screens_v2477_seed_build.js golf-app.html */
const fs = require('fs'), path = require('path'), L = require('./qa_v2403_mi_lib.js'); const FILE = process.argv[2] || 'golf-app.html';
const MADE = ['Bartholomew Vandersloot-Hernandez', 'Chris Applegate', 'Chris Underwood', 'Al Ng', 'Christopher Montgomery-Fitzgerald', 'Jo Li', 'Dewey Fairway', 'Sandy Bunkerson', 'Max Divotsworth', 'Nathaniel Featherstonehaugh', 'Art Slicer', 'Rip Hooksley',
  'IDrive Bombs', 'Calvin Webb', 'Owen Parr', 'Brett Carlow', 'Walt Mulligan', 'Bo Cedar', 'Gus Greenside', 'Penny Tapin', 'Ty Shankman', 'Sebastian Castellanos-Wojciechowski', 'Lou Lobwedge', 'Hal Ivy'];
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let raw = fs.readFileSync(path.join(__dirname, 'fixture_michigan_2026.json'), 'utf8'); const B0 = JSON.parse(raw); const coach = Object.keys(B0.coach); const me = "Tyler O'Connor"; const coachO = [me].concat(coach.filter(n => n !== me));
  const map = {}; Object.keys(B0.rats).forEach((n, i) => { map[n] = MADE[i]; }); coachO.forEach((n, i) => { map[n] = MADE[12 + i]; });
  const conv = v => Array.isArray(v) ? v.map(conv) : (v && typeof v === 'object') ? Object.fromEntries(Object.keys(v).map(k => [map[k] || k, conv(v[k])])) : (typeof v === 'string' && map[v]) ? map[v] : v;
  const BOOK = conv(B0); ['Red Mesa Golf Club', 'The Tribute Golf Links & Guest House at The Colony', 'Saguaro Dunes', 'Copper Canyon Country Club', 'Quail Run'].forEach((c, i) => { BOOK.days[i].course = c; BOOK.days[i].date = '2031-01-0' + (i + 1); });
  BOOK.days[1].fmt = 'bestball';
  const x = await L.U.open(FILE, 390, false, { H: 844 }), p = x.p, rnd = L.rng(4242); const src = L.pageSeed.toString().split("Tyler O'Connor").join('IDrive Bombs').split('Michigan 2026').join('Desert Cup');
  const pools = { ctp: { holes: [4, 8, 12, 17], value: 5, fieldOnly: true }, quota: { buyin: 10, basis: 'auto' }, skins: { mode: 'buyin', buyin: 5, tieRule: 'none' } };
  await p.evaluate('(' + src + ')(' + JSON.stringify({ BOOK, TID: L.TID, settings: { dayGames: { 1: { ctp: pools.ctp }, 2: pools, 3: pools, 4: { ctp: pools.ctp }, 5: pools }, tourneySkins: { on: true, mode: 'buyin', value: 5 }, eventPools: { lowNet: { on: true, value: 20, payout: 'winner' }, quota: { on: true, value: 20, payout: '8020' } }, logoA: null } }) + ')');
  const out = { log: [] };
  for (let d = 1; d <= 4; d++) { const D = BOOK.days[d - 1]; const lau = await p.evaluate(L.pageLaunch, { TID: L.TID, d, m: D.m }); out.log.push([d, lau.r, lau.n]);
    const cards = await p.evaluate(L.pageCard, { d }); for (const [i, c] of cards.entries()) { const ms = D.m.filter(m => m[0].concat(m[1]).every(z => c.names.includes(z))); const S = {}; let T = null;
      ms.forEach(m => { const r = L.cardFor(D.fmt, m, c, rnd, true); if (r.S) Object.assign(S, r.S); if (r.T) T = r.T; }); if (d === 4) Object.keys(S).forEach(n => { S[n] = S[n].map((v, h) => h < 12 - (i % 3) ? v : null); });
      await p.evaluate(L.pageScore, { code: c.code, S: T ? null : S, T, A: ms[0][0], ids: c.ids, fin: d < 4 });
      await p.evaluate(a => { const r = __fakeDB.games.find(z => z.code === a.code); const g = r.data; g.course = a.course; g.updatedAt = Date.now(); if (g.games && g.games.ctp) { const P = g.players; g.ctpData = Object.assign({}, a.i < 3 ? { 4: { pid: P[a.i % 4].id, ft: 6 + a.i * 3, in: 2 } } : {}, a.i === 1 ? { 8: { pid: P[0].id, ft: 11, in: 0 } } : {}); } }, { code: c.code, i, course: D.course }); } }
  // day 5: matches made and groups built, not started
  await p.evaluate(async a => { const dayId = 'cccccccc-0000-4000-8000-000000000005'; _t2Current = await t2Get(a.TID); await _t2MuSave(_t2Current, 5, { foursomes: a.m.map(x => ({ a: x[0].map(n => __pid[n]), b: x[1].map(n => __pid[n]) })) }); await t2BuildCartsFromMatchups(dayId, 5, { keepTimes: true }); }, { TID: L.TID, m: BOOK.days[4].m });
  out.cup = await p.evaluate(T => { const D = __fakeDB, t = D.tournaments.find(z => z.id === T); t.status = 'live'; t.join_code = 'DESERT'; const has = r => JSON.stringify(r).includes(T); const days = D.tournament_days.filter(has).map(z => z.id), gr = D.tournament_groups.filter(z => days.includes(z.day_id)), gi = gr.map(z => z.id);
    return { tournaments: [t], tournament_players: D.tournament_players.filter(has), tournament_days: D.tournament_days.filter(has), tournament_groups: gr, tournament_group_members: D.tournament_group_members.filter(z => gi.includes(z.group_id)), games: D.games.filter(z => /^scorecard:mi-/.test(z.code) || (z.data && z.data.t2 && z.data.t2.tournamentId === T)) }; }, L.TID);
  console.log(out.log.join(' | '), 'errs', x.errs); await x.close();
  // the teams-of-3 tourney: the seed of qa_v2451, two days, day 1 finished, named teams
  const s51 = fs.readFileSync(path.join(__dirname, 'qa_v2451_group_team_names.js'), 'utf8'), S = new Function(s51.slice(s51.indexOf('const TID ='), s51.indexOf('(async () => { const x')) + ';return { TID, P18, S18, NM, seed }')();
  const y = await L.U.open(FILE, 390, false, { H: 844 }); const NM = ['IDrive Bombs', 'Chris Applegate', 'Chris Underwood', 'Bartholomew Vandersloot-Hernandez', 'Calvin Webb', 'Jo Li', 'Penny Tapin', 'Christopher Montgomery-Fitzgerald', 'Bo Cedar'];
  await y.p.evaluate(S.seed, { TID: S.TID, P18: S.P18, S18: S.S18, NM, days: 2, g2: true, live: true, s: {} });
  out.three = await y.p.evaluate(a => { const D = __fakeDB, t = D.tournaments[0], T = t.id; t.name = 'Three Amigos Open'; const G = d => D.tournament_groups.filter(g => g.day_id.endsWith('451' + d)).map(g => g.id); const names = [['The Pond Hoppers', 'gatorhaters'], ['A Very Long Team Name Indeed', null]]; t.settings.groupTeam = { g: {} };
    [1, 2].forEach(d => G(d).forEach((id, i) => { if (names[i]) t.settings.groupTeam.g[id] = names[i][1] ? { n: names[i][0], l: { k: names[i][1] } } : { n: names[i][0] }; })); t.settings.dayCourses = { 1: { id: 'q51', name: 'Cedar' }, 2: { id: 'q52', name: 'The Tribute Golf Links & Guest House at The Colony' } }; t.settings.dayGames[2] = JSON.parse(JSON.stringify(t.settings.dayGames[1]));
    D.tournament_players.forEach(p => { p.display_name === 'IDrive Bombs' && (p.user_id = '11111111-1111-4111-8111-111111111111'); });
    D.games.forEach(r => { const g = r.data; if (!g || !g.t2) return; g.t2.name = t.name; g.players.forEach(p => { if (p.name === 'IDrive Bombs') p.uid = '11111111-1111-4111-8111-111111111111'; }); if (g.t2.day === 1) { g.players.forEach((p, j) => { g.scores[p.id] = g.pars.map((v, h) => v + ((h * 3 + j + g.t2.group) % 4 === 0 ? 1 : 0)); }); g.finishedAt = Date.now() - 864e5; g.createdAt = Date.now() - 864e5 - 4 * 36e5; } if (g.t2.day === 2) g.course = 'The Tribute Golf Links & Guest House at The Colony'; });
    return { tournaments: [t], tournament_players: D.tournament_players.slice(), tournament_days: D.tournament_days.slice(), tournament_groups: D.tournament_groups.slice(), tournament_group_members: D.tournament_group_members.slice(), games: D.games.filter(r => r.data && r.data.t2) }; }, {});
  await y.close(); const F = path.join(__dirname, 'fixtures', 'screens_v2477_cup.json'); fs.writeFileSync(F, JSON.stringify({ base: '2031-01-04', now: Date.now(), cup: out.cup, three: out.three })); console.log(F, fs.statSync(F).size);
  const nm = Object.keys(B0.rats).concat(coach); const s = fs.readFileSync(F, 'utf8'); console.log('real names left:', nm.filter(n => !MADE.includes(n) && s.includes(n)).length);
})().catch(e => { console.error(e); process.exit(1); });
