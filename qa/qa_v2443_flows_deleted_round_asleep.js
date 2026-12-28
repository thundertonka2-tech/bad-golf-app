// qa_v2443_flows_deleted_round_asleep.js -- the host deletes a live round for everyone while another player's phone has no signal.
// The fake cloud answers a save for a deleted round the way the LIVE server does (trigger bg_trg_block_deleted_round: nothing stored,
// the save still says { ok:true, inserted:true, data:null }). v2442: the sleeping phone kept the round and every score "saved" into nothing.
//   1. Hoon wakes up, scores a hole -> the round closes on his phone ("This round was deleted by the host"), nothing comes back to the cloud.
//   2. the server cannot be asked whether the row exists -> nothing happens (never guess); once it can, the next score closes the round.
//   3. the same empty answer while the row DOES exist -> the round stays open.   4. a brand-new round's first save is untouched.
//   node qa/qa_v2443_flows_deleted_round_asleep.js golf-app.html [-v]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*', 'content-type': 'application/json' };
function likeLive(cloud) { const gone = {}, orig = cloud.handle; cloud.refused = []; cloud.forceEmpty = false;
  cloud.handle = async (route, phone) => { const req = route.request(), url = new URL(req.url()), m = req.method();
    if (m === 'DELETE' && /\/rest\/v1\/games$/.test(url.pathname) && phone.net.writes === 'ok') { const c = (url.searchParams.get('code') || '').replace(/^eq\./, ''); if (c && c.indexOf(':') < 0 && cloud.row(c)) gone[c] = Date.now(); }
    if (m === 'POST' && /\/rpc\/bg_save_game$/.test(url.pathname) && phone.net.writes === 'ok') { let body = null; try { body = req.postDataJSON(); } catch (e) {} const c = body && body.p_code;
      if (c && ((gone[c] && !cloud.row(c) && body.p_data && Number(body.p_data.createdAt) < gone[c]) || (cloud.forceEmpty && cloud.row(c)))) { cloud.refused.push(c); return route.fulfill({ status: 200, headers: CORS, body: JSON.stringify({ ok: true, inserted: true, updated_at: null, data: null }) }); } }
    return orig(route, phone); };
  return cloud; }
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'), V = process.argv.includes('-v'); const s = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA';
  const ok = (c, nm, d) => { n++; if (V) console.log((c ? '  ok ' : '  XX ') + nm, d === undefined ? '' : JSON.stringify(d).slice(0, 300)); if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 300) : '')); };
  const yes = async (P, times) => { let hit = 0; for (let i = 0; i < 30 && hit < times; i++) { await L.sleep(400); if (await P.ev(() => { const m = document.getElementById('ui-confirm-modal'); if (m && m.classList.contains('show')) { document.getElementById('ui-confirm-ok').click(); return true; } return false; })) hit++; } return hit; };
  const view = P => P.ev(() => ({ game: state.game ? state.game.code : null, panel: (document.querySelector('.panel.active') || {}).id, toast: [...document.querySelectorAll('.toast,#toast')].map(t => t.innerText).join('|').slice(0, 120) }));
  const tap = (P, id, hole, v) => P.ev(async ([id, hole, v]) => { if (!state.game) return; state.currentHole = hole; await handleScoreChange(id, 'set:' + v); }, [id, hole, v]);
  const mk = () => { const cloud = likeLive(L.makeCloud()); for (const u of [L.UH]) { cloud.DB.games.push({ code: 'recent:' + u, data: L.clone(cloud.row('recent:' + L.U1).data), updated_at: new Date().toISOString() }); cloud.DB.games.push({ code: 'roster:' + u, data: L.clone(cloud.row('roster:' + L.U1).data), updated_at: new Date().toISOString() }); } return cloud; };
  for (const probeDown of [false, true]) { const cloud = mk(), ids = cloud.game(C).players.map(p => p.id), w = probeDown ? 'server cannot say if the row exists: ' : 'asleep during the delete: '; let A = null, H = null;
    try { A = await L.newPhone(b, s.base, cloud, 0, 'A'); H = await L.newPhone(b, s.base, cloud, 2, 'Hoon'); await A.openRound(C); await H.openRound(C);
      await A.score([[ids[0], 0, 4, 2]]); await L.sleep(800); await H.poll(C);
      H.net.reads = H.net.writes = 'abort';
      await A.ev(() => { document.getElementById('btn-delete-round').click(); }); await yes(A, 2); await L.sleep(6000);
      const va = await view(A); ok(!cloud.game(C) && va.panel === 'panel-rounds' && !/by the host/.test(va.toast), w + 'the host deletes it for everyone and is not told "deleted by the host" himself', va);
      H.net.reads = H.net.writes = 'ok'; if (probeDown) cloud.rpcFail.bg_row_exists = true;
      await L.sleep(1000); await tap(H, ids[2], 2, 6); await L.sleep(9000); let v = await view(H);
      ok((cloud.refused.length > 0 || v.game !== C) && !cloud.game(C), w + 'the server stores nothing for the deleted round (v2446: or the 12 second check has already closed it before he could score)', [cloud.refused, v.game]);   // v2446 (Tyler 12/28): the check now gets there first when the server can be asked
      if (probeDown) { ok(v.game === C, w + 'the round is left alone', v); cloud.rpcFail.bg_row_exists = false; await tap(H, ids[2], 3, 5); await L.sleep(9000); v = await view(H); }
      ok(v.game !== C && v.panel === 'panel-home', w + 'his next score closes the round on his phone and sends him Home', v);
      ok(/deleted by the host/i.test(v.toast), w + 'and he is told the round was deleted', v.toast);
      ok(await H.ev(() => !localStorage.getItem('game:NG1QA')) && !cloud.game(C), w + 'no copy is left to bring it back');
      await H.page.reload({ waitUntil: 'domcontentloaded' }); await L.sleep(7000); ok((await view(H)).game !== C && !cloud.game(C), w + 'after a restart he is not back in it', await view(H));
      ok(!A.pageerrors.length && !H.pageerrors.length, w + 'no page errors', A.pageerrors.concat(H.pageerrors).slice(0, 3));
    } catch (e) { ok(false, w + 'crashed', String(e && e.stack || e).slice(0, 300)); }
    if (A) await A.close(); if (H) await H.close(); }
  { const cloud = mk(), ids = cloud.game(C).players.map(p => p.id); let A = null;
    try { A = await L.newPhone(b, s.base, cloud, 0, 'A'); await A.openRound(C);
      cloud.forceEmpty = true; await tap(A, ids[0], 1, 4); await L.sleep(8000); cloud.forceEmpty = false; let v = await view(A);
      ok(cloud.refused.length > 0 && v.game === C && v.panel === 'panel-score', 'an empty answer while the round still exists: the round stays open', [cloud.refused.length, v]);
      await tap(A, ids[0], 2, 5); await L.sleep(4000); ok(cloud.game(C).scores[ids[0]][1] === 5, 'and the next score saves as usual', cloud.game(C).scores[ids[0]].slice(0, 3));
      // a brand-new round: its first save inserts the row and must not be mistaken for a deleted one
      const code = await A.ev(async () => { const g = JSON.parse(JSON.stringify(state.game)); g.code = 'NEW1QA'; g.createdAt = Date.now(); g.updatedAt = Date.now(); Object.keys(g.scores).forEach(k => { g.scores[k] = g.scores[k].map(() => null); }); delete g.cellAt; state.game = g; await saveGame(g); return g.code; });
      await L.sleep(4000); v = await view(A); ok(!!cloud.game(code) && v.game === code, 'a brand-new round: first save creates it and it stays open', v);
      ok(!A.pageerrors.length, 'no page errors (2)', A.pageerrors.slice(0, 3));
    } catch (e) { ok(false, 'part 2 crashed', String(e && e.stack || e).slice(0, 300)); }
    if (A) await A.close(); }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  deleted round on a phone that was asleep  (' + path.basename(FILE) + ')'); process.exit(fails.length ? 1 : 0); })();
