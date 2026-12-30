'use strict';
// qa_v2477_flows_other_phones_taps_show.js -- two phones score one round, live updates down (12 s check only). What the other scorer enters just before THIS phone saves must show here:
// a fairway, putts, a Banker pick, closest to the pin, a player who left, a score. Also while a box is open here, and never over what was tapped here while the save was out.
//   node qa/qa_v2477_flows_other_phones_taps_show.js golf-app.html
const L = require('./qa_v2263_netguard_lib.js'), path = require('path'); const FILE = path.resolve(process.argv[2] || 'golf-app.html'); let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + '  ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
(async () => { const s = await L.startServer(FILE), b = await L.launch(), cloud = L.makeCloud(), C = 'NG1QA', g = cloud.game(C), ids = g.players.map(p => p.id), orig = cloud.handle; cloud.handle = async (r, p) => { if (p.lag) await L.sleep(p.lag); return orig(r, p); };
  g.games.banker = { value: 5, mode: 'loser', rotation: ids.slice(), participants: ids, participantNames: L.NAMES.slice() }; g.bankerData = { holes: {}, picks: {} }; g.trackFairways = true; g.createdAt = Date.now() - 3600e3;
  ids.forEach(id => { for (let h = 0; h < 6; h++) g.scores[id][h] = 4; }); const A = await L.newPhone(b, s.base, cloud, 0, 'A'), B = await L.newPhone(b, s.base, cloud, 1, 'B');
  try {
    for (const p of [A, B]) { await p.openRound(C); await p.ev(() => { window.uiConfirm = uiConfirm = async () => true; state.viewOnlyMode = false; state._scoreResumeAsked = true; }); } await L.sleep(3000);
    const J = JSON.stringify, K = {
      fairway: [() => B.ev(id => { state.currentHole = 1; renderScoreEntry(); handleFairwayToggle(id); }, ids[2]), g => J((g.fairwaysData || {})[ids[2]])],
      putts: [() => B.ev(id => { state.currentHole = 2; renderScoreEntry(); handlePuttChange(id, 'inc'); }, ids[2]), g => J(g.puttsData[ids[2]])],
      'Banker pick': [() => B.ev(async id => { const g = state.game; g.bankerData.picks = g.bankerData.picks || {}; g.bankerData.picks[5] = id; await saveGame(g); }, ids[1]), g => J((g.bankerData || {}).picks)],
      'closest to the pin': [() => B.ev(async id => { const g = state.game; g.ctpData = g.ctpData || {}; g.ctpData[4] = { pid: id, ft: 12, in: 0, at: _bgNextAt(0) }; await saveGame(g); }, ids[2]), g => J(g.ctpData)],
      'player who left': [() => B.ev(id => { state.currentHole = 6; return bgMarkPlayerLeft(id); }, ids[3]), g => J((g.leftRound || {}).byId || 0)],
      score: [() => B.ev(id => { state.currentHole = 7; renderScoreEntry(); handleScoreChange(id, 'set:5'); }, ids[2]), g => J(g.scores[ids[2]])] };
    const game = p => p.ev(() => JSON.parse(JSON.stringify(state.game))), unseen = async f => { A.net.reads = 'abort'; const was = J(cloud.game(C)); await f(); for (let i = 0; i < 12 && J(cloud.game(C)) === was; i++) await L.sleep(500); await L.sleep(1200); A.net.reads = 'ok'; };
    const waitSame = async (f, s) => { let same = false; for (let i = 0; i < s && !same; i++) { await L.sleep(1000); same = f(await game(A)) === f(cloud.game(C)); } return same; };
    let h = 8; for (const k of Object.keys(K)) { const [f, pull] = K[k]; await unseen(f); const hh = h++; await A.ev(([id, h]) => { state.currentHole = h; renderScoreEntry(); handleScoreChange(id, 'set:4'); }, [ids[0], hh]);
      const same = await waitSame(pull, 20); ok(same, 'the other phone\'s ' + k + ' reaches this phone', pull(cloud.game(C))); await L.sleep(1500);
      const d = await A.ev(async () => { const p = document.getElementById('panel-score'), t = () => p.innerText.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').replace(/\s+/g, ' '); const a = t(); renderScoreEntry(); await new Promise(z => setTimeout(z, 900)); const b = t();   /* the icons are tidied a moment after a draw */ let i = 0; while (i < a.length && a[i] === b[i]) i++; return a === b ? '' : a.slice(Math.max(0, i - 40), i + 40) + ' >> ' + b.slice(Math.max(0, i - 40), i + 40); }); ok(d === '', k + ': the screen is drawn from it', d); }
    // a box is open here while it arrives: shown once he is done
    await unseen(() => B.ev(id => { state.currentHole = 3; renderScoreEntry(); handlePuttChange(id, 'inc'); }, ids[2]));
    await A.ev(([id, h]) => { state.currentHole = h; renderScoreEntry(); handleScoreChange(id, 'set:4'); const i = document.createElement('input'); i.id = 'qa-box'; document.body.appendChild(i); i.focus(); }, [ids[0], h++]); await L.sleep(6000); await A.ev(() => { document.getElementById('qa-box').remove(); });
    ok(await waitSame(g => J(g.puttsData[ids[2]]), 35), 'putts that came while he typed show after it');
    // what is tapped here while the save is out stands, and the other phone's tap joins it
    await unseen(() => B.ev(id => { state.currentHole = 9; renderScoreEntry(); handleFairwayToggle(id); }, ids[2])); A.lag = 2500; const hh = h++;
    await A.ev(([id, h]) => { state.currentHole = h; renderScoreEntry(); handleScoreChange(id, 'set:4'); }, [ids[0], hh]); await L.sleep(1500); await A.ev(id => { handleScoreChange(id, 'set:6'); handlePuttChange(id, 'inc'); }, ids[0]); await L.sleep(12000); A.lag = 0; await L.sleep(9000);
    const a = await game(A), c = cloud.game(C); ok(a.scores[ids[0]][hh - 1] === 6 && c.scores[ids[0]][hh - 1] === 6 && a.puttsData[ids[0]][hh - 1] === 2 && c.puttsData[ids[0]][hh - 1] === 2, 'my own later taps stand on both', [a.scores[ids[0]], c.scores[ids[0]]]); ok(a.fairwaysData[ids[2]][8] === true && c.fairwaysData[ids[2]][8] === true, 'and the other phone\'s fairway is there too', a.fairwaysData[ids[2]]);
    ok(!A.pageerrors.length && !B.pageerrors.length, 'no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
  } catch (e) { ok(false, 'crashed', String(e && e.stack || e)); }
  await b.close(); s.srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  the other scorer\'s taps show without live updates'); process.exit(fails.length ? 1 : 0); })();
