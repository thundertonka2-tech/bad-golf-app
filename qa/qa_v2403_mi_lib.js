// qa_v2403_mi_lib.js -- Michigan 2026 (the group's own book) played through the REAL app over the stand-in cloud: 24 players, two teams, five days,
// matches -> groups -> Start -> cards -> finish -> standings. Nothing here computes points with the app's code: hole outcomes are built from the book.
const fs = require('fs'), path = require('path'), U = require('./qa_v2260_ui.js');
const BOOK = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixture_michigan_2026.json'), 'utf8'));
const TID = '5c255955-0000-4000-8000-00000000a226';
function pageSeed(a) {
  const { BOOK, TID } = a, DB = window.__fakeDB, U1 = '11111111-1111-4111-8111-111111111111';
  const _rpc = window.__fakeClient.rpc; window.__fakeClient.rpc = function (n, x) { if (n === 'bg_row_exists') { const c = Object.values(x || {})[0]; return Promise.resolve({ data: DB.games.some(r => r.code === c), error: null }); } return _rpc.apply(this, arguments); };
  const pid = {}, names = Object.keys(BOOK.rats).concat(Object.keys(BOOK.coach));
  names.forEach((n, i) => { pid[n] = 'bbbbbbbb-0000-4000-8000-0000000000' + String(i + 10); });
  const T = { id: TID, name: 'Michigan 2026', commissioner_id: U1, num_days: 5, team_a_name: 'Team Rats', team_b_name: 'Team Coach', status: 'draft', join_code: 'MI2026', created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    settings: Object.assign({ type: 'team', quickSetup: true, dayCourses: {}, dayMatchType: {}, dayMatchups: {}, startDate: BOOK.days[0].date, dayTracking: {} }, a.settings || {}) };
  const base = [[4, 4, 5, 3, 4, 4, 5, 4, 3, 4, 4, 5, 3, 4, 4, 3, 5, 4], [9, 5, 3, 17, 1, 11, 7, 13, 15, 10, 4, 2, 18, 8, 12, 16, 6, 14]];
  BOOK.days.forEach((d, i) => { const k = 'mi-course-' + (i + 1), rot = (x, n) => x.slice(n).concat(x.slice(0, n)); const pars = rot(base[0], i * 3), sis = rot(base[1], i * 3), par = pars.reduce((s, v) => s + v, 0);
    DB.games.push({ code: 'scorecard:' + k, data: { pars, sis, tees: a.tees ? a.tees(par) : [{ label: 'Blue', slope: 113, rating: par, yards: 6400 }], holes: 18 }, updated_at: new Date().toISOString() });
    T.settings.dayCourses[i + 1] = { id: k, name: d.course }; T.settings.dayMatchType[i + 1] = d.fmt; T.settings.dayTracking[i + 1] = { putts: false, girs: false, fairways: false };
    DB.tournament_days.push({ id: 'cccccccc-0000-4000-8000-00000000000' + (i + 1), tournament_id: TID, day_number: i + 1, play_date: d.date, format: d.fmt, settings: {}, status: 'scheduled', created_at: new Date().toISOString() }); });
  DB.tournaments.push(T); names.forEach((n, i) => DB.tournament_players.push({ id: pid[n], tournament_id: TID, user_id: n === "Tyler O'Connor" ? U1 : null, display_name: n, team: n in BOOK.rats ? 'A' : 'B', handicap: n in BOOK.rats ? BOOK.rats[n] : BOOK.coach[n], claimed: n === "Tyler O'Connor", invite_token: 't' + i, created_at: new Date(Date.now() + i).toISOString() }));
  DB.profiles[0].display_name = DB.profiles[0].my_player = "Tyler O'Connor"; try { localStorage.setItem('golf:me-name', "Tyler O'Connor"); } catch (e) {} getMeName = async () => "Tyler O'Connor"; window.uiConfirm = uiConfirm = async m => { (window.__asked = window.__asked || []).push(m); return true; };
  window.__pid = pid; return pid;
}
// one day through the app's own steps: save the matches, build the groups, Start
async function pageLaunch(a) {
  const { TID, d, m } = a, DB = window.__fakeDB, dayId = 'cccccccc-0000-4000-8000-00000000000' + d; state.game = null; state.viewOnlyMode = false;
  _t2Current = await t2Get(TID); await _t2MuSave(_t2Current, d, { foursomes: m.map(x => ({ a: x[0].map(n => __pid[n]), b: x[1].map(n => __pid[n]) })) });
  await t2BuildCartsFromMatchups(dayId, d, { keepTimes: true }); _t2Current = await t2Get(TID); const r = await t2StartDay(dayId, d); await new Promise(z => setTimeout(z, 300));
  const gs = DB.tournament_groups.filter(g => g.day_id === dayId); return { r, n: gs.length, codes: gs.map(g => g.game_code), sizes: gs.map(g => DB.tournament_group_members.filter(x => x.group_id === g.id).length), asked: window.__asked || [] };
}
// hole-by-hole outcomes that give the book's result. stop = true: the match ends when it is over (nobody plays on).
function outcomes(res, w, rnd) {
  if (w === 'H') { const o = Array(18).fill('H'), k = 3 + Math.floor(rnd() * 3); const ix = Array.from({ length: 18 }, (_, i) => i).sort(() => rnd() - .5); for (let i = 0; i < k; i++) { o[ix[i]] = 'A'; o[ix[i + k]] = 'B'; } for (let up = 0, i = 0; i < 18; i++) { up += o[i] === 'A' ? 1 : o[i] === 'B' ? -1 : 0; if (Math.abs(up) > 17 - i) return outcomes(res, w, rnd); } return { o, last: 18 }; }
  const L = w === 'A' ? 'B' : 'A', m = /^(\d+)&(\d+)$/.exec(res), u = /^(\d+) up$/i.exec(res), up = m ? +m[1] : +u[1], last = m ? 18 - m[2] : 18;
  for (;;) { const lose = Math.floor(rnd() * 4), o = Array(last).fill('H'); const ix = Array.from({ length: last }, (_, i) => i).sort(() => rnd() - .5); if (2 * lose + up > last) continue; for (let i = 0; i < lose + up; i++) o[ix[i]] = w; for (let i = lose + up; i < 2 * lose + up; i++) o[ix[i]] = L;
    let n = 0, ok = true; for (let i = 0; i < last; i++) { n += o[i] === w ? 1 : o[i] === L ? -1 : 0; if (Math.abs(n) > 17 - i && i < last - 1) ok = false; } if (ok) return { o, last }; }
}
function rng(s) { return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 15), 0x2c1b3c6d); z = Math.imul(z ^ (z >>> 12), 0x297a2d39); return ((z ^ (z >>> 15)) >>> 0) / 4294967296; }; }
const strokes = (H, si) => H >= 0 ? Math.floor(H / 18) + (si <= H % 18 ? 1 : 0) : -(Math.floor(-H / 18) + ((19 - si) <= (-H) % 18 ? 1 : 0));
const Q = d => d <= -3 ? 8 : d === -2 ? 6 : d === -1 ? 4 : d === 0 ? 2 : d === 1 ? 1 : 0;
// scores for one match. card = { pars, sis, hcp: {name: n} }; playOn = keep scoring after it is over (must not change the result)
function cardFor(fmt, mt, card, rnd, playOn) {
  const S = {}, T = {}; const all = mt[0].concat(mt[1]);
  if (fmt === 'teamquota') { all.forEach(n => { S[n] = card.pars.map(p => p + (rnd() < .5 ? 1 : 2)); }); const tot = sd => mt[sd].reduce((t, n) => t + S[n].reduce((x, s, h) => x + Q(s - card.pars[h]), 0) - (36 - card.hcp[n]), 0);
    for (const sd of [0, 1]) for (let k = 0; tot(sd) !== mt[3][sd]; k++) { if (k > 90000) throw new Error('quota ' + mt); const n = mt[sd][Math.floor(rnd() * 2)], h = Math.floor(rnd() * 18), was = S[n][h], b = Math.abs(tot(sd) - mt[3][sd]); S[n][h] = card.pars[h] + Math.floor(rnd() * 4) - 1; if (Math.abs(tot(sd) - mt[3][sd]) > b) S[n][h] = was; } return { S, last: 18 }; }
  const { o, last } = outcomes(mt[3], mt[2], rnd), full = o.concat(Array.from({ length: 18 - o.length }, () => playOn ? 'ABH'[Math.floor(rnd() * 3)] : null));
  if (fmt === 'scramble') { full.forEach((r, h) => { if (!r) return; const b = card.pars[h] - Math.floor(rnd() * 2); T[h + 1] = r === 'A' ? [b, b + 1] : r === 'B' ? [b + 1, b] : [b, b]; }); return { T, last }; }
  all.forEach(n => { S[n] = Array(18).fill(null); });
  full.forEach((r, h) => { if (!r) return; const net = card.pars[h] + Math.floor(rnd() * 2), w = { A: [net, net + 1], B: [net + 1, net], H: [net, net] }[r];
    [0, 1].forEach(sd => { const ball = Math.floor(rnd() * mt[sd].length); mt[sd].forEach((n, i) => { const nt = w[sd] + (i === ball ? 0 : 1 + Math.floor(rnd() * 2)); S[n][h] = nt + strokes(card.hcp[n], card.sis[h]); if (S[n][h] < 1) throw new Error('neg'); }); }); });
  return { S, last };
}
async function pageCard(a) { const c = __fakeDB.tournament_groups.filter(g => g.game_code && /^cccc/.test(g.day_id) && Number(g.day_id.slice(-1)) === a.d); const out = []; for (const z of c) { const g = await loadGame(z.game_code); out.push({ code: g.code, group: g.t2.group, pars: g.pars, sis: g.sis, names: g.players.map(p => p.name), hcp: Object.fromEntries(g.players.map(p => [p.name, p.hcp])), games: g.games, ids: Object.fromEntries(g.players.map(p => [p.name, p.id])) }); } return out; }
async function pageScore(a) { const g = await loadGame(a.code); state.game = g; if (a.S) Object.keys(a.S).forEach(n => { a.S[n].forEach((v, h) => { if (v !== (g.scores[a.ids[n]] || [])[h]) { g.scores[a.ids[n]][h] = v; _markScoreTouched('scores', a.ids[n], h); } }); }); if (a.T) { g.scrambleData = {}; Object.keys(a.T).forEach(h => { const sideA = g.games.scramble.teamA.includes(a.ids[a.A[0]]); g.scrambleData[h] = { teamA: a.T[h][sideA ? 0 : 1], teamB: a.T[h][sideA ? 1 : 0] }; }); } if (a.fin) g.finishedAt = Date.now(); const ok = await saveGame(g); state.game = null; return ok; }
async function pageRead(a) { try { _t2InvalidateFieldRounds(a.TID); } catch (e) {} const t = await t2Get(a.TID), c = await t2LoadCupStandings(t), s = c.standings, rs = __fakeDB.games.filter(r => r.data && r.data.t2 && r.data.t2.tournamentId === a.TID).map(r => r.data);
  const M = bgEvpCupModel({ settings: t.settings, players: c.players, rounds: rs, days: c.days }); const nm = {}; c.players.forEach(p => { nm[p.id] = p.display_name; });
  return { A: s.points.A, B: s.points.B, lines: s.lines.map(l => ({ d: l.day, a: l.a, b: l.b, l: l.label, dec: l.decided })), page: { a: M.a, b: M.b, ap: M.ap, bp: M.bp, days: M.days, rec: M.records, res: M.matches.map(m => ({ d: m.day, g: m.group, a: m.a, b: m.b, dec: m.decided, txt: bgCupLblWin(m), raw: m.label, who: (m.ln.ia || []).concat(m.ln.ib || []).map(id => (m.g.players.find(p => p.id === id) || {}).name) })) } }; }
module.exports = { cardFor, rng, strokes, Q, outcomes, pageCard, pageScore, pageRead, U, BOOK, TID, pageSeed, pageLaunch };
