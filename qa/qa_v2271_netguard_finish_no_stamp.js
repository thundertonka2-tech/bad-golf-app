// qa_v2271_netguard_finish_no_stamp.js -- a Finish is never sent as a blind overwrite (patch 08).
// A and B score one round. B has only OPENED it this session (no row stamp yet). B's READS fail while WRITES get through.
// A saves holes 1-3 (scores, putts, fairways, CTP, long putt); B scores hole 4 and taps Finish.
//   - the cloud row keeps A's holes, fairways, putts, CTP and long putt (v2270: all replaced by B's copy)   <- red before
//   - B's finish is kept on the phone and marked unsynced ("Not sent yet")
//   - signal back: the retry sends it merged, as a checked save -> finished AND complete, on the cloud and both phones
//   - unchanged: with a row stamp B's Finish still goes out at once even with reads down
//   node qa_v2271_netguard_finish_no_stamp.js golf-app.html
const path = require('path');
const L = require('./qa_v2263_netguard_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const { srv, base } = await L.startServer(FILE); const b = await L.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 420) : '')); };
  const row = (g, ids, f) => ids.map(id => ((g && g[f] || {})[id] || []).slice(0, 5).map(v => v == null ? '-' : (v === true ? 'Y' : (v === false ? 'N' : v))).join('')).join(' ');
  const readsDown = (P) => { P.net.reads = 'abort'; P.net.writes = 'ok'; };   // the phone's reads fail, its writes still get through
  const lineUp = (P) => { P.net.reads = 'ok'; P.net.writes = 'ok'; };
  try {
    const cloud = L.makeCloud(); const A = await L.newPhone(b, base, cloud, 0, 'A'); const B = await L.newPhone(b, base, cloud, 1, 'B'); const ids = cloud.game('NG1QA').players.map(p => p.id);

    const S = '444-- ---3- 555-- ---4-', P = '222-- ---1- 222-- ---2-', F = 'YYY-- ----- NNN-- -----';
    await A.openRound('NG1QA'); await B.openRound('NG1QA');
    ok(await B.ev(() => !_bgGameRowAt['NG1QA']), 'B has opened the round but holds no row stamp yet');
    readsDown(B);
    for (let h = 0; h < 3; h++) await A.score([[ids[0], h, 4, 2, true], [ids[2], h, 5, 2, false]], h === 2 ? { longPutt: { pid: ids[0], ft: 31 }, ctp: { hole: 4, pid: ids[2], ft: 9 } } : null);
    const before = cloud.saves.length;
    const bs = await B.score([[ids[1], 3, 3, 1, null], [ids[3], 3, 4, 2, null]], { finish: true });
    let g = cloud.game('NG1QA'); const sent = cloud.saves.slice(before).filter(s => s.code === 'NG1QA' && s.by === 'B');
    ok(row(g, ids, 'scores').indexOf('444') === 0 && row(g, ids, 'fairwaysData').indexOf('YYY') === 0 && row(g, ids, 'puttsData').indexOf('222') === 0, 'reads down, B taps Finish: the cloud row still has A\'s holes 1-3, putts and fairways', { s: row(g, ids, 'scores'), f: row(g, ids, 'fairwaysData') });
    ok(g.longPuttData && g.longPuttData.ft === 31 && g.ctpData && g.ctpData['4'] && g.ctpData['4'].ft === 9, 'and A\'s long putt and CTP', { lp: g.longPuttData, ctp: g.ctpData });
    ok(sent.every(s => !!s.expected), 'no blind overwrite was sent', sent.map(s => s.expected));
    let lb = await B.local('NG1QA');
    ok(bs.ok && lb.dirty === true && lb.ls && !!lb.ls.finishedAt && lb.ls.scores[ids[1]][3] === 3, 'B\'s finish is kept on the phone and marked unsynced', { bs, dirty: lb.dirty });
    lineUp(B);
    await B.ev(() => { if (window._bgNetGuard) { _bgNetGuard.until = 0; _bgNetGuard.wasDown = false; _bgNetGuard.fails = 0; _bgNetGuard.probing = false; } });
    for (let i = 0; i < 6 && (await B.local('NG1QA')).dirty; i++) { await B.flush(); await L.sleep(1000); }
    await A.poll('NG1QA'); await L.sleep(800); g = cloud.game('NG1QA'); lb = await B.local('NG1QA'); const la = await A.local('NG1QA'); const ga = la.state || la.ls;
    ok(!!g.finishedAt && row(g, ids, 'scores') === S && row(g, ids, 'puttsData') === P && row(g, ids, 'fairwaysData') === F && g.longPuttData.ft === 31 && g.ctpData['4'].ft === 9, 'signal back: the cloud row is finished AND complete', { fin: !!g.finishedAt, s: row(g, ids, 'scores') });
    ok(lb.dirty === false && row(lb.ls, ids, 'scores') === S && !!lb.ls.finishedAt, 'B has nothing left unsynced and his saved round has A\'s holes', { dirty: lb.dirty, s: row(lb.ls, ids, 'scores') });
    ok(ga && !!ga.finishedAt && row(ga, ids, 'scores') === S, 'A learns the round is finished and has B\'s hole 4', ga && row(ga, ids, 'scores'));
    // unchanged: a Finish from a phone that holds the stamp goes out at once, reads down or not
    await A.openRound('NG2QA'); await B.openRound('NG2QA'); const i2 = cloud.game('NG2QA').players.map(p => p.id);
    await B.score([[i2[1], 0, 4, 2, null]]); ok(await B.ev(() => !!_bgGameRowAt['NG2QA']), 'second round: B has saved once, so he holds the stamp');
    readsDown(B); await A.score([[i2[0], 0, 5, 2, true]]);
    const b2 = await B.score([[i2[1], 1, 4, 2, null]], { finish: true }); const g2 = cloud.game('NG2QA');
    ok(b2.ok && !b2.dirty && !!g2.finishedAt && g2.scores[i2[0]][0] === 5 && g2.fairwaysData[i2[0]][0] === true && g2.scores[i2[1]][1] === 4, 'with a stamp the Finish still lands at once and keeps A\'s hole (as on v2270)', { b2, a: g2.scores[i2[0]][0], fin: !!g2.finishedAt });
    lineUp(B);

    ok(!A.pageerrors.length && !B.pageerrors.length, 'no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
    await A.close(); await B.close();
  } catch (e) { fails.push('test crashed: ' + String(e && e.stack || e).slice(0, 500)); }
  await b.close(); srv.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2271_netguard_finish_no_stamp  (' + path.basename(path.dirname(FILE)) + '/' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('TEST ERROR', e); process.exit(2); });
