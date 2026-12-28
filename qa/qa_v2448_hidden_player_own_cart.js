'use strict';
// qa_v2448_hidden_player_own_cart.js -- v2448 (Tyler 12/28): on the PUBLIC event page a hidden player's match INSIDE HIS OWN CART counts too, with
// his name hidden ("Private player"), like his cross games since v2446. Made-up names.
//  A. the app's half: with every cart game he is in (match, Nassau, skins -- set for the cart, or by the day), everybody else's Units are what they
//     are when nobody is hidden; "Private player" carries his side; he is on no card and in no field pool; his name is nowhere
//  B. the server's half (LOCAL throw-away Postgres: bash qa/setup_league_pg.sh <schema>; rolled back): what is sent, and end to end
//   node qa/qa_v2448_hidden_player_own_cart.js golf-app.html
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
const U = k => '00000000-0000-4000-a448-' + String(k).padStart(12, '0'), TID = U(1), KEY = 'QAKEY2448ABCDEF';
const CARTS = [['Alan Able', 'Cora Cobb'], ['Bo Hidden', 'Dee Dunn', 'Eli East']], HIDE = 'Bo Hidden', ALIAS = 'Private player', FIN = 1798600000000;
const UID = {}; CARTS.flat().forEach((nm, i) => { UID[nm] = U(10 + i); });
let GAMES = 'match', WHERE = 'groupGames', FIELD = false;
function mkCart(ci) { const code = 'QA2448G' + (ci + 1), players = CARTS[ci].map((nm, i) => ({ id: 't2p' + i + '-' + code, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ')[1], hcp: 0, rawHcp: 0, baseHcp: 0, teeLabel: 'Blue', playsGross: false, uid: UID[nm], email: nm.split(' ')[0].toLowerCase() + '@example.com' }));
  const OFF = { 'Alan Able': h => 1, 'Cora Cobb': h => 2, 'Bo Hidden': h => (h % 3 === 0 ? -1 : 0), 'Dee Dunn': h => (h % 5 === 0 ? -1 : 1), 'Eli East': h => 2 };
  const scores = {}; players.forEach(p => { scores[p.id] = PARS18.map((par, h) => par + OFF[p.name](h)); });
  const pr = (a, b, v) => { const ps = [players[a], players[b]]; return { value: v, net: false, participants: ps.map(p => p.id), participantNames: ps.map(p => p.name) }; };
  const G = {}; if (ci === 1) { if (/match/.test(GAMES)) { const i1 = pr(1, 0, 5), i2 = pr(1, 2, 3); G.match = Object.assign({}, i1, { instances: [i1, i2] }); } if (/nassau/.test(GAMES)) { const i = Object.assign(pr(0, 2, 4), { segments: 'all' }); G.nassau = Object.assign({}, i, { instances: [i] }); } if (/skins/.test(GAMES)) G.skins = { mode: 'perskin', value: 1, net: false, tieRule: 'carry', participants: players.map(p => p.id), participantNames: players.map(p => p.name) }; }
  const g = { code, tourneyId: TID, players, scores, pars: PARS18.slice(), sis: SIS18.slice(), holes: 18, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, basis: 'full', hcp18: true, holes: 18, noHandicaps: false, noPar3Strokes: false },
    course: 'QA Course', courseId: 'qa-course', games: {}, cellAt: { scores: {} }, createdAt: FIN - 2e7 + ci, updatedAt: FIN, finishedAt: FIN + ci, t2: { tournamentId: TID, day: 1, groupId: 'grp-' + ci, group: ci + 1, dayGameKeys: [] } };
  if (Object.keys(G).length) g[WHERE] = G; return g; }
const SETTINGS = () => ({ pageKey: KEY, type: 'oneday', tz: 'America/Chicago', dayGames: {}, crossBets: { 1: {} }, ...(FIELD ? { tourneySidePots: { lowNet: { on: true, value: 10 } } } : {}) });
function sent(shape) { const rounds = [mkCart(0), mkCart(1)].map(g => { g = cl(g); g.players = g.players.map(p => { p = cl(p); delete p.uid; delete p.email; return p; }); return g; }), settings = SETTINGS(); delete settings.pageKey;
  if (shape === 'nobody hidden') return { rounds, settings };
  const names = (o, f) => { if (Array.isArray(o)) o.forEach(x => names(x, f)); else if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (k === 'participantNames') o[k] = f(o[k]); else names(o[k], f); }); };
  rounds.forEach(g => { const h = g.players.filter(p => p.name === HIDE); g.players = g.players.filter(p => p.name !== HIDE); [g.games, g.groupGames].forEach(b => names(b, a => shape === 'v2446' ? a.filter(x => x !== HIDE) : a.map(x => x === HIDE ? ALIAS : x)));
    if (shape === 'new' && h.length) g.privatePlayers = h.map(p => ({ id: p.id, hcp: p.hcp, rawHcp: p.rawHcp, baseHcp: p.baseHcp, teeLabel: p.teeLabel, playsGross: p.playsGross, name: ALIAS, private: true })); });
  return { rounds, settings }; }
async function page(S) {   // the page's own sums: Units rows (whole, as printed), who-pays-who, the Matches cards
  const t = { id: TID, name: 'QA v2446 event', num_days: 1, status: 'active', settings: cl(S.settings) }, rounds = cl(S.rounds), before = J(rounds);
  T.HG.S.rounds = rounds; install({ tid: TID, t, rounds }); const pay = await COMB(t); if (!pay || !pay.rows) return { err: 'no payout' };
  const d = {}; pay.rows.forEach(r => { d[r.id] = Number(r.net) || 0; }); const w = WHOLE(d, pay.rows), raw = {}, names = {}; pay.rows.forEach(r => { raw[r.id] = c2(r.net); names[r.id] = r.name; });
  let models = []; try { models = MODELS(t, rounds.map(g => ({ data: g }))) || []; } catch (e) { models = [{ err: String(e.message) }]; }
  return { raw, whole: w, names, text: J([pay.rows, pay.byGame, pay.players, pay.cross && pay.cross.matches, pay.crossDropped, models]), models: J(models), untouched: J(rounds) === before, cardNames: rounds.flatMap(g => g.players.map(p => p.name)), dropped: (pay.crossDropped || []).length }; }
(async () => {
  const K = {}; CARTS.flat().concat(ALIAS).forEach(x => { K[x] = nk(x); }); const kB = K[HIDE], kP = K[ALIAS], others = CARTS.flat().filter(x => x !== HIDE); let moved = 0;
  for (const w of ['groupGames', 'games']) for (const gm of ['match', 'nassau', 'skins', 'match nassau skins']) { GAMES = gm; WHERE = w; const tag = w + ' / ' + gm + ': ';
    const full = await page(sent('nobody hidden')), old = await page(sent('v2446')), nw = await page(sent('new')); if (!ok(!full.err && !nw.err, tag + 'the page works', [full.err, nw.err])) continue;
    ok(Object.values(full.raw).some(v => v), tag + 'there is something to win', full.raw); if (others.some(x => (old.raw || {})[K[x]] !== full.raw[K[x]])) moved++;
    ok(others.every(x => (nw.raw[K[x]] || 0) === (full.raw[K[x]] || 0) && (nw.whole[K[x]] || 0) === (full.whole[K[x]] || 0)), tag + 'everybody else has the Units they have when nobody is hidden', [full.raw, nw.raw]);
    ok((nw.raw[kP] || 0) === (full.raw[kB] || 0) && nw.names[kP] === ALIAS && !(kB in nw.raw), tag + '"Private player" carries his side; no row in his name', [full.raw, nw.raw]);
    ok(Math.abs(Object.values(nw.raw).reduce((a, v) => a + v, 0)) < 0.011, tag + 'the Units add to zero', nw.raw);
    ok(!/bo hidden/i.test(nw.text) && nw.untouched && nw.cardNames.length === 4 && nw.cardNames.indexOf(ALIAS) < 0, tag + 'his name is nowhere, and he is on no card', nw.cardNames);
    const POT = F('bgPotRowsForRound'), SEAT = F('_bgEvpPrivRound'); if (ok(!!SEAT, tag + 'the cart is seated for its own games')) { const r = sent('new').rounds[1], f = sent('nobody hidden').rounds[1], a = J(POT(SEAT(r))).replace(/Private player|Private/g, 'X'), b = J(POT(f)).replace(/Bo Hidden|Bo H\.?|\bBo\b/g, 'X'); ok(a === b, tag + '"who won what" for the cart is the same but for the name', [a, b]); } }
  ok(moved >= 6, 'the fault is real: with the page as v2446 sends it, the others\' Units are wrong', moved);
  FIELD = true; GAMES = 'match'; WHERE = 'groupGames'; { const S = sent('new'), S0 = cl(S); S0.rounds.forEach(g => { delete g.privatePlayers; delete g.groupGames; }); const a = await page(S), b = await page(S0), fld = p => J(((JSON.parse(p.text)[1]) || []).filter(x => /low net/i.test(x.label || x.key || ''))); ok(!a.err && !b.err && fld(a).length > 4 && fld(a) === fld(b) && fld(a).indexOf('rivate') < 0, 'a field pool is not touched: he is not in it', [fld(a), fld(b)]); } FIELD = false;
  { const g = mkCart(1), S = F('_bgEvpPrivRound'); ok(S && S(g) === g, 'a round of the app itself goes through untouched'); }
  const ARGS = (process.env.EVPG || '-h /tmp/evpg -p 5544 -U postgres lg').split(' '); if (/supabase|pooler|amazonaws/i.test(ARGS.join(' '))) throw new Error('local database only'); 
  const SQ = f => path.join(__dirname, '..', 'supabase', f), OLDF = SQ('v2446_event_page_hidden_cross_game.sql'), NEWF = SQ('v2448_event_page_hidden_own_cart_games.sql'); let SQLF = OLDF;
  const Q = o => "'" + JSON.stringify(o).replace(/'/g, "''") + "'::jsonb"; let skipped = '';
  const run = (hide, newSql, cross) => { const P = CARTS.flat(), games = [mkCart(0), mkCart(1)], settings = SETTINGS(); 
    const sql = 'begin; set local session_replication_role = replica;\n' + (newSql ? fs.readFileSync(SQLF, 'utf8') + '\n' : '')
      + 'insert into auth.users(id) values ' + P.map(nm => "('" + UID[nm] + "')").join(',') + ' on conflict do nothing;\n'
      + 'insert into public.profiles(id, display_name, my_player, public_events) values ' + P.map(nm => "('" + UID[nm] + "','" + nm + "','" + nm + "'," + !(hide && nm === HIDE) + ')').join(',') + ';\n'
      + "insert into public.tournaments(id, name, num_days, status, commissioner_id, settings) values ('" + TID + "','QA v2446',1,'active','" + UID['Alan Able'] + "'," + Q(settings) + ');\n'
      + "insert into public.tournament_days(id, tournament_id, day_number, play_date, format) values ('" + U(2) + "','" + TID + "',1,'2027-01-02','stroke');\n"
      + games.map((g, ci) => "insert into public.tournament_groups(id, day_id, group_number, game_code) values ('" + U(3 + ci) + "','" + U(2) + "'," + (ci + 1) + ",'" + g.code + "');\n").join('')
      + 'insert into public.tournament_players(id, tournament_id, user_id, display_name, handicap) values ' + P.map((nm, i) => "('" + U(20 + i) + "','" + TID + "','" + UID[nm] + "','" + nm + "',0)").join(',') + ';\n'
      + 'insert into public.tournament_group_members(id, group_id, tournament_player_id, slot) values ' + P.map((nm, i) => "('" + U(30 + i) + "','" + U(3 + (i < 2 ? 0 : 1)) + "','" + U(20 + i) + "'," + ((i % 2) + 1) + ')').join(',') + ';\n'
      + games.map(g => "insert into public.games(code, type, data) values ('" + g.code + "','game'," + Q(g) + ');\n').join('')
      + "select 'OUT1' || coalesce(public.bg_event_page('" + TID + "','" + KEY + "')::text, 'null');\nselect 'OUT2' || coalesce(public.bg_event_page('" + TID + "','" + KEY + "x')::text, 'null');\nrollback;";
    const r = spawnSync('psql', [...ARGS, '-qAt', '-v', 'ON_ERROR_STOP=1'], { input: sql, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.error || (r.status && /could not connect|No such file|does not exist/i.test(r.stderr) && !/ERROR:\s+(relation|function|column)/.test(r.stderr))) { skipped = 'no local Postgres copy (set EVPG)'; return null; } if (r.status) throw new Error(r.stderr.slice(0, 700));
    const o = {}; r.stdout.split('\n').forEach(l => { const m = /^OUT(\d)(.*)$/.exec(l); if (m) o[m[1]] = m[2]; }); return o; };
  const asPage = o => { const b = JSON.parse(o[1]); return { b, S: { rounds: b.rounds, settings: Object.assign({}, b.game_settings || {}, b.settings || {}) } }; }, same = x => String(x).replace(/"created_at": "[^"]*"/g, '');
  GAMES = 'match nassau skins'; const B0 = run(false, true, true);
  if (B0 && !skipped) { const V = run(true, true, true); SQLF = NEWF; const P0 = run(false, true, true), N1 = run(true, true, true); GAMES = ''; const N2 = run(true, true, true); SQLF = OLDF; const V2 = run(true, true, true); GAMES = 'match nassau skins';
    ok(same(P0[1]) === same(B0[1]), 'B nobody hidden: sent exactly as v2446 sends it'); ok(same(N2[1]) === same(V2[1]) && !/rivate/.test(N2[1]), 'B a hidden player whose cart has no games: sent exactly as v2446 sends it'); ok(N1[2] === 'null', 'B a wrong key still gets nothing');
    const t = N1[1], w = asPage(N1), r = w.b.rounds.find(g => g.code === 'QA2448G2'), pp = r.privatePlayers || []; ok(!/bo hidden/i.test(t) && t.indexOf(UID[HIDE]) < 0 && !/bo@example/.test(t), 'B his name, account id and email are nowhere in what the page is sent');
    ok(pp.length === 1 && pp[0].name === ALIAS && Object.keys(pp[0]).every(k => ['id', 'hcp', 'rawHcp', 'baseHcp', 'teeLabel', 'tee', 'gender', 'playsGross', 'name', 'private'].indexOf(k) >= 0), 'B one private entry: id, handicap, tee, alias', pp); ok(J(r.groupGames ? r.groupGames.match.instances[0].participantNames : 0) === J(['Dee Dunn', ALIAS]), 'B the match keeps both places, in order', r.groupGames && r.groupGames.match);
    ok(r.players.length === 2 && w.b.players.length === 4 && w.b.days[0].groups[1].players.length === 2, 'B still off the card, the player list and the tee sheet'); const truth = await page(asPage(B0).S), got = await page(w.S), was = await page(asPage(V).S);
    ok(others.every(x => (got.raw[K[x]] || 0) === (truth.raw[K[x]] || 0)) && got.raw[kP] === truth.raw[kB], 'B end to end: the same Units as when nobody is hidden', [truth.raw, got.raw]); ok(others.some(x => (was.raw[K[x]] || 0) !== (truth.raw[K[x]] || 0)), 'B (v2446: they were not)'); }
  console.log((fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed' : 'All ' + n + ' checks passed') + '  (qa_v2448_hidden_player_own_cart on ' + path.basename(HTML) + ')' + (skipped ? '   [server half SKIPPED: ' + skipped + ']' : '')); fails.slice(0, 20).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { realLog('crashed', e && e.stack || e); process.exit(2); });
