// qa_v2443_flows_left_round_clocks.js -- "left the round" and "Bring back" on two phones whose clocks differ by 7 minutes.
//   B (clock fast) marks Britt out after hole 2; A (clock right) brings her back a moment later -> she must stay back (v2442: out again);
//   then A marks her out, B brings her back, A marks her out again -> each later tap wins, on both phones.
//   node qa/qa_v2443_flows_left_round_clocks.js golf-app.html [-v]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
const clock = skew => '(() => { const RD = Date, skew = ' + skew + '; function D(...a) { if (!(this instanceof D)) return new RD(RD.now() + skew).toString(); return a.length ? new RD(...a) : new RD(RD.now() + skew); } D.prototype = RD.prototype; D.now = () => RD.now() + skew; D.parse = RD.parse; D.UTC = RD.UTC; window.Date = D; })();';
const phone = (b, base, cloud, who, label, skew) => L.newPhone({ newContext: async o => { const c = await b.newContext(o); if (skew) await c.addInitScript(clock(skew)); return c; } }, base, cloud, who, label);
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'), V = process.argv.includes('-v'); const s = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA';
  const ok = (c, nm, d) => { n++; if (V) console.log((c ? '  ok ' : '  XX ') + nm, d === undefined ? '' : JSON.stringify(d).slice(0, 300)); if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 300) : '')); };
  const yes = async P => { for (let i = 0; i < 20; i++) { await L.sleep(300); if (await P.ev(() => { const m = document.getElementById('ui-confirm-modal'); if (m && m.classList.contains('show')) { document.getElementById('ui-confirm-ok').click(); return true; } return false; })) return true; } return false; };
  const out = async (P, pid) => { P.ev(pid => { state.currentHole = 3; bgMarkPlayerLeft(pid); }, pid).catch(() => {}); await yes(P); await L.sleep(3500); };
  const back = async (P, pid) => { P.ev(pid => { bgBringPlayerBack(pid); }, pid).catch(() => {}); await yes(P); await L.sleep(3500); };
  const left = (P, pid) => P.ev(pid => bgLeftAfter(state.game, pid), pid);
  for (const [nm, skB] of [['same clocks', 0], ['B 7 min fast', 7 * 60e3], ['B 7 min slow', -7 * 60e3]]) {
    const cloud = L.makeCloud(), g0 = cloud.game(C), ids = g0.players.map(p => p.id), w = ids[3]; ids.forEach(id => { g0.scores[id][0] = 4; g0.scores[id][1] = 5; }); cloud.row(C).updated_at = new Date().toISOString();
    const cl = () => { const lr = cloud.game(C).leftRound; return lr && lr.byId ? (lr.byId[w] == null ? null : lr.byId[w]) : null; };
    let A = null, B = null;
    try { A = await phone(b, s.base, cloud, 0, 'A', 0); B = await phone(b, s.base, cloud, 1, 'B', skB); await A.openRound(C); await B.openRound(C);
      await out(B, w); ok(cl() === 2, nm + ': B marks Britt out after hole 2', cloud.game(C).leftRound);
      await A.poll(C); await L.sleep(1200); ok(await left(A, w) === 2, nm + ': A sees her out', await left(A, w));
      await back(A, w); ok(cl() == null, nm + ': A brings her back -> she is back in the cloud', cloud.game(C).leftRound);
      await B.poll(C); await L.sleep(1200); ok(await left(B, w) == null, nm + ': B sees her back', await left(B, w));
      await B.ev(() => { try { markGameDirty('NG1QA'); } catch (e) {} }); await B.flush(); await L.sleep(2000); ok(cl() == null, nm + ': B\'s next save does not put her out again', cloud.game(C).leftRound);
      await out(A, w); ok(cl() === 2, nm + ': A marks her out', cloud.game(C).leftRound); await B.poll(C); await L.sleep(1200);
      await back(B, w); ok(cl() == null, nm + ': B brings her back', cloud.game(C).leftRound); await A.poll(C); await L.sleep(1200); ok(await left(A, w) == null, nm + ': A sees her back', await left(A, w));
      await out(A, w); ok(cl() === 2, nm + ': A marks her out once more -> out', cloud.game(C).leftRound); await B.poll(C); await L.sleep(1200); ok(await left(B, w) === 2, nm + ': B sees her out', await left(B, w));
      ok(!A.pageerrors.length && !B.pageerrors.length, nm + ': no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
    } catch (e) { ok(false, nm + ': crashed', String(e && e.stack || e).slice(0, 300)); }
    if (A) await A.close(); if (B) await B.close(); }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  left the round / bring back with different clocks  (' + path.basename(FILE) + ')'); process.exit(fails.length ? 1 : 0); })();
