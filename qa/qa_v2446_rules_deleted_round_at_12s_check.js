// qa/qa_v2446_rules_deleted_round_at_12s_check.js -- v2446 (Tyler 12/28): the host deletes a live round for everyone while another
// player's phone is asleep. v2443 closed the round on that phone at its next SAVE; now the 12 second check does it, before he scores.
//   1. he wakes the phone (the wake event runs the check): the round closes, "This round was deleted by the host", Home, no copy left,
//      nothing comes back to the cloud, and he never entered a score
//   2. no wake event at all: the first ordinary 12 s tick after the sleep reads the row at once (not the slower every-4th-tick read) and closes it;
//      without a sleep gap a tick that is not the 4th one still waits (live messages cover an awake phone) -- the saving on reads is kept
//   3. the server cannot be asked whether the row exists: nothing happens (never guess); once it can, the next check closes the round
//   4. the read comes back empty but the row IS there: the round stays open
//   5. a brand-new round this phone has never seen on the server (first save still waiting): never closed by the check
//   6. a round that still exists: the check changes nothing, and still brings in the other phone's score
//   node qa/qa_v2446_rules_deleted_round_at_12s_check.js golf-app.html [-v]        (two fake phones + fake cloud, nothing live)
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*', 'content-type': 'application/json' };
function likeLive(cloud) { const gone = {}, orig = cloud.handle; cloud.refused = []; cloud.existsAsked = 0; cloud.sayExists = false;
  cloud.handle = async (route, phone) => { const req = route.request(), url = new URL(req.url()), m = req.method();
    if (m === 'DELETE' && /\/rest\/v1\/games$/.test(url.pathname) && phone.net.writes === 'ok') { const c = (url.searchParams.get('code') || '').replace(/^eq\./, ''); if (c && c.indexOf(':') < 0 && cloud.row(c)) gone[c] = Date.now(); }
    if (m === 'POST' && /\/rpc\/bg_row_exists$/.test(url.pathname)) { let bx = null; try { bx = req.postDataJSON(); } catch (e) {} const mine = !!(bx && /^(NG1QA|NEW46QA)$/.test(String(bx.p_code))); if (mine && phone.net.reads === 'ok') cloud.existsAsked++; if (mine && cloud.sayExists && phone.net.reads === 'ok') return route.fulfill({ status: 200, headers: CORS, body: 'true' }); }
    if (m === 'POST' && /\/rpc\/bg_save_game$/.test(url.pathname) && phone.net.writes === 'ok') { let body = null; try { body = req.postDataJSON(); } catch (e) {} const c = body && body.p_code;
      if (c && gone[c] && !cloud.row(c) && body.p_data && Number(body.p_data.createdAt) < gone[c]) { cloud.refused.push(c); return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ ok: true, inserted: true, updated_at: null, data: null }) }); } }
    return orig(route, phone); };
  return cloud; }
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'), V = process.argv.includes('-v'); const s = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA';
  const ok = (c, nm, d) => { n++; if (V) console.log((c ? '  ok ' : '  XX ') + nm, d === undefined ? '' : JSON.stringify(d).slice(0, 300)); if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 300) : '')); };
  const yes = async (P, times) => { let hit = 0; for (let i = 0; i < 30 && hit < times; i++) { await L.sleep(400); if (await P.ev(() => { const m = document.getElementById('ui-confirm-modal'); if (m && m.classList.contains('show')) { document.getElementById('ui-confirm-ok').click(); return true; } return false; })) hit++; } return hit; };
  const view = P => P.ev(() => ({ game: state.game ? state.game.code : null, panel: (document.querySelector('.panel.active') || {}).id, toast: [...document.querySelectorAll('.toast,#toast')].map(t => t.innerText).join('|').slice(0, 120) }));
  const mk = () => { const cloud = likeLive(L.makeCloud()); for (const u of [L.UH]) { cloud.DB.games.push({ code: 'recent:' + u, data: L.clone(cloud.row('recent:' + L.U1).data), updated_at: new Date().toISOString() }); cloud.DB.games.push({ code: 'roster:' + u, data: L.clone(cloud.row('roster:' + L.U1).data), updated_at: new Date().toISOString() }); } return cloud; };
  const tick = (P, how) => P.ev(async ([code, how]) => {   // how: 'wake' = the app's own wake event; 'tick' = one ordinary 12 s tick; 'tickAsleep' = the same, the last check was a minute ago
    if (how === 'wake') { document.dispatchEvent(new Event('visibilitychange')); return; }
    try { if (activeRealtimeSub) Object.defineProperty(activeRealtimeSub, 'state', { get: () => 'joined', configurable: true }); else activeRealtimeSub = { state: 'joined', unsubscribe() {}, send() {}, on() { return this; }, subscribe() { return this; } }; } catch (e) {}   // the socket says it is fine (it reconnected) -- the case the slow 4th-tick read was made for
    try { _bgGamePollTick = 0; } catch (e) {}                       // so this tick is NOT a 4th one
    if (how === 'tickAsleep') { try { _bgGamePollAt = Date.now() - 60000; } catch (e) {} } else { try { _bgGamePollAt = Date.now() - 12000; } catch (e) {} }
    try { await pollGameOnce(code); } catch (e) {} }, [C, how]);
  // the host deletes the round while Hoon's phone is asleep; returns the two phones
  const setup = async (cloud) => { const ids = cloud.game(C).players.map(p => p.id); const A = await L.newPhone(b, s.base, cloud, 0, 'A'), H = await L.newPhone(b, s.base, cloud, 2, 'Hoon'); await A.openRound(C); await H.openRound(C);
    await A.score([[ids[0], 0, 4, 2]]); await L.sleep(800); await H.poll(C); const seen = await H.ev(c => !!_bgGameRowAt[c], C);
    H.net.reads = H.net.writes = 'abort'; await H.ev(() => { try { clearInterval(_gamePollTimer); } catch (e) {} });   // asleep: no signal, and its timers do not tick (each check below is run by hand)
    await A.ev(() => { document.getElementById('btn-delete-round').click(); }); await yes(A, 2); await L.sleep(6000);
    return { A, H, ids, seen }; };
  for (const how of ['wake', 'tickAsleep']) { const cloud = mk(), w = (how === 'wake' ? '1 he wakes the phone: ' : '2 no wake event, first 12 s tick after the sleep: '); let P = null;
    try { P = await setup(cloud); const { A, H } = P; ok(P.seen && !cloud.game(C), w + 'the round was live on his phone and the host deleted it for everyone', [P.seen, !!cloud.game(C)]);
      H.net.reads = H.net.writes = 'ok'; await L.sleep(500); let v = await view(H); ok(v.game === C, w + 'asleep, he still has it on screen', v);
      if (how === 'tickAsleep') { await tick(H, 'tick'); await L.sleep(2500); v = await view(H); ok(v.game === C && cloud.existsAsked === 0, w + 'a tick with no sleep gap that is not the 4th does not read the row (unchanged)', [v, cloud.existsAsked]); }
      await tick(H, how); await L.sleep(how === 'wake' ? 5000 : 4000); v = await view(H);
      ok(v.game !== C && v.panel === 'panel-home', w + 'the check closes the round on his phone and sends him Home -- he never entered a score', v);
      ok(/deleted by the host/i.test(v.toast), w + 'he is told "This round was deleted by the host"', v.toast);
      ok(cloud.existsAsked >= 1 && cloud.refused.length === 0, w + 'the server was asked whether the row exists; no score was ever sent into nothing', [cloud.existsAsked, cloud.refused]);
      ok(await H.ev(() => !localStorage.getItem('game:NG1QA')) && !cloud.game(C), w + 'no copy is left to bring it back');
      await H.page.reload({ waitUntil: 'domcontentloaded' }); await L.sleep(7000); ok((await view(H)).game !== C && !cloud.game(C), w + 'after a restart he is not back in it', await view(H));
      ok(!A.pageerrors.length && !H.pageerrors.length, w + 'no page errors', A.pageerrors.concat(H.pageerrors).slice(0, 3));
    } catch (e) { ok(false, w + 'crashed', String(e && e.stack || e).slice(0, 300)); }
    if (P && P.A) await P.A.close(); if (P && P.H) await P.H.close(); }
  { const cloud = mk(), w = '3 the server cannot say if the row exists: '; let P = null;
    try { P = await setup(cloud); const { H } = P; H.net.reads = H.net.writes = 'ok'; cloud.rpcFail.bg_row_exists = true;
      await H.poll(C); await L.sleep(3500); let v = await view(H); ok(v.game === C && v.panel === 'panel-score' && !/deleted/i.test(v.toast), w + 'the round is left alone', v);
      cloud.rpcFail.bg_row_exists = false; await H.poll(C); await L.sleep(3500); v = await view(H); ok(v.game !== C && /deleted by the host/i.test(v.toast), w + 'once it can, the next check closes the round', v);
      ok(!H.pageerrors.length, w + 'no page errors', H.pageerrors.slice(0, 3));
    } catch (e) { ok(false, w + 'crashed', String(e && e.stack || e).slice(0, 300)); }
    if (P && P.A) await P.A.close(); if (P && P.H) await P.H.close(); }
  { const cloud = mk(), ids = cloud.game(C).players.map(p => p.id); let A = null, H = null;
    try { A = await L.newPhone(b, s.base, cloud, 0, 'A'); H = await L.newPhone(b, s.base, cloud, 2, 'Hoon'); await A.openRound(C); await H.openRound(C); await A.score([[ids[0], 0, 4, 2]]); await L.sleep(800); await H.poll(C);
      // 4. the read answers "no row" while the row exists (it cannot be read by this phone right now)
      const keep = cloud.DB.games.findIndex(r => r.code === C), row = cloud.DB.games.splice(keep, 1)[0]; cloud.sayExists = true;
      await H.poll(C); await L.sleep(3500); let v = await view(H); ok(v.game === C && v.panel === 'panel-score' && cloud.existsAsked >= 1 && !/deleted/i.test(v.toast), '4 an empty read while the row IS there: the server is asked, and the round stays open', [v, cloud.existsAsked]);
      cloud.DB.games.push(row); cloud.sayExists = false;
      // 6. a round that still exists
      const before = await H.ev(() => JSON.stringify(state.game.scores)); const asked = cloud.existsAsked; await H.poll(C); await L.sleep(1500); v = await view(H);
      ok(v.game === C && v.panel === 'panel-score' && cloud.existsAsked === asked && (await H.ev(() => JSON.stringify(state.game.scores))) === before, '6 a round that still exists: the check changes nothing and asks nothing extra', [v, cloud.existsAsked - asked]);
      await A.score([[ids[0], 1, 5, 2]]); await L.sleep(800); await H.poll(C); await L.sleep(800); ok(await H.ev(([id]) => state.game.scores[id][1] === 5, [ids[0]]), '6 and it still brings in the other phone\'s score');
      // 5. a brand-new round the server has never held
      const r5 = await H.ev(async () => { const g = JSON.parse(JSON.stringify(state.game)); g.code = 'NEW46QA'; g.createdAt = Date.now(); g.updatedAt = Date.now(); Object.keys(g.scores).forEach(k => { g.scores[k] = g.scores[k].map(() => null); }); delete g.cellAt; state.game = g; localStorage.setItem('game:NEW46QA', JSON.stringify(g));
        const seen = !!_bgGameRowAt.NEW46QA; await pollGameOnce('NEW46QA', true); await new Promise(z => setTimeout(z, 3000)); return { seen, game: state.game ? state.game.code : null, ls: !!localStorage.getItem('game:NEW46QA'), gone: !!_bgGameRowGoneAt.NEW46QA }; });
      ok(!r5.seen && r5.gone && r5.game === 'NEW46QA' && r5.ls, '5 a brand-new round still waiting for its first save: the check finds no row and leaves the round alone', r5);
      ok(!A.pageerrors.length && !H.pageerrors.length, 'no page errors (4-6)', A.pageerrors.concat(H.pageerrors).slice(0, 3));
    } catch (e) { ok(false, 'part 4-6 crashed', String(e && e.stack || e).slice(0, 300)); }
    if (A) await A.close(); if (H) await H.close(); }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  deleted round learned at the 12 second check  (' + path.basename(FILE) + ')'); process.exit(fails.length ? 1 : 0); })();
