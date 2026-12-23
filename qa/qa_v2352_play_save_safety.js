// qa_v2352_play_save_safety.js -- two phones, one fake cloud (qa_v2263_netguard_lib).  node qa/qa_v2352_play_save_safety.js golf-app.html [second phone's build]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'), F2 = path.resolve(process.argv[3] || FILE); const s1 = await L.startServer(FILE), s2 = await L.startServer(F2), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA', same = F2 === FILE;
  const ok = (c, nm, d) => { n++; if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 420) : '')); };
  const h = (g, id) => ((g && g.scores && g.scores[id]) || []).slice(0, 6).map(v => v == null ? '-' : v).join('');
  const skew = (P, ms) => P.ev(ms => { const r = window.__rn || (window.__rn = Date.now.bind(Date)); Date.now = () => r() + ms; }, ms);
  const down = P => { P.net.reads = 'abort'; P.net.writes = 'abort'; }, up = P => { P.net.reads = 'ok'; P.net.writes = 'ok'; };
  try { const cloud = L.makeCloud(), h0 = cloud.handle; const g = () => cloud.game(C);
    cloud.handle = (r, P) => (P.deny && /rpc\/bg_save_game/.test(r.request().url()) && r.request().method() === 'POST') ? r.fulfill({ status: 403, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify({ code: '42501', message: 'permission denied for function bg_save_game' }) }) : h0(r, P);
    const A = await L.newPhone(b, s1.base, cloud, 0, 'A'), B = await L.newPhone(b, s2.base, cloud, 1, 'B'), ids = g().players.map(p => p.id);
    // another phone's hole lands in the row while my save is on the wire: it must reach this screen
    { let arm = true; const h1 = cloud.handle; cloud.handle = (r, P) => { if (arm && /rpc\/bg_save_game/.test(r.request().url()) && r.request().method() === 'POST') { arm = false; const w = cloud.row(C), t = Date.now(); w.data.scores[ids[3]][5] = 6; w.data.cellAt = w.data.cellAt || {}; w.data.cellAt.scores = w.data.cellAt.scores || {}; const a = []; a[5] = t; w.data.cellAt.scores[ids[3]] = a; w.data.updatedAt = t; w.updated_at = new Date(t + 5).toISOString(); } return h1(r, P); };
      await A.openRound(C); await A.score([[ids[2], 5, 4, 2]]); await A.poll(C); await L.sleep(400); ok((await A.local(C)).state.scores[ids[3]][5] === 6, "a hole saved by the other phone at the same moment shows here too"); cloud.handle = h1; }
    const settle = async P => { for (let i = 0; i < 8 && (await P.local(C)).dirty; i++) { await P.flush(); await L.sleep(500); } };
    await A.openRound(C); await B.openRound(C);
    // clocks
    await B.score([[ids[1], 0, 6, 2]]); await skew(A, -600000); await A.poll(C); await A.ev(async id => { state.currentHole = 1; await handleScoreChange(id, 'set:5'); }, ids[1]); await L.sleep(2500); await settle(A); await B.poll(C);
    ok(h(g(), ids[1])[0] === '5' && h((await B.local(C)).state, ids[1])[0] === '5', 'a correction from a phone 10 minutes behind sticks on both phones', h(g(), ids[1])); await skew(A, 0);
    // refused save, then fine
    A.deny = true; await A.score([[ids[0], 1, 3, 1]]); ok((await A.local(C)).dirty === true, 'a refused save of my own round stays queued'); A.deny = false; await settle(A); ok(h(g(), ids[0])[1] === '3', 'and is sent by the retry', h(g(), ids[0]));
    // storage full + no signal
    await A.ev(() => { window.__si = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/^game:/.test(k)) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; e.code = 22; throw e; } return window.__si.call(this, k, v); }; });
    down(A); await A.score([[ids[0], 2, 5, 2]]); up(A); await settle(A); ok(h(g(), ids[0])[2] === '5', 'phone storage full with no signal: the retry sends the hole on screen', h(g(), ids[0])); ok(!(await A.local(C)).dirty, 'and the queue empties'); await A.ev(() => { Storage.prototype.setItem = window.__si; });
    // settings on one phone, a new player from the other
    await B.poll(C); down(A); await A.ev(async () => { state.game.games.skins.value = 7; state._configEditedAt = Date.now(); await saveGame(state.game); });
    await B.ev(async () => { const g = state.game; g.players.push({ id: 'pNEW', name: 'New Guy', hcp: 9, rawHcp: 9, teeLabel: 'Blue' }); g.scores.pNEW = Array(18).fill(null); state._configEditedAt = Date.now(); await saveGame(g); }); up(A); await settle(A);
    ok(g().players.some(p => p.id === 'pNEW') && g().games.skins.value === 7, 'a player added elsewhere survives my settings edit', g().players.map(p => p.name));
    // moved to another card on purpose: not brought back by his old card's settings save
    const mv = await A.ev(async () => { const g = JSON.parse(await safeGet('game:NG2QA', true)); const r = t2DropFromRound(g, { id: 'zz', display_name: 'Britt Kerbo' }); state._configEditedAt = Date.now(); await saveGame(g); return r.ok; });
    ok(mv && !cloud.game('NG2QA').players.some(p => /Kerbo/.test(p.name)), 'a player moved to another card stays off the old one', cloud.game('NG2QA').players.map(p => p.name));
    // refused Finish
    await A.poll(C); A.deny = true; await A.score([[ids[0], 5, 4, 2]], { finish: true }); A.deny = false; await settle(A); ok(!!g().finishedAt && h(g(), ids[0])[5] === '4', 'a Finish that was refused once still reaches everybody', [!!g().finishedAt, h(g(), ids[0])]);
    await B.poll(C); await L.sleep(1500); const bf = await B.ev(() => JSON.stringify(state.game && state.game.finishedAt ? state.game : JSON.parse(localStorage.getItem('game:NG1QA'))));
    await A.ev(async () => { uiConfirm = async () => true; await bgReopenRoundFlow(); }); await L.sleep(1500); ok(!g().finishedAt, 'reopened');
    if (same) { await B.ev(async j => { await saveGame(JSON.parse(j)); }, bf); await L.sleep(800); ok(!g().finishedAt, 'a phone that still holds the finished copy does not close it again'); }
    await skew(A, -600000); await A.score([[ids[0], 5, 5, 2]], { finish: true }); await settle(A); ok(!!g().finishedAt && h(g(), ids[0])[5] === '5', 'the reopened round finishes again, even with a slow clock'); 
    // the app is closed while the Finish is still waiting for signal
    { const D = 'NG2QA', id2 = cloud.game(D).players.map(p => p.id); await skew(A, 0); await A.ev(() => { state.game = null; }); await A.openRound(D); await A.ev(ids => { for (const i of ids) for (let h = 0; h < 18; h++) { state.game.scores[i][h] = 4; _bgStampCell(state.game, 'scores', i, h); } return saveGame(state.game); }, id2);
      A.net.reads = 'hang'; A.net.writes = 'hang'; A.ev(() => { state.game.finishedAt = Date.now(); saveGame(state.game); }).catch(() => {}); await L.sleep(1200); await A.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); up(A); await L.sleep(4500); for (let i = 0; i < 4 && !cloud.game(D).finishedAt; i++) { await A.flush(); await L.sleep(700); }
      ok(!!cloud.game(D).finishedAt, 'app closed while the Finish waited for signal: it is sent when the app opens again'); }
    ok(!A.pageerrors.length && !B.pageerrors.length, 'no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
  } catch (e) { fails.push('crashed: ' + String(e && e.stack || e).slice(0, 500)); }
  await b.close(); s1.srv.close(); s2.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0); })();
