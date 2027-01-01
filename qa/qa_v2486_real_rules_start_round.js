'use strict';
/* qa_v2486_real_rules_start_round.js -- Tyler 1/1/27: "Gregory started it but my phone could not connect to it." His phone slept right after it marked the group started, before it sent the round.
   Several phones, real app, real server rules.   node qa/qa_v2486_real_rules_start_round.js golf-app.html   (exit 2 = no local server) */
let L; try { L = require('./real_rules/lib.js'); L.sql('select 1'); L.sql(require('fs').readFileSync(__dirname + '/../supabase/v2486_start_group_in_one_step.sql', 'utf8') + ";notify pgrst, 'reload schema';"); } catch (e) { console.log('no local real-rules server -- skipped, not passed'); process.exit(2); }
const U = L.U, FILE = process.argv[2] || 'golf-app.html'; let n = 0, bad = 0; const ok = (c, l, d) => { n++; if (!c) { bad++; console.log('  x ' + l + '  ' + JSON.stringify(d === undefined ? null : d).slice(0, 700)); } }, W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  L.seed(DB => { DB.games = DB.games.filter(g => /:/.test(g.code) || /FIN/.test(g.code)); ['tournaments', 'tournament_days', 'tournament_groups', 'tournament_players', 'tournament_group_members', 'game_invites'].forEach(k => { DB[k] = []; }); });
  const N = await L.startServer(FILE), b = await L.launch(); const phones = []; const ph = async u => { const p = await L.phone(b, N.base, u); phones.push(p); await p.evaluate(() => { window.__say = []; const c = uiConfirm; window.__rc = c; uiConfirm = async (m) => { __say.push(String(m)); return true; }; const s = showToast; showToast = function (m) { __say.push(String(m)); return s.apply(this, arguments); }; if (typeof bgStartKeepersOk === 'function') bgStartKeepersOk = async () => true; }); return p; };
  const P = [['IDrive Bombs', U.T], ['Kevin Wells', U.K], ['Hoon Park', U.H], ['Gregory Jackson', null]];
  const mk = (t, name) => t.evaluate(async a => { const x = await t2Create({ name: a.name, numDays: 1 }), id = x.id || x, d = new Date(), y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    await t2SetDays(id, [{ dayNumber: 1, format: 'stroke', playDate: y }]); await t2MergeSettings(id, s => { s.type = 'oneday'; s.dayCourses = { 1: { id: 'buffalo-creek', name: 'Buffalo Creek Golf Club' } }; s.dayGames = { 1: { quota: { mode: 'pool', buyin: 10, payout: 'winner', basis: 'auto' } } }; });
    for (const p of a.P) await t2AddPlayer(id, { displayName: p[0], userId: p[1], handicap: 9, force: true }); const ds = await t2GetDays(id), pl = await t2GetPlayers(id); const g = await t2CreateGroup(ds[0].id, { groupNumber: 1, size: 4 });
    if (pl.length !== 4) throw new Error('players ' + JSON.stringify(pl.map(z => z.display_name)) + (window.__say || []).join('|')); for (let j = 0; j < 4; j++) await t2AddGroupMember(g.id, pl[j].id, null, j + 1); _t2Current = await t2Get(id); return { id, day: ds[0].id, g: g.id, n: pl.length, y }; }, { name, P });
  const start = (p, E) => p.evaluate(async E => { state.game = null; _t2Current = await t2Get(E.id); window._t2LaunchInFlight = false; try { _t2LaunchInFlight = false; } catch (e) {} return await t2StartDay(E.day, 1, {}); }, E);
  const code = E => L.sql("select coalesce(game_code,'') from tournament_groups where id='" + E.g + "'"), rounds = E => +L.sql("select count(*) from games where data->'t2'->>'tournamentId'='" + E.id + "'"), has = c => L.sql("select count(*) from games where code=" + L.lit(c)) === '1';
  const onIt = (p, c) => p.evaluate(c => !!(state.game && state.game.code === c && document.querySelector('#panel-score.active, .gps-open, body.gps-open')) || !!(state.game && state.game.code === c), c), said = p => p.evaluate(() => __say.splice(0));
  const until = async (f, s) => { for (let i = 0; i < s * 5; i++) { if (await f()) return i / 5; await W(200); } return null; };
  const k = await ph(U.K);

  { // 1. the phone dies the moment the group is marked started
    const t = await ph(U.T), E = await mk(t, 'Phone dies'); ok(E.n === 4, 'the event has its four players', E); const lg = t.__log = []; lg.push = function (e) { if ((e.m === 'PATCH' && /tournament_groups/.test(e.p) && /game_code/.test(e.in)) || /bg_t2_start_group/.test(e.p)) t.__offline = true; return Array.prototype.push.call(this, e); };   // not one more request leaves his phone after this
    start(t, E).catch(() => {});
    const s = await until(() => !!code(E), 40); await t.context().close(); ok(s != null, 'the group is marked started', t.__log.slice(-4)); const c = code(E); await W(300);
    ok(has(c), 'his phone dies right after the group is marked started: the round IS on the server', { c });
    await k.evaluate(c => { openT2Round(c); }, c); const r = await until(() => onIt(k, c), 12); ok(r != null, 'another player opens it straight away', await said(k)); }
  const t = await ph(U.T);
  { // 2. no answer from the server
    const E = await mk(t, 'No signal'); await said(t); const cut = r => r.abort(); await t.route(/rpc\/bg_t2_start_group/, cut); const r = await start(t, E); const m = (await said(t)).join(' | ');
    ok(!code(E) && rounds(E) === 0, 'no answer: nothing is marked started', { c: code(E), n: rounds(E) }); ok(/has not started because the server did not answer/.test(m) && !/another device/.test(m), 'and he is told so, not "already started on another device"', m);
    ok(L.sql("select status from tournaments where id='" + E.id + "'") !== 'live', 'the event does not say live'); await t.unroute(/rpc\/bg_t2_start_group/, cut); await start(t, E); ok(has(code(E)) && rounds(E) === 1, 'starting again works', code(E)); }
  { // 3. it got there but the answer was lost
    const E = await mk(t, 'Lost answer'); await said(t); let hit = 0; const lose = async r => { if (r.request().method() === 'POST' && !hit++) { try { await L.sql("select 1"); const h = r.request().headers(); await new Promise(z => { const q = require('http').request({ host: '127.0.0.1', port: process.env.RR_PORT || 3399, path: '/rpc/bg_t2_start_group', method: 'POST', headers: { authorization: h.authorization, 'content-type': 'application/json' } }, y => { y.resume(); y.on('end', z); }); q.end(r.request().postData()); }); } catch (e) {} return r.abort(); } return r.fallback(); };
    await t.route(/rpc\/bg_t2_start_group/, lose); await start(t, E); await t.unroute(/rpc\/bg_t2_start_group/, lose); ok(hit >= 1 && has(code(E)) && rounds(E) === 1, 'the answer got lost: one round, and his phone carries on with it', { say: await said(t), hit, n: rounds(E), on: await onIt(t, code(E)) }); ok(await onIt(t, code(E)), 'his own phone is on that round'); }
  { // 4. two people start the same group at once
    const E = await mk(t, 'Both start'); await k.evaluate(() => { state.game = null; }); await Promise.all([start(t, E), start(k, E).catch(() => {})]); ok(rounds(E) === 1 && has(code(E)), 'two phones start the same group: one round', { n: rounds(E), c: code(E) }); }
  { // 5. an older build left the gap: the others wait for it
    const E = await mk(t, 'Older build'); const c = 'WAITX' + String(Date.now()).slice(-4); L.sql("update tournament_groups set game_code='" + c + "' where id='" + E.g + "'"); await k.evaluate(() => { state.game = null; }); await said(k); await k.evaluate(c => openT2Round(c), c); const m = (await said(k)).join(' | ');
    ok(/has not sent it yet/.test(m) && !/Round not found/.test(m), 'the round has not arrived: he is told why', m); const src = L.sql("select data from games where data->'t2'->>'tournamentId' is not null and position(':' in code)=0 order by updated_at desc limit 1"), g = JSON.parse(src); g.code = c; g.t2.tournamentId = E.id; g.t2.groupId = E.g; g.t2.dayId = E.day; g.finishedAt = null;
    await W(5000); ok(!(await onIt(k, c)), 'nothing opens before it is there'); L.sql("insert into games(code,data) values('" + c + "'," + L.lit(JSON.stringify(g)) + "::jsonb)"); const s = await until(() => onIt(k, c), 15); ok(s != null, 'it opens by itself when it lands', s); console.log('  opened by itself after ' + s + ' s');
    await k.evaluate(() => { state.game = null; }); await said(k); await k.evaluate(() => openT2Round('NOPE11')); ok(/Round not found/.test((await said(k)).join()), 'a code nobody has still says Round not found'); }
  { // 6. only people in the event can start it
    const E = await mk(t, 'Outsider'), x = await ph(U.X); const r = await x.evaluate(async E => { const a = await supa.rpc('bg_t2_start_group', { p_group: E.g, p_code: 'HACK11', p_data: { t2: { groupId: E.g } } }); return { d: a.data, e: a.error && a.error.code }; }, E); ok(!code(E) && !has('HACK11') && !(r.d && r.d.ok), 'somebody outside the event cannot start it', r); }
  ok(!phones.some(p => p.__errs.length), 'no page errors', phones.map(p => p.__errs));
  await b.close(); N.srv.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + '/' + n + '  qa_v2486_real_rules_start_round'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
