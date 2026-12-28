// qa_v2443_flows_reopen_clocks.js -- Reopen / Finish between two phones whose clocks do not agree, and a round reopened by somebody else.
//   1. B (clock 7 minutes fast) finishes. A taps Reopen: the round must really be open in the cloud (v2442: it stayed finished, A was told "reactivated").
//   2. B, the phone that finished it, opens the round again: it is live and editable there too (v2442: "Viewing finished round (read-only)").
//   3. B reopens a later finish, A finishes again: that finish must read as finished everywhere (v2442: older than B's reopen stamp -> "not over").
// Two phones on one fake cloud (qa_v2263_netguard_lib.js), the app's own Finish / Reopen flows.   node qa/qa_v2443_flows_reopen_clocks.js golf-app.html [-v]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
const clock = skew => '(() => { const RD = Date, skew = ' + skew + '; function D(...a) { if (!(this instanceof D)) return new RD(RD.now() + skew).toString(); return a.length ? new RD(...a) : new RD(RD.now() + skew); } D.prototype = RD.prototype; D.now = () => RD.now() + skew; D.parse = RD.parse; D.UTC = RD.UTC; window.Date = D; })();';
const phone = (b, base, cloud, who, label, skew) => L.newPhone({ newContext: async o => { const c = await b.newContext(o); if (skew) await c.addInitScript(clock(skew)); return c; } }, base, cloud, who, label);
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'), V = process.argv.includes('-v'); const s = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0;
  const ok = (c, nm, d) => { n++; if (V) console.log((c ? '  ok ' : '  XX ') + nm, d === undefined ? '' : JSON.stringify(d).slice(0, 300)); if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 300) : '')); };
  const C = 'NG1QA';
  const closeAll = P => P.ev(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); });
  const yes = async (P, until) => { for (let i = 0; i < 24; i++) { await L.sleep(400); await P.ev(() => { const m = document.getElementById('ui-confirm-modal'); if (m && m.classList.contains('show')) document.getElementById('ui-confirm-ok').click(); }); if (await P.ev(until)) return true; } return false; };
  const finish = async P => { P.ev(() => { bgFinishRoundFlow(); }).catch(() => {}); await yes(P, () => !!(state.game && state.game.finishedAt)); await L.sleep(3000); };
  const reopen = async P => { P.ev(() => { bgReopenRoundFlow(); }).catch(() => {}); await yes(P, () => !!(state.game && !state.game.finishedAt && state.game.reopenedAt)); await L.sleep(3000); };
  const st = P => P.ev(() => state.game ? { fin: state.game.finishedAt || null, reo: state.game.reopenedAt || null, readOnly: !!state.viewOnlyMode } : null);
  for (const [nm, skB] of [['same clocks', 0], ['finisher 7 min fast', 7 * 60e3]]) {
    const cloud = L.makeCloud(), g0 = cloud.game(C);
    g0.players.forEach(p => { g0.scores[p.id] = g0.pars.slice(); g0.puttsData[p.id] = g0.pars.map(() => 2); });
    g0.ctpData = { '4': { pid: g0.players[0].id, ft: 5, in: 0, at: Date.now() - 5000 }, '17': { pid: g0.players[1].id, ft: 5, in: 0, at: Date.now() - 5000 } }; cloud.row(C).updated_at = new Date().toISOString();
    let A = null, B = null;
    try {
      A = await phone(b, s.base, cloud, 0, 'A', 0); B = await phone(b, s.base, cloud, 1, 'B', skB); await A.openRound(C); await B.openRound(C);
      await finish(B); const F1 = cloud.game(C).finishedAt; ok(!!F1, nm + ': B finishes the round');
      await A.poll(C); await L.sleep(1500); ok(((await st(A)) || {}).fin === F1, nm + ': A sees it finished', await st(A));
      await closeAll(A); await reopen(A);
      let c = cloud.game(C); ok(!c.finishedAt && c.reopenedAt > F1, nm + ': A taps Reopen -> the round is open in the cloud, reopen stamp after the finish', { fin: c.finishedAt || null, reoMinusFin: c.reopenedAt - F1 });
      await A.ev(async id => { state.currentHole = 3; await handleScoreChange(id, 'set:9'); }, g0.players[0].id); await L.sleep(3500);
      c = cloud.game(C); ok(!c.finishedAt && c.scores[c.players[0].id][2] === 9, nm + ': A\'s fix is saved and the round stays open', { fin: c.finishedAt || null, v: c.scores[c.players[0].id][2] });
      await closeAll(B); await B.openRound(C); const sb = await st(B);
      ok(sb && !sb.fin && !sb.readOnly, nm + ': the phone that finished it opens the reopened round live, not read-only', sb);
      ok(await B.ev(id => state.game && state.game.scores[id][2], g0.players[0].id) === 9, nm + ': and shows A\'s fix');
      await B.ev(() => { try { markGameDirty('NG1QA'); } catch (e) {} }); await B.flush(); await L.sleep(2000); ok(!cloud.game(C).finishedAt, nm + ': B\'s next save does not close it again');
      await finish(A); c = cloud.game(C); const F2 = c.finishedAt; ok(!!F2 && F2 > c.reopenedAt, nm + ': A finishes again -> finish stamp after the reopen', { finMinusReo: F2 - c.reopenedAt });
      await B.poll(C); await L.sleep(2000); ok(((await st(B)) || {}).fin === F2, nm + ': B gets the second finish', await st(B));
      await closeAll(B); await B.ev(() => { state.viewOnlyMode = true; }); await reopen(B); c = cloud.game(C); ok(!c.finishedAt && c.reopenedAt > F2, nm + ': B reopens it', { fin: c.finishedAt || null, reoMinusFin: c.reopenedAt - F2 });
      await closeAll(A); await A.openRound(C); const sa = await st(A); ok(sa && !sa.fin && !sa.readOnly, nm + ': A opens it live', sa);
      await finish(A); c = cloud.game(C); ok(!!c.finishedAt && c.finishedAt > c.reopenedAt, nm + ': A\'s finish after B\'s reopen reads as finished', { fin: c.finishedAt || null, finMinusReo: (c.finishedAt || 0) - c.reopenedAt });
      await B.poll(C); await L.sleep(2000); const sb2 = await st(B); ok(sb2 && sb2.fin === c.finishedAt && !(sb2.reo > sb2.fin), nm + ': and B sees the round over', sb2);
      ok(!A.pageerrors.length && !B.pageerrors.length, nm + ': no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
    } catch (e) { ok(false, nm + ': crashed', String(e && e.stack || e).slice(0, 300)); }
    if (A) await A.close(); if (B) await B.close();
  }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  reopen / finish with different clocks  (' + path.basename(FILE) + ')'); process.exit(fails.length ? 1 : 0); })();
