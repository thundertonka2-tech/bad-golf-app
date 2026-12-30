'use strict';
// qa_v2477_flows_finish_keeps_other_holes.js -- Finish and the save right after it, on a signal that lets saves out but no reads in, while the other phone has just entered a hole: that hole must stay, in the cloud and on this phone.
//   node qa/qa_v2477_flows_finish_keeps_other_holes.js golf-app.html
const L = require('./qa_v2263_netguard_lib.js'), path = require('path'); let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + '  ' + JSON.stringify(d === undefined ? '' : d).slice(0, 300)); };
(async () => { const s = await L.startServer(path.resolve(process.argv[2] || 'golf-app.html')), b = await L.launch(); try {
  for (const finish of [true, false]) { const cloud = L.makeCloud(), C = 'NG1QA', g = () => cloud.game(C), ids = g().players.map(p => p.id), A = await L.newPhone(b, s.base, cloud, 0, 'A'), say = finish ? 'Finish' : 'a score';
    await A.openRound(C); await A.score([[ids[0], 0, 4, 2]]); const w = cloud.row(C), t = Date.now(); w.data.scores[ids[1]][1] = 6; w.data.cellAt.scores[ids[1]] = [null, t]; w.updated_at = new Date(t + 50).toISOString();
    A.net = { reads: 'abort', writes: 'ok' }; const p = A.score([[ids[0], 2, 5, 2]], { finish }); await L.sleep(500); const q = A.ev(() => saveGame(state.game, { maintenance: true, deferRecent: true })); await p; await q; await L.sleep(1500);
    if (!finish) { A.net = { reads: 'ok', writes: 'ok' }; await A.flush(); await L.sleep(2500); }
    ok(g().scores[ids[1]][1] === 6, say + ': the other phone\'s hole stays in the cloud', g().scores[ids[1]].slice(0, 4)); ok(g().scores[ids[0]][2] === 5 && g().scores[ids[0]][0] === 4 && (!finish || !!g().finishedAt), say + ': mine is there too', g().scores[ids[0]].slice(0, 4));
    const seen = await A.ev(([id]) => { let c = null; try { c = JSON.parse(localStorage.getItem('game:NG1QA')); } catch (e) {} return [state.game ? state.game.scores[id][1] : 'closed', c && c.scores[id][1]]; }, [ids[1]]); ok((seen[0] === 6 || seen[0] === 'closed') && seen[1] === 6, say + ': and it is on this phone', seen);
    ok(!A.pageerrors.length, 'no page errors', A.pageerrors.slice(0, 2)); await A.close(); } } catch (e) { ok(false, 'crashed', String(e && e.stack || e)); }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  Finish keeps the other phone\'s hole'); process.exit(fails.length ? 1 : 0); })();
