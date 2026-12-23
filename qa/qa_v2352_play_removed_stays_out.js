// qa_v2352_play_removed_stays_out.js -- every way a player comes off a card, on phone A; phone B still has him and saves.  node ... golf-app.html [B's build]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const s1 = await L.startServer(FILE), s2 = await L.startServer(path.resolve(process.argv[3] || FILE)), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA', D = 'NG2QA';
  const ok = (c, nm, d) => { n++; if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 420) : '')); };
  const cloud = L.makeCloud(), row0 = L.clone(cloud.row(C)), rowD = L.clone(cloud.row(D)); const names = c => cloud.game(c).players.map(p => p.name).join('|');
  try { const A = await L.newPhone(b, s1.base, cloud, 0, 'A'), B = await L.newPhone(b, s2.base, cloud, 1, 'B'), ids = row0.data.players.map(p => p.id);
    await A.ev(() => { uiConfirm = async () => true; });
    const reset = async t2 => { [[C, row0], [D, rowD]].forEach(([c, r]) => { const x = cloud.row(c); x.data = L.clone(r.data); x.data.createdAt = Date.now(); x.updated_at = new Date().toISOString(); if (t2) { x.data.t2 = { tournamentId: L.TID, groupId: c === C ? 'g1' : 'g2' }; x.data.players.forEach((p, i) => { p.t2pid = 'tp' + i; }); if (c === D) { x.data.players = x.data.players.slice(0, 2); x.data.players.forEach((p, i) => { p.t2pid = 'q' + i; p.name = ['Al One', 'Bo Two'][i]; delete p.uid; }); } } });
      for (const P of [A, B]) { await P.ev(() => { state.game = null; state._configEditedAt = 0; Object.keys(localStorage).filter(k => /^game:|score-touch|golf:dirty|bgRound|tomb|hidden/i.test(k)).forEach(k => localStorage.removeItem(k)); }); await P.openRound(C); } };
    // after the removal: A saves again (with a fresh settings edit), then B saves a score, then A again
    const after = async (what, code, gone, keep) => { await L.sleep(500); ok(names(code).indexOf(gone) < 0, what + ': off the card in the cloud', names(code));
      await A.ev(async c => { const g = (state.game && state.game.code === c) ? state.game : await loadGame(c); state._configEditedAt = Date.now(); await saveGame(g); }, code); ok(names(code).indexOf(gone) < 0, what + ': still off after a settings save on the same phone', names(code));
      await B.ev(async ([c, pid]) => { const g = (state.game && state.game.code === c) ? state.game : await loadGame(c); g.scores[pid][0] = 5; _bgStampCell(g, 'scores', pid, 0); await saveGame(g); }, [code, keep]); ok(names(code).indexOf(gone) < 0, what + ': still off after the other phone saves', names(code));
      await A.ev(async c => { const g = (state.game && state.game.code === c) ? state.game : await loadGame(c); state._configEditedAt = Date.now(); await saveGame(g); }, code); ok(names(code).indexOf(gone) < 0 && cloud.game(code).scores[keep][0] === 5, what + ': and after one more save, with the score kept', names(code)); };
    // 1. the X in Edit round / setup (the marks the X button leaves + the setup merge)
    await reset(); await A.ev(async () => { const g = state.game; state._bgRemovedPlayers = new Set([_bgNameKey('Britt Kerbo')]); applyLiveEditMerge(g, { players: g.players.filter(p => p.name !== 'Britt Kerbo').map(p => Object.assign({}, p)), games: JSON.parse(JSON.stringify(g.games)), pars: g.pars, sis: g.sis, tees: g.tees, holes: 18, hcpRules: g.hcpRules, course: g.course, courseId: g.courseId, trackPutts: true }); await saveGame(g); });
    await after('X in the player list', C, 'Britt', ids[1]);
    // 2. moved to another group of the event
    await reset(1); cloud.DB.tournament_days.length = 0; cloud.DB.tournament_days.push({ id: 'd1', tournament_id: L.TID, day_number: 1 }); cloud.DB.tournament_groups.length = 0; cloud.DB.tournament_groups.push({ id: 'g1', day_id: 'd1', group_number: 1, game_code: C }, { id: 'g2', day_id: 'd1', group_number: 2, game_code: D });
    cloud.DB.tournament_group_members.length = 0; cloud.DB.tournament_group_members.push({ id: 'm3', group_id: 'g1', tournament_player_id: 'tp3', slot: 4 });
    const mv = await A.ev(async tid => { const t = await t2Get(tid); return t2MovePlayerGroup(t, 'm3', 'g2'); }, L.TID); ok(mv === true && /Kerbo/.test(names(D)), 'moved: on the new card', [mv, names(D)]); await after('moved to another group', C, 'Britt', ids[1]);
    const back = await A.ev(async tid => { const t = await t2Get(tid); return t2MovePlayerGroup(t, 'm3', 'g1'); }, L.TID); await L.sleep(400); ok(back === true && /Kerbo/.test(names(C)) && !/Kerbo/.test(names(D)), 'moved back: on the first card again, off the second', [back, names(C), names(D)]);
    // 3. taken out of the event
    await reset(1); await A.ev(async () => { await bgPurgePlayerFromRoundCode('NG1QA', ['tp3'], ['Britt Kerbo']); }); await after('taken out of the event', C, 'Britt', ids[1]);
    // 4. he leaves from his own Home
    await reset(); await A.ev(async () => { state.game = null; await leaveHomeRound({ kind: 'invite', code: 'NG2QA', course: 'Buffalo Creek' }); }); await after('left from Home', D, 'IDrive', ids[1].replace('NG1QA', 'NG2QA'));
    await reset(); cloud.game(D).scores[ids[0].replace('NG1QA', 'NG2QA')][0] = 4; await A.ev(async () => { state.game = null; await leaveHomeRound({ kind: 'invite', code: 'NG2QA', course: 'Buffalo Creek' }); }); await L.sleep(300); ok(cloud.game(D).scores[ids[0].replace('NG1QA', 'NG2QA')][0] === 4, 'left from Home with a score on the card: the score is not deleted');
    ok(!A.pageerrors.length && !B.pageerrors.length, 'no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
  } catch (e) { fails.push('crashed: ' + String(e && e.stack || e).slice(0, 500)); }
  await b.close(); s1.srv.close(); s2.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0); })();
