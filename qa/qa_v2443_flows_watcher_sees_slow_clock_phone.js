// qa_v2443_flows_watcher_sees_slow_clock_phone.js -- a phone that only OPENED the round must take in the next update, whatever the phones' clocks say.
//   Kevin's phone runs 7 minutes fast and saved last. Tyler opens the round. Hoon (clock right) then scores a hole and marks a player out.
//   Tyler's next 12-second check must show both (v2442: skipped as "older" until Tyler saved something himself).
//   Also: a check with nothing new changes nothing on screen, an unsent hole on Tyler's phone survives the merge, and it all works the other way round.
//   node qa/qa_v2443_flows_watcher_sees_slow_clock_phone.js golf-app.html [-v]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
const clock = skew => '(() => { const RD = Date, skew = ' + skew + '; function D(...a) { if (!(this instanceof D)) return new RD(RD.now() + skew).toString(); return a.length ? new RD(...a) : new RD(RD.now() + skew); } D.prototype = RD.prototype; D.now = () => RD.now() + skew; D.parse = RD.parse; D.UTC = RD.UTC; window.Date = D; })();';
const phone = (b, base, cloud, who, label, skew) => L.newPhone({ newContext: async o => { const c = await b.newContext(o); if (skew) await c.addInitScript(clock(skew)); return c; } }, base, cloud, who, label);
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'), V = process.argv.includes('-v'); const s = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA';
  const ok = (c, nm, d) => { n++; if (V) console.log((c ? '  ok ' : '  XX ') + nm, d === undefined ? '' : JSON.stringify(d).slice(0, 300)); if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 300) : '')); };
  const tap = (P, id, hole, v) => P.ev(async ([id, hole, v]) => { state.currentHole = hole; await handleScoreChange(id, 'set:' + v); }, [id, hole, v]);
  const yes = async P => { for (let i = 0; i < 20; i++) { await L.sleep(300); if (await P.ev(() => { const m = document.getElementById('ui-confirm-modal'); if (m && m.classList.contains('show')) { document.getElementById('ui-confirm-ok').click(); return true; } return false; })) return true; } return false; };
  const see = (P, id, i) => P.ev(([id, i]) => state.game.scores[id][i], [id, i]);
  for (const [nm, skFirst, skSecond] of [['last saver 7 min fast', 7 * 60e3, 0], ['next saver 7 min slow', 0, -7 * 60e3], ['same clocks', 0, 0]]) {
    const cloud = L.makeCloud(), ids = cloud.game(C).players.map(p => p.id); cloud.game(C).scores[ids[3]][0] = 5; cloud.DB.games.push({ code: 'recent:' + L.UH, data: L.clone(cloud.row('recent:' + L.U1).data), updated_at: new Date().toISOString() }); cloud.DB.games.push({ code: 'roster:' + L.UH, data: L.clone(cloud.row('roster:' + L.U1).data), updated_at: new Date().toISOString() });
    let T = null, K = null, H = null;
    try { K = await phone(b, s.base, cloud, 1, 'Kevin', skFirst); H = await phone(b, s.base, cloud, 2, 'Hoon', skSecond); await K.openRound(C); await H.openRound(C);
      await tap(K, ids[1], 1, 4); await L.sleep(3500); ok(cloud.game(C).scores[ids[1]][0] === 4, nm + ': Kevin saves hole 1');
      T = await phone(b, s.base, cloud, 0, 'Tyler', 0); await T.openRound(C); ok(await see(T, ids[1], 0) === 4, nm + ': Tyler opens the round and has Kevin\'s hole');
      const same = await T.ev(async () => { const g = state.game; await pollGameOnce('NG1QA', true); return state.game === g; }); ok(same, nm + ': a check with nothing new leaves the screen alone');
      await H.poll(C); await L.sleep(800); await tap(H, ids[2], 1, 6); await L.sleep(3500); ok(cloud.game(C).scores[ids[2]][0] === 6, nm + ': Hoon saves his hole 1');
      await T.poll(C); await L.sleep(1500); ok(await see(T, ids[2], 0) === 6, nm + ': Tyler\'s next check shows Hoon\'s hole', await see(T, ids[2], 0));
      H.ev(pid => { state.currentHole = 2; bgMarkPlayerLeft(pid); }, ids[3]).catch(() => {}); await yes(H); await L.sleep(3500); ok(((cloud.game(C).leftRound || {}).byId || {})[ids[3]] === 1, nm + ': Hoon marks Britt out after hole 1', cloud.game(C).leftRound);
      await T.poll(C); await L.sleep(1500); ok(await T.ev(pid => bgLeftAfter(state.game, pid), ids[3]) === 1, nm + ': Tyler\'s next check shows her out');
      ok(await see(T, ids[1], 0) === 4 && await see(T, ids[2], 0) === 6, nm + ': nothing went backwards on Tyler\'s card');
      ok(!T.pageerrors.length && !K.pageerrors.length && !H.pageerrors.length, nm + ': no page errors', T.pageerrors.concat(K.pageerrors, H.pageerrors).slice(0, 3));
    } catch (e) { ok(false, nm + ': crashed', String(e && e.stack || e).slice(0, 300)); }
    for (const P of [T, K, H]) if (P) await P.close(); }
  // an unsent hole on the opener's phone is merged, never replaced, by that first check
  { const cloud = L.makeCloud(), ids = cloud.game(C).players.map(p => p.id); let T = null, K = null;
    try { K = await phone(b, s.base, cloud, 1, 'Kevin', 7 * 60e3); await K.openRound(C); await tap(K, ids[1], 1, 4); await L.sleep(3500);
      T = await phone(b, s.base, cloud, 0, 'Tyler', 0); await T.openRound(C);
      T.net.writes = 'abort'; await tap(T, ids[0], 2, 5); await L.sleep(600);   // Tyler's own hole 2: not sent
      const w = cloud.row(C); w.data.scores[ids[2]][0] = 7; w.data.cellAt = w.data.cellAt || { scores: {} }; w.data.cellAt.scores = w.data.cellAt.scores || {}; w.data.cellAt.scores[ids[2]] = [Date.now() - 1000]; w.data.updatedAt = Date.now() - 1000; w.updated_at = new Date(Date.parse(w.updated_at) + 50).toISOString();   // another phone's save lands
      await T.poll(C); await L.sleep(1500);
      ok(await see(T, ids[0], 1) === 5 && await see(T, ids[2], 0) === 7 && await see(T, ids[1], 0) === 4, 'unsent hole: Tyler keeps his own unsent hole and gets the other phone\'s', [await see(T, ids[0], 1), await see(T, ids[2], 0), await see(T, ids[1], 0)]);
      T.net.writes = 'ok'; await T.flush(); await L.sleep(3000); await T.flush(); await L.sleep(2500); const g = cloud.game(C); ok(g.scores[ids[0]][1] === 5 && g.scores[ids[2]][0] === 7 && g.scores[ids[1]][0] === 4, 'unsent hole: and all three are in the cloud once his signal is back', [g.scores[ids[0]].slice(0, 2), g.scores[ids[1]].slice(0, 2), g.scores[ids[2]].slice(0, 2)]);
      ok(!T.pageerrors.length, 'unsent hole: no page errors', T.pageerrors.slice(0, 3));
    } catch (e) { ok(false, 'unsent hole: crashed', String(e && e.stack || e).slice(0, 300)); }
    for (const P of [T, K]) if (P) await P.close(); }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  a phone that only opened the round takes in the next update  (' + path.basename(FILE) + ')'); process.exit(fails.length ? 1 : 0); })();
