// qa/qa_v2179_code_save_order.js -- v2179 overnight code review: two saves of the SAME round in flight at once (taps
// 400 ms apart on weak course signal). Save A (holes 1-5) has a slow merge-read; save B (hole 6 added) merges fast,
// then its cloud write FAILS. A then succeeds. Before v2179: A wrote its older merged copy over the local cache AND
// cleared the round's "unsynced" flag, so hole 6 was neither in the cloud, nor queued, nor in the local copy -- a relaunch
// lost it. Also covers the 15 s flushDirtyGames pass overlapping a live save, and the live-round backstop poll racing a
// round switch (state.game must never be replaced by a different round, and must not throw when the round closed).
//   node qa/qa_v2179_code_save_order.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1200) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const R = await p.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms));
    const mkG = code => ({ code, players: [{ id: 'A', name: 'Al X' }, { id: 'B', name: 'Bo Y' }], scores: { A: Array(18).fill(null), B: Array(18).fill(null) }, pars: Array(18).fill(4), sis: Array.from({ length: 18 }, (_, i) => i + 1), course: 'QA', games: {}, createdAt: Date.now() - 1e6, updatedAt: Date.now() - 1e6 });
    const out = {};
    // ---- a stub cloud: per-call scripted delays / failures
    const script = { reads: [], writes: [] }; let cloudRow = null;
    const fakeSupa = { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => { const d = script.reads.length ? script.reads.shift() : 0; await W(d); return { data: cloudRow ? { data: JSON.parse(JSON.stringify(cloudRow)), updated_at: new Date().toISOString() } : null, error: null }; } }) }),
      upsert: async (row) => { const s = script.writes.length ? script.writes.shift() : { d: 0, fail: false }; await W(s.d); if (s.fail) return { error: { message: 'scripted failure', code: '500' } }; cloudRow = row.data; return { error: null }; } }) };
    supa = fakeSupa; supaReady = true; supaOnline = true; _bgSaveGameRpc = async () => null;   // plain upsert path
    try { _bgReadWasDenied = async () => false; } catch (e) {}
    // ---- 1) out-of-order saves
    const g = mkG('QASAVE1'); for (let h = 0; h < 4; h++) { g.scores.A[h] = 4; g.scores.B[h] = 5; } cloudRow = JSON.parse(JSON.stringify(g));
    state.game = g; clearGameDirty(g.code);
    g.scores.A[4] = 3; g.scores.B[4] = 4; _markScoreTouched('scores', 'A', 4); _markScoreTouched('scores', 'B', 4);
    script.reads = [600, 50]; script.writes = [{ d: 10, fail: true }, { d: 10, fail: false }];   // B's write (first to arrive) fails, A's succeeds
    const pA = saveGame(JSON.parse(JSON.stringify(g)));
    await W(30);
    g.scores.A[5] = 6; g.scores.B[5] = 6; _markScoreTouched('scores', 'A', 5); _markScoreTouched('scores', 'B', 5);
    const pB = saveGame(JSON.parse(JSON.stringify(g)));
    await Promise.all([pA, pB]); await W(50);
    const ls = JSON.parse(localStorage.getItem('game:' + g.code) || 'null');
    const lsHas6 = !!(ls && ls.scores.A[5] === 6);
    const cloudHas6 = !!(cloudRow && cloudRow.scores.A[5] === 6);
    const queued = _dirtyGames().indexOf(g.code) >= 0;
    out.saveRace = { lsHas6, cloudHas6, queued };
    // ---- 2) flushDirtyGames overlapping a live save: the newer local copy must survive the flush
    const g2 = mkG('QASAVE2'); for (let h = 0; h < 3; h++) { g2.scores.A[h] = 4; g2.scores.B[h] = 4; } cloudRow = JSON.parse(JSON.stringify(g2));
    localStorage.setItem('game:' + g2.code, JSON.stringify(g2)); markGameDirty(g2.code); state.game = g2;
    script.reads = [400]; script.writes = [{ d: 10, fail: false }];
    try { _bgDirtyBackoffReset(g2.code); } catch (e) {}
    const pf = flushDirtyGames({ force: true });
    await W(100);
    g2.scores.A[3] = 7; _markScoreTouched('scores', 'A', 3); localStorage.setItem('game:' + g2.code, JSON.stringify(g2)); markGameDirty(g2.code);   // a save that went offline meanwhile
    await pf; await W(50);
    const ls2 = JSON.parse(localStorage.getItem('game:' + g2.code) || 'null');
    out.flushRace = { lsHas4: !!(ls2 && ls2.scores.A[3] === 7), cloudHas4: !!(cloudRow && cloudRow.scores.A[3] === 7), queued: _dirtyGames().indexOf(g2.code) >= 0 };
    // ---- 3) pollGameOnce: the round on screen changes while its read is out
    const g3 = mkG('QAPOLL3'), g4 = mkG('QAPOLL4'); state.game = g3;
    const _sg = safeGet; safeGet = async (k) => { await W(200); const x = mkG('QAPOLL3'); x.updatedAt = Date.now() + 5000; x.scores.A[0] = 9; return JSON.stringify(x); };
    const pp = pollGameOnce('QAPOLL3', true); await W(50); state.game = g4; await pp; await W(50);
    out.poll = { stillG4: state.game === g4, code: state.game && state.game.code };
    safeGet = _sg;
    supa = null; supaReady = false; supaOnline = false; state.game = null;
    return out;
  });
  ok(R.saveRace.lsHas6 || R.saveRace.queued, 'out-of-order saves: hole 6 is kept locally or still queued for retry (not silently dropped)', R.saveRace);
  ok(R.saveRace.lsHas6, 'out-of-order saves: the local copy is never rolled back to the older save', R.saveRace);
  ok(R.flushRace.lsHas4, 'flush overlapping a live save: the newer local copy survives', R.flushRace);
  ok(R.flushRace.cloudHas4 || R.flushRace.queued, 'flush overlapping a live save: the newer cell is in the cloud or still queued', R.flushRace);
  ok(R.poll.stillG4, 'pollGameOnce never swaps in the round you just left', R.poll);
  // ---- 4) the 15 s live-round backstop poll: a round closed / switched while loadGame was out
  const R2 = await p.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms)); const errs = [];
    const onErr = e => errs.push(String(e && e.reason || e)); window.addEventListener('unhandledrejection', onErr);
    const mk = c => ({ code: c, players: [{ id: 'A', name: 'Al X' }], scores: { A: Array(18).fill(null) }, pars: Array(18).fill(4), sis: Array.from({ length: 18 }, (_, i) => i + 1), course: 'QA', games: {}, updatedAt: 1 });
    const _lg = loadGame; let calls = 0; loadGame = async (c) => { calls++; await W(300); const x = mk(c); x.updatedAt = Date.now(); return x; };
    try { _gamePollTimer = null; } catch (e) {}
    const a = mk('QAPOLLA'), bb = mk('QAPOLLB'); state.game = a; state.viewOnlyMode = false; switchTab('score');
    const t0 = Date.now(); while (calls === 0 && Date.now() - t0 < 70000) await W(200);   // wait for the backstop to fire (<= 15 s x 4)
    state.game = bb; await W(500);
    const swapped = state.game !== bb;
    state.game = a; const t1 = Date.now(); const c1 = calls; while (calls === c1 && Date.now() - t1 < 70000) await W(200); state.game = null; await W(600);
    loadGame = _lg; window.removeEventListener('unhandledrejection', onErr);
    return { fired: calls, swapped, errs };
  });
  ok(R2.fired >= 2, 'backstop poll fired', R2);
  ok(!R2.swapped, 'backstop poll never swaps in the round you just left', R2);
  ok(!R2.errs.length && !errs.length, 'backstop poll: no TypeError when the round closes mid-read', [R2.errs, errs]);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_code_save_order ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
