// qa_v2352_play_offline_settings.js -- settings changed with NO signal, signal back 5 minutes later.  node ... golf-app.html [second phone's build]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const s1 = await L.startServer(FILE), s2 = await L.startServer(path.resolve(process.argv[3] || FILE)), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA';
  const ok = (c, nm, d) => { n++; if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 420) : '')); };
  const cloud = L.makeCloud(), row0 = L.clone(cloud.row(C)), g = () => cloud.game(C), ids = row0.data.players.map(p => p.id);
  try { const A = await L.newPhone(b, s1.base, cloud, 0, 'A'), B = await L.newPhone(b, s2.base, cloud, 1, 'B');
    const net = (P, m) => { P.net.reads = m; P.net.writes = m; };
    const skew = (P, ms) => P.ev(ms => { const r = window.__rn || (window.__rn = Date.now.bind(Date)); Date.now = () => r() + ms; }, ms);
    const cfg = x => x && ({ h: x.players.map(p => p.hcp).join(), skins: x.games.skins && x.games.skins.value, ctp: !!x.games.ctp, low: x.games.lowNet && x.games.lowNet.value });
    const reset = async () => { for (const P of [A, B]) { net(P, 'ok'); await P.ev(() => { state.game = null; }); } await L.sleep(1500); const x = cloud.row(C); x.data = L.clone(row0.data); x.data.createdAt = Date.now(); x.data.updatedAt = Date.now(); x.updated_at = new Date().toISOString();
      for (const P of [A, B]) { net(P, 'ok'); await skew(P, 0); await P.ev(() => { state.game = null; state._configEditedAt = 0; Object.keys(localStorage).filter(k => /^game:|score-touch|golf:dirty|cfg-pend/i.test(k)).forEach(k => localStorage.removeItem(k)); }); await P.openRound(C); } };
    // the app's own Edit-settings merge + save (f changes the settings form's values)
    const edit = (P, f) => P.ev(async f => { const g = state.game, s = JSON.parse(JSON.stringify({ players: g.players, games: g.games, pars: g.pars, sis: g.sis, tees: g.tees, holes: 18, hcpRules: g.hcpRules, course: g.course, courseId: g.courseId, trackPutts: true })); (0, eval)('(' + f + ')')(s); $('course-name').dataset.courseId = g.courseId; applyLiveEditMerge(g, s); await saveGame(g); }, f.toString());
    const later = async P => { await skew(P, 300000); net(P, 'ok'); for (let i = 0; i < 10; i++) { await P.flush(); await L.sleep(400); if (!(await P.local(C)).dirty) break; } };
    const allSame = async (what) => { await B.poll(C); await A.poll(C); await L.sleep(300); const c = JSON.stringify(cfg(g())), a = JSON.stringify(cfg((await A.local(C)).state)), d = JSON.stringify(cfg((await B.local(C)).state)); ok(a === c && d === c, what + ': both phones and the cloud agree', [c, a, d]); };
    const mine = s => { const p = s.players[0]; p.hcp = p.rawHcp = p.baseHcp = 2; s.games.lowNet = { value: 10, participants: s.players.map(p => p.id) }; delete s.games.ctp; s.games.skins.value = 7; };

    await reset(); net(A, 'abort'); await edit(A, mine); await A.score([[ids[0], 0, 5, 2]]); await B.score([[ids[1], 0, 4, 2], [ids[2], 0, 6, 2]]);
    await later(A); let c = cfg(g()); ok(c.h === '2,10,14,18', 'handicap changed offline sticks', c); ok(c.low === 10, 'game added offline sticks', c); ok(!c.ctp, 'game removed offline stays off', c); ok(c.skins === 7, 'value changed offline sticks', c);
    ok(g().scores[ids[0]][0] === 5 && g().scores[ids[1]][0] === 4 && g().scores[ids[2]][0] === 6, 'every score kept', g().scores); await allSame('after');
    await B.score([[ids[1], 1, 4, 2]]); c = cfg(g()); ok(c.h === '2,10,14,18' && c.skins === 7 && c.low === 10 && !c.ctp, 'and after the other phone saves', c);
    ok(await A.ev(() => !Object.keys(localStorage).some(k => /cfg-pend/.test(k))), 'nothing left waiting on the phone');
    // later the other phone changes one of the same things: it stands
    await edit(B, s => { s.games.skins.value = 9; }); await A.poll(C); await A.score([[ids[0], 1, 4, 2]]); ok(cfg(g()).skins === 9, 'a later change on the other phone is not undone', cfg(g()));

    // someone else changed settings while I was offline
    await reset(); net(A, 'abort'); await edit(A, s => { s.games.skins.value = 7; s.players[0].hcp = s.players[0].rawHcp = s.players[0].baseHcp = 2; }); await L.sleep(30);
    await edit(B, s => { s.games.skins.value = 9; s.games.ctp.value = 3; s.players[1].hcp = s.players[1].rawHcp = s.players[1].baseHcp = 12; }); await later(A); c = cfg(g());
    ok(c.skins === 9, 'both changed the same bet, theirs later: theirs stands', c); ok(g().games.ctp.value === 3, 'their other change stands', g().games.ctp); ok(c.h === '2,12,14,18', 'both handicap changes are kept', c); await allSame('both changed');
    // theirs was first, mine later and offline (my phone had not seen theirs)
    await reset(); net(A, 'abort'); await edit(B, s => { s.games.skins.value = 9; }); await L.sleep(50); await edit(A, s => { s.games.skins.value = 7; }); await later(A); ok(cfg(g()).skins === 7, 'same bet, mine later: mine stands', cfg(g()));
    // finished without me
    await reset(); net(A, 'abort'); await edit(A, s => { s.games.skins.value = 7; }); await B.score([[ids[1], 0, 4, 2]], { finish: true }); await later(A); ok(!!g().finishedAt && cfg(g()).skins === 5, 'a round finished meanwhile keeps the bets it was settled on', cfg(g()));
    // app closed right after the change, before the save had failed
    await reset(); net(A, 'hang'); A.ev(() => { state.game.games.skins.value = 7; state._configEditedAt = Date.now(); saveGame(state.game); }).catch(() => {}); await L.sleep(500); await A.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); net(A, 'ok'); await L.sleep(4500);
    await A.ev(() => safeGet('game:NG1QA', true).then(() => 1)); await later(A); ok(cfg(g()).skins === 7, 'app closed right after the change: it is sent on the next start', cfg(g()));
    // a plain edit with signal, and a scoring save long after: the other phone's settings win as before
    await reset(); await edit(A, s => { s.games.skins.value = 7; }); ok(cfg(g()).skins === 7 && await A.ev(() => !Object.keys(localStorage).some(k => /cfg-pend/.test(k))), 'with signal: saved at once, nothing waiting', cfg(g()));
    await edit(B, s => { s.games.skins.value = 9; }); await skew(A, 300000); await A.score([[ids[0], 0, 4, 2]]); ok(cfg(g()).skins === 9, 'with signal: a scoring save does not undo a later change', cfg(g()));
    ok(!A.pageerrors.length && !B.pageerrors.length, 'no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
  } catch (e) { fails.push('crashed: ' + String(e && e.stack || e).slice(0, 500)); }
  await b.close(); s1.srv.close(); s2.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0); })();
