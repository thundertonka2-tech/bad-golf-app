// qa_v2443_flows_no_rejoin_after_auto_join.js -- a player added by account is put in the round with NO question (v2032), even on a slow connection.
//   1. the "Rejoin your round?" finder is still reading the round when the auto-join lands -> no question afterwards (v2442: the box sat over the score screen).
//   2. the question is already up when the auto-join lands -> it is taken down; another question that happens to be up is left alone.
//   3. "Join now" on a round the phone is already in keeps the copy on screen.   4. not in the round and no auto-join -> the question still comes and Join now still works.
//   node qa/qa_v2443_flows_no_rejoin_after_auto_join.js golf-app.html [-v]
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'), V = process.argv.includes('-v'); const s = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0; const C = 'NG1QA';
  const ok = (c, nm, d) => { n++; if (V) console.log((c ? '  ok ' : '  XX ') + nm, d === undefined ? '' : JSON.stringify(d).slice(0, 300)); if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 300) : '')); };
  const view = P => P.ev(() => ({ game: state.game ? state.game.code : null, readOnly: !!state.viewOnlyMode, panel: (document.querySelector('.panel.active') || {}).id, ask: document.getElementById('ui-confirm-modal').classList.contains('show') ? document.getElementById('ui-confirm-title').textContent : null }));
  const until = async (P, f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await P.ev(f)) return true; await L.sleep(300); } return false; };
  const invite = (cloud, status) => { cloud.DB.game_invites.push({ id: 'inv-' + Math.random().toString(36).slice(2), from_user: L.U1, to_user: L.UB, game_code: C, course: 'Buffalo Creek Golf Club', status: status || 'pending', created_at: new Date().toISOString() }); };
  const mk = () => { const cloud = L.makeCloud(); cloud.game('NG2QA').finishedAt = Date.now() - 864e5; cloud.DB.games.push({ code: 'recent:' + L.UB, data: [], updated_at: new Date().toISOString() }); cloud.DB.games.push({ code: 'roster:' + L.UB, data: L.clone(cloud.row('roster:' + L.U1).data), updated_at: new Date().toISOString() }); return cloud; };
  const part = async (nm, f) => { const cloud = mk(); let P = null; try { P = await L.newPhone(b, s.base, cloud, 3, 'Britt'); await L.sleep(2500); await P.ev(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); }); await f(cloud, P); ok(!P.pageerrors.length, nm + ': no page errors', P.pageerrors.slice(0, 3)); } catch (e) { ok(false, nm + ': crashed', String(e && e.stack || e).slice(0, 300)); } if (P) await P.close(); };

  await part('slow read', async (cloud, P) => { ok((await view(P)).game !== C, 'slow read: Britt starts outside the round', await view(P));
    invite(cloud);
    await P.ev(() => { const real = window.loadGame; let first = true; window.__gate = new Promise(r => { window.__open = r; }); window.loadGame = async function (c) { if (first) { first = false; window.__held = true; await window.__gate; } return real.apply(this, arguments); }; });
    P.ev(() => { checkLiveRoundRejoin(); }).catch(() => {}); ok(await until(P, () => window.__held === true, 15000), 'slow read: the Rejoin finder is reading the round');
    await P.ev(() => { checkPendingInvites(); }); ok(await until(P, () => !!(state.game && state.game.code === 'NG1QA' && !state.viewOnlyMode), 25000), 'slow read: meanwhile the auto-join puts Britt in the round', await view(P));
    await P.ev(() => { window.__open(); }); await L.sleep(4000); const v = await view(P);
    ok(v.game === C && !v.ask, 'slow read: no "Rejoin your round?" box on top of the round she is already in', v); });

  await part('question first', async (cloud, P) => { invite(cloud, 'accepted');   // an answered invite from today: the finder offers the round, nothing auto-joins
    P.ev(() => { checkLiveRoundRejoin(); }).catch(() => {}); ok(await until(P, () => document.getElementById('ui-confirm-modal').classList.contains('show'), 20000), 'question first: not in the round -> "Rejoin your round?" is asked', await view(P));
    ok((await view(P)).ask === 'Rejoin your round?' && (await view(P)).game !== C, 'question first: it is the rejoin question', await view(P));
    cloud.DB.game_invites.forEach(i => { i.status = 'pending'; }); await P.ev(() => { checkPendingInvites(); });
    ok(await until(P, () => !!(state.game && state.game.code === 'NG1QA' && !state.viewOnlyMode), 25000), 'question first: the auto-join lands behind it', await view(P)); await L.sleep(1500);
    const v = await view(P); ok(v.game === C && !v.ask, 'question first: and the question is taken down', v); });

  await part('another question', async (cloud, P) => { invite(cloud, 'accepted');
    P.ev(() => { checkLiveRoundRejoin(); }).catch(() => {}); await until(P, () => document.getElementById('ui-confirm-modal').classList.contains('show'), 20000);
    await P.ev(() => { window.__ans = 'none'; uiConfirm('Something else entirely?', { title: 'Other', okLabel: 'Yes', cancelLabel: 'No' }).then(v => { window.__ans = v; }); });   // a different question replaces it
    cloud.DB.game_invites.forEach(i => { i.status = 'pending'; }); await P.ev(() => { checkPendingInvites(); }); await until(P, () => !!(state.game && state.game.code === 'NG1QA'), 25000); await L.sleep(1500);
    const v = await view(P); ok(v.ask === 'Other' && await P.ev(() => window.__ans) === 'none', 'another question: a different box that is up is not answered for the player', [v, await P.ev(() => window.__ans)]); });

  await part('join now twice', async (cloud, P) => { invite(cloud, 'accepted');
    P.ev(() => { checkLiveRoundRejoin(); }).catch(() => {}); await until(P, () => document.getElementById('ui-confirm-modal').classList.contains('show'), 20000);
    // she gets into the round another way while the box is up (opens it from Rounds), a score lands, then she taps Join now
    await P.ev(async () => { const g = await loadGame('NG1QA'); state.game = g; state.viewOnlyMode = false; g.scores[g.players[3].id][0] = 7; g.__mine = true; });
    await P.ev(() => { document.getElementById('ui-confirm-ok').click(); }); await L.sleep(2500);
    ok(await P.ev(() => !!(state.game && state.game.__mine && state.game.scores[state.game.players[3].id][0] === 7)), 'join now twice: Join now on a round she is already in keeps the copy on screen'); });

  await part('still asks', async (cloud, P) => { invite(cloud, 'accepted');
    P.ev(() => { checkLiveRoundRejoin(); }).catch(() => {}); ok(await until(P, () => document.getElementById('ui-confirm-modal').classList.contains('show'), 20000), 'still asks: closed the app mid-round -> the question comes');
    await P.ev(() => { document.getElementById('ui-confirm-ok').click(); }); await L.sleep(3000); const v = await view(P);
    ok(v.game === C && !v.readOnly && v.panel === 'panel-score' && !v.ask, 'still asks: Join now puts her back on the score screen', v); });

  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  no rejoin question after an auto-join  (' + path.basename(FILE) + ')'); process.exit(fails.length ? 1 : 0); })();
