'use strict';
// qa/qa_v2446_rules_hidden_player_cross_game.js -- v2446 (Tyler 12/28): on the PUBLIC event page a cross game with a player who switched
// "Show me on public event pages" off is shown with his NAME hidden ("Private player"), so his opponent's public Units total includes it.
// (v2443's server change made the game disappear; Tyler did not keep that.) Made-up names.
//  A. the app's half, against both shapes the server can send:
//     - today's server (v2443): the cross game is not sent -> the page works as it does today (the opponent's total is short by that game)
//     - the new server: the game is sent with "Private player" and the round carries `privatePlayers` -> the opponent's Units are the same as
//       when nobody is hidden; a "Private player" row carries the other side; the totals add to zero; the Matches tab has the game;
//       the hidden name is nowhere in what is drawn; he is on no card and in no pool; nothing in the round data is changed
//  B. the server's half (the PROPOSED sql, in one transaction that is rolled back on a LOCAL Postgres copy; skipped when there is none):
//     the hidden name / account id is nowhere in what the page is sent; the cross game is there under the alias; `privatePlayers` holds only
//     id / handicap / tee / alias; a tourney with nobody hidden, or a hidden player in no cross game, is sent as v2443 sends it; and the
//     app settles the server's own answer to the same Units as when nobody is hidden.
//   node qa/qa_v2446_rules_hidden_player_cross_game.js golf-app.html
//   B needs: EVPG = psql arguments (default -h /tmp/evpg_ev -p 5546 -U postgres ev; never the live database) and the sql file
//   (EVSQL, default supabase/v2446_event_page_hidden_cross_game.sql, else /home/claude/overnight/v2446_sql/v2446_event_page_hidden_cross_game.sql)
const path = require('path'), fs = require('fs'), { spawnSync } = require('child_process');
const HTML = path.resolve(process.argv[2] || path.join(__dirname, '..', 'golf-app.html')); const DIR = path.join(__dirname, 'v2002_matrix');
const realErr = console.error, realWarn = console.warn, realLog = console.log;
function loadPrelude(file, cutMarker, names) {
  const src = fs.readFileSync(path.join(DIR, file), 'utf8'); const cut = src.indexOf(cutMarker); if (cut < 0) throw new Error(file + ': cut marker not found');
  const body = src.slice(src.indexOf('\n', src.indexOf("'use strict'")) + 1, cut);
  const fakeProcess = { argv: [process.argv[0], path.join(DIR, file), HTML], env: Object.assign({}, process.env, { TOURNEY_FUZZ: '0' }), exit: () => {}, stdout: { write: () => true }, on: () => {} };
  const quiet = { log: () => {}, error: () => {}, warn: () => {}, info: () => {} };
  const ret = '\nreturn { ' + names.map(n => n + ': (typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined)').join(', ') + ' };';
  const out = new Function('require', 'process', '__dirname', 'console', body + ret)(require, fakeProcess, DIR, quiet);
  console.error = realErr; console.warn = realWarn; console.log = realLog; return out;
}
const T = loadPrelude('tourney.js', '\n(async () => {', ['qa', 'HG', 'install', 'nk', 'PARS18', 'SIS18']); console.warn = console.error = () => {};
const { qa, install, nk, PARS18, SIS18 } = T; const F = n => qa.fn(n), COMB = F('t2ComputeCombinedPayouts'), MODELS = F('t2EventMatchModels'), WHOLE = F('bgNetsWhole');
let n = 0; const fails = []; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d === undefined ? '' : '   ' + JSON.stringify(d).slice(0, 500))); return c; };
const cl = x => JSON.parse(JSON.stringify(x)), J = JSON.stringify, c2 = v => Math.round((Number(v) || 0) * 100) / 100;
const U = k => '00000000-0000-4000-a446-' + String(k).padStart(12, '0'), TID = U(1), KEY = 'QAKEY2446ABCDEF';
const CARTS = [['Alan Able', 'Cora Cobb'], ['Bo Hidden', 'Dee Dunn']], HIDE = 'Bo Hidden', ALIAS = 'Private player', FIN = 1798000000000;
const UID = {}; CARTS.flat().forEach((nm, i) => { UID[nm] = U(10 + i); });
// two carts of two; Alan (cart 1) beats Bo (cart 2) on every hole. A 5-unit cross match Alan v Bo, and one between the two others.
function mkCart(ci) { const code = 'QA2446G' + (ci + 1), players = CARTS[ci].map((nm, i) => ({ id: 't2p' + i + '-' + code, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ')[1], hcp: 0, rawHcp: 0, baseHcp: 0, teeLabel: 'Blue', playsGross: false, uid: UID[nm], email: nm.split(' ')[0].toLowerCase() + '@example.com' }));
  const scores = {}; players.forEach(p => { scores[p.id] = PARS18.map(par => par + (p.name === 'Alan Able' ? 0 : p.name === HIDE ? 1 : p.name === 'Cora Cobb' ? 1 : 2)); });
  return { code, tourneyId: TID, players, scores, pars: PARS18.slice(), sis: SIS18.slice(), holes: 18, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18, noHandicaps: false, noPar3Strokes: false },
    course: 'QA Course', courseId: 'qa-course', games: {}, cellAt: { scores: {} }, createdAt: FIN - 2e7 + ci, updatedAt: FIN, finishedAt: FIN + ci, t2: { tournamentId: TID, day: 1, groupId: 'grp-' + ci, group: ci + 1, dayGameKeys: [] } }; }
const SETTINGS = () => ({ pageKey: KEY, type: 'oneday', tz: 'America/Chicago', dayGames: {}, crossBets: { 1: {
  xb1: { kind: 'match', names: ['Alan Able', HIDE], value: 5, net: false, savedAt: 5, by: HIDE, byUid: UID[HIDE] },
  xb2: { kind: 'match', names: ['Cora Cobb', 'Dee Dunn'], value: 3, net: false, savedAt: 6, by: 'Cora Cobb', byUid: UID['Cora Cobb'] } } } });
// what the server sends for the page, three ways (the same rules the sql applies)
function sent(shape) { const rounds = [mkCart(0), mkCart(1)].map(g => { g = cl(g); g.players = g.players.map(p => { p = cl(p); delete p.uid; delete p.email; return p; }); return g; }), settings = SETTINGS(); delete settings.pageKey;
  if (shape === 'nobody hidden') return { rounds, settings };
  rounds.forEach(g => { const h = g.players.filter(p => p.name === HIDE); g.players = g.players.filter(p => p.name !== HIDE);
    if (shape === 'new' && h.length) g.privatePlayers = h.map(p => ({ id: p.id, hcp: p.hcp, rawHcp: p.rawHcp, baseHcp: p.baseHcp, teeLabel: p.teeLabel, playsGross: p.playsGross, name: ALIAS, private: true })); });
  const bag = settings.crossBets[1]; Object.keys(bag).forEach(id => { const b = bag[id]; if (b.by === HIDE) { delete b.by; delete b.byUid; } if (b.names.indexOf(HIDE) < 0) return;
    if (shape === 'v2443') delete bag[id]; else { b.names = b.names.map(x => x === HIDE ? ALIAS : x); b.private = true; } });
  return { rounds, settings }; }
async function page(S) {   // the page's own sums: Units rows (whole, as printed), who-pays-who, the Matches cards
  const t = { id: TID, name: 'QA v2446 event', num_days: 1, status: 'active', settings: cl(S.settings) }, rounds = cl(S.rounds), before = J(rounds);
  T.HG.S.rounds = rounds; install({ tid: TID, t, rounds }); const pay = await COMB(t); if (!pay || !pay.rows) return { err: 'no payout' };
  const d = {}; pay.rows.forEach(r => { d[r.id] = Number(r.net) || 0; }); const w = WHOLE(d, pay.rows), raw = {}, names = {}; pay.rows.forEach(r => { raw[r.id] = c2(r.net); names[r.id] = r.name; });
  let models = []; try { models = MODELS(t, rounds.map(g => ({ data: g }))) || []; } catch (e) { models = [{ err: String(e.message) }]; }
  return { raw, whole: w, names, text: J([pay.rows, pay.byGame, pay.players, pay.cross && pay.cross.matches, pay.crossDropped, models]), models: J(models), untouched: J(rounds) === before, cardNames: rounds.flatMap(g => g.players.map(p => p.name)), dropped: (pay.crossDropped || []).length }; }
(async () => {
  const kA = nk('Alan Able'), kB = nk(HIDE), kP = nk(ALIAS), kC = nk('Cora Cobb'), kD = nk('Dee Dunn');
  // ---------------------------------------------------------------- A. the app's half
  const full = await page(sent('nobody hidden'));
  ok(!full.err && full.raw[kA] === 5 && full.raw[kB] === -5 && full.raw[kC] === 3 && full.raw[kD] === -3, 'A nobody hidden: Alan +5 / Bo -5 from their cross game, Cora +3 / Dee -3 from theirs', full.raw);
  const old = await page(sent('v2443'));
  ok(!old.err && !old.raw[kA] && old.raw[kC] === 3 && old.raw[kD] === -3 && !(kP in old.raw) && !(kB in old.raw), 'A today\'s server (the game is not sent): the page still works; the other cross game is there; Alan\'s total is short by the hidden game', old.raw);
  ok(old.text.indexOf(HIDE) < 0 && old.text.toLowerCase().indexOf('bo hidden') < 0, 'A today\'s server: the hidden name is nowhere in what is drawn');
  const nw = await page(sent('new'));
  if (ok(!nw.err, 'A new server shape: the page works', nw.err)) {
    ok(nw.raw[kA] === full.raw[kA] && nw.whole[kA] === 5, 'A new server: Alan\'s public Units INCLUDE the cross game with the hidden player (+5, the same as when nobody is hidden)', nw.raw);
    ok(nw.raw[kC] === full.raw[kC] && nw.raw[kD] === full.raw[kD], 'A new server: everybody else\'s Units are what they were', nw.raw);
    ok(nw.raw[kP] === -5 && nw.names[kP] === ALIAS && !(kB in nw.raw), 'A new server: the other side of the game is a "Private player" row (-5); there is no row in his name', [nw.raw, nw.names]);
    ok(Object.keys(nw.raw).reduce((a, k) => a + nw.raw[k], 0) === 0 && Object.keys(nw.whole).reduce((a, k) => a + nw.whole[k], 0) === 0, 'A new server: the Units add to zero', nw.whole);
    ok(nw.text.indexOf(HIDE) < 0 && nw.text.toLowerCase().indexOf('bo hidden') < 0 && nw.text.indexOf(UID[HIDE]) < 0, 'A new server: his name is nowhere in the Units rows, the game lists, who-pays-who or the Matches cards');
    ok(/Private/.test(nw.models) && /Alan/.test(nw.models), 'A new server: the Matches tab has the game, Alan v Private player', nw.models.slice(0, 300));
    ok(nw.dropped === 0, 'A new server: the game is settled, not listed as dropped', nw.dropped);
    ok(nw.untouched && nw.cardNames.indexOf(ALIAS) < 0 && nw.cardNames.length === 3, 'A new server: he is on no card (the round data is not changed; the cards list the three others)', nw.cardNames);
  }
  { const g = mkCart(1), rows = [{ data: g }], same = F('_bgEvpPrivRows') ? F('_bgEvpPrivRows')(rows) : null; ok(same === rows, 'A a round with no private players (every round in the app itself) goes through untouched -- the very same list', typeof same);
    const g2 = cl(g); g2.privatePlayers = [{ id: g2.players[0].id, name: ALIAS }, { name: ALIAS }, null, { id: 'zz9', name: '' }]; const r2 = F('_bgEvpPrivRows') ? F('_bgEvpPrivRows')([{ data: g2 }]) : null; ok(r2 && r2[0].data.players.length === g2.players.length, 'A a private entry that is already on the card, has no id or no name is ignored', r2 && r2[0].data.players.length); }
  // ---------------------------------------------------------------- B. the server's half (local copy only)
  const ARGS = (process.env.EVPG || '-h /tmp/evpg_ev -p 5546 -U postgres ev').split(' '); if (/supabase|pooler|amazonaws/i.test(ARGS.join(' '))) throw new Error('local database only');
  const SQLF = process.env.EVSQL || [path.join(__dirname, '..', 'supabase', 'v2446_event_page_hidden_cross_game.sql'), '/home/claude/overnight/v2446_sql/v2446_event_page_hidden_cross_game.sql'].find(f => fs.existsSync(f));
  const Q = o => "'" + JSON.stringify(o).replace(/'/g, "''") + "'::jsonb"; let skipped = '';
  const run = (hide, newSql, cross) => { const P = CARTS.flat(), games = [mkCart(0), mkCart(1)], settings = SETTINGS(); if (!cross) delete settings.crossBets[1].xb1;
    const sql = 'begin; set local session_replication_role = replica;\n' + (newSql ? fs.readFileSync(SQLF, 'utf8') + '\n' : '')
      + 'insert into auth.users(id) values ' + P.map(nm => "('" + UID[nm] + "')").join(',') + ' on conflict do nothing;\n'
      + 'insert into public.profiles(id, display_name, my_player, public_events) values ' + P.map(nm => "('" + UID[nm] + "','" + nm + "','" + nm + "'," + !(hide && nm === HIDE) + ')').join(',') + ';\n'
      + "insert into public.tournaments(id, name, num_days, status, commissioner_id, settings) values ('" + TID + "','QA v2446',1,'active','" + UID['Alan Able'] + "'," + Q(settings) + ');\n'
      + "insert into public.tournament_days(id, tournament_id, day_number, play_date, format) values ('" + U(2) + "','" + TID + "',1,'2027-01-02','stroke');\n"
      + games.map((g, ci) => "insert into public.tournament_groups(id, day_id, group_number, game_code) values ('" + U(3 + ci) + "','" + U(2) + "'," + (ci + 1) + ",'" + g.code + "');\n").join('')
      + 'insert into public.tournament_players(id, tournament_id, user_id, display_name, handicap) values ' + P.map((nm, i) => "('" + U(20 + i) + "','" + TID + "','" + UID[nm] + "','" + nm + "',0)").join(',') + ';\n'
      + 'insert into public.tournament_group_members(id, group_id, tournament_player_id, slot) values ' + P.map((nm, i) => "('" + U(30 + i) + "','" + U(3 + Math.floor(i / 2)) + "','" + U(20 + i) + "'," + ((i % 2) + 1) + ')').join(',') + ';\n'
      + games.map(g => "insert into public.games(code, type, data) values ('" + g.code + "','game'," + Q(g) + ');\n').join('')
      + "select 'OUT1' || coalesce(public.bg_event_page('" + TID + "','" + KEY + "')::text, 'null');\nselect 'OUT2' || coalesce(public.bg_event_page('" + TID + "','" + KEY + "x')::text, 'null');\nrollback;";
    const r = spawnSync('psql', [...ARGS, '-qAt', '-v', 'ON_ERROR_STOP=1'], { input: sql, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.error || (r.status && /could not connect|No such file|does not exist/i.test(r.stderr) && !/ERROR:\s+(relation|function|column)/.test(r.stderr))) { skipped = 'no local Postgres copy (set EVPG)'; return null; } if (r.status) throw new Error(r.stderr.slice(0, 700));
    const o = {}; r.stdout.split('\n').forEach(l => { const m = /^OUT(\d)(.*)$/.exec(l); if (m) o[m[1]] = m[2]; }); return o; };
  if (!SQLF) skipped = 'the proposed sql file is not here (set EVSQL)';
  const asPage = o => { const b = JSON.parse(o[1]); return { b, S: { rounds: b.rounds, settings: Object.assign({}, b.game_settings || {}, b.settings || {}) } }; };
  const B0 = skipped ? null : run(false, false, true);
  if (B0 && !skipped) {
    const V1 = run(true, false, true), LIVE = /privatePlayers/.test(V1[1]);   // v2484: a server copy that already has it (or newer, v2464) is tested as it stands; the before / after lines only make sense on the older one
    const P0 = LIVE ? B0 : run(false, true, true), N1 = LIVE ? V1 : run(true, true, true), V2 = run(true, false, false), N2 = LIVE ? V2 : run(true, true, false);
    const same = x => String(x).replace(/"created_at": "[^"]*"/g, '');   // the test rows are stamped when they are made
    ok(same(P0[1]) === same(B0[1]), 'B nobody hidden: the proposed function sends exactly what v2443 sends');
    ok(same(N2[1]) === same(V2[1]) && !/privatePlayers|Private player/.test(N2[1]), 'B a hidden player who is in NO cross game: sent exactly as v2443 sends it (no private list, nothing new)');
    ok(N1[2] === 'null', 'B a wrong key still gets nothing', N1[2].slice(0, 30));
    const v = asPage(V1), w = asPage(N1), txt = N1[1];
    if (!LIVE) ok(!v.b.game_settings.crossBets[1].xb1, 'B (v2443 today: the cross game is not sent)');
    ok(!new RegExp(HIDE, 'i').test(txt) && txt.indexOf(UID[HIDE]) < 0 && !/bo@example/.test(txt), 'B proposed: his name, account id and email are nowhere in what the page is sent', (txt.match(new RegExp('.{40}' + HIDE + '.{20}', 'i')) || [])[0]);
    const xb = w.b.game_settings.crossBets[1].xb1; ok(xb && J(xb.names) === J(['Alan Able', ALIAS]) && xb.private === true && xb.value === 5 && !('by' in xb) && !('byUid' in xb), 'B proposed: the cross game is sent with "Private player" in his place; who saved it is not', xb);
    ok(J(w.b.game_settings.crossBets[1].xb2) === J(JSON.parse(B0[1]).game_settings.crossBets[1].xb2), 'B proposed: the other cross game is untouched');
    const r2 = w.b.rounds.find(g => g.code === 'QA2446G2'), r1 = w.b.rounds.find(g => g.code === 'QA2446G1'), pp = (r2 && r2.privatePlayers) || [];
    ok(r2 && r2.players.length === 1 && r2.players[0].name === 'Dee Dunn' && w.b.players.length === 3 && w.b.days[0].groups[1].players.length === 1, 'B proposed: he is still off the card, the player list and the tee sheet', [r2 && r2.players.map(p => p.name), w.b.players.length]);
    ok(pp.length === 1 && pp[0].name === ALIAS && pp[0].private === true && pp[0].id === 't2p0-QA2446G2' && pp[0].hcp === 0 && Object.keys(pp[0]).every(k => ['id', 'hcp', 'rawHcp', 'baseHcp', 'teeLabel', 'tee', 'gender', 'playsGross', 'name', 'private'].indexOf(k) >= 0), 'B proposed: his round carries one private entry: id, handicap, tee and the alias -- nothing else', pp);
    ok(r1 && !('privatePlayers' in r1), 'B proposed: a round he is not in carries no private list', r1 && Object.keys(r1).filter(k => /priv/.test(k)));
    const truth = await page(asPage(B0).S), got = await page(w.S), was = await page(v.S);
    ok(!got.err && got.raw[kA] === truth.raw[kA] && got.raw[kA] === 5 && got.raw[kP] === -5 && got.raw[kC] === truth.raw[kC] && got.raw[kD] === truth.raw[kD], 'B end to end: the app settles the proposed server\'s answer to the same Units as when nobody is hidden (Alan +5, Private player -5)', [truth.raw, got.raw]);
    if (!LIVE) ok(!was.err && !was.raw[kA], 'B end to end (v2443 today): Alan\'s public total is short by the game', was.raw);
    ok(got.text.indexOf(HIDE) < 0, 'B end to end: nothing the page draws names him');
  }
  console.log((fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed' : 'All ' + n + ' checks passed') + '  (qa_v2446_rules_hidden_player_cross_game on ' + path.basename(HTML) + ')' + (skipped ? '   [server half SKIPPED: ' + skipped + ']' : '   [server half run on the local copy, rolled back]'));
  fails.slice(0, 40).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { realLog('crashed', e && e.stack || e); process.exit(2); });
