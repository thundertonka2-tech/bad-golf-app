// qa_v2443_testgaps_slow_network_scoring -- past full runs tested "no connection" but never a SLOW one (one bar on the course), which is
// a different path: nothing fails, every read and write to the cloud just takes 2.5 to 6 seconds and they finish out of order.
// Here every cloud call is slowed that way and three holes are scored as fast as a thumb can go, with a second phone writing in the middle.
//   - each tap shows on the screen at once (it never waits for the cloud)
//   - moving to the next hole does not wait either
//   - when the saves have all landed the cloud has every score, this phone agrees with it, nothing is left "unsynced"
//   - the other phone's score is kept, and no "couldn't save" message was shown
//   node qa/qa_v2443_testgaps_slow_network_scoring.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});DB.games.forEach(function(r){if(r.data&&r.data.createdBy===h.U1)r.data.createdBy='IDrive Bombs';});};`;
H.runTest('qa_v2443_testgaps_slow_network_scoring', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  await p.evaluate(async () => { await openRecent({ code: 'LIVE1QA' }); }); await H.sleep(4500);
  await p.evaluate(() => { try { const d = document.getElementById('gps-denied-panel'); if (d) d.style.display = 'none'; if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('score'); }); await H.sleep(1000);
  const ids = await p.evaluate(() => state.game.players.map(x => x.id));
  ok(await p.evaluate(() => state.currentHole === 8 && !state.viewOnlyMode), 'on hole 8 of the live round, scoring');
  // ---- make the cloud slow: every answer arrives 2.5 - 6 s late, so answers overtake each other ----
  const slow = await p.evaluate(() => { let z = 4242; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647; window.__slow = { calls: 0, max: 0, on: true }; window.__toasts = [];
    const wrap = o => (o && (typeof o === 'object' || typeof o === 'function')) ? new Proxy(o, { get(t, k) { const v = t[k];
      if (k === 'then' && typeof v === 'function') return (res, rej) => { const d = window.__slow.on ? 2500 + Math.floor(rnd() * 3500) : 0; window.__slow.calls++; window.__slow.max = Math.max(window.__slow.max, d); setTimeout(() => { try { v.call(t, res, rej); } catch (e) { rej && rej(e); } }, d); };
      if (typeof v === 'function') return function () { const r = v.apply(t, arguments); return (r && typeof r.then === 'function') ? wrap(r) : r; }; return v; } }) : o;
    const f = supa.from.bind(supa), r = supa.rpc.bind(supa); supa.from = function () { return wrap(f.apply(null, arguments)); }; supa.rpc = function () { return wrap(r.apply(null, arguments)); };
    const st = showToast; showToast = window.showToast = function (m) { window.__toasts.push(String(m)); try { return st.apply(this, arguments); } catch (e) {} }; return typeof supa.from === 'function'; });
  ok(slow, 'the cloud is slowed down');
  const tapNow = (pid, v, h) => p.evaluate(async ([pid, v, h]) => { const b = document.querySelector('#panel-score .sg[data-set="' + v + '"][data-pid="' + pid + '"]'); if (!b) return { found: false }; const c0 = window.__slow.calls; b.click(); const local0 = state.game.scores[pid][h]; await new Promise(r => setTimeout(r, 350));   // far less than the fastest cloud answer (2.5 s)
    const on = document.querySelector('#panel-score .sg.is-on[data-pid="' + pid + '"]'); return { found: true, local: local0, shown: state.currentHole === h + 1 ? (on ? Number(on.dataset.set) : null) : 'moved on' }; }, [pid, v, h]);
  const want = {};
  for (const h of [7, 8, 9]) {   // holes 8, 9, 10
    await p.evaluate(h => { if (state.currentHole !== h + 1) { state.currentHole = h + 1; renderScoreEntry(); } }, h); await H.sleep(250);
    ok(await p.evaluate(h => state.currentHole === h + 1 && !!document.querySelector('#panel-score .sg[data-set]'), h), 'hole ' + (h + 1) + ' is on the screen straight away, the cloud still answering');
    for (let i = 0; i < 4; i++) { const v = 3 + ((h + i) % 4); want[h + ':' + i] = v; const r = await tapNow(ids[i], v, h);
      ok(r.found && r.local === v && (r.shown === v || r.shown === 'moved on'), 'hole ' + (h + 1) + ' player ' + (i + 1) + ': the tap shows at once', r); await H.sleep(120); }
    if (h === 8) await p.evaluate(() => { const r = window.__fakeDB.games.find(r => r.code === 'LIVE1QA'), k = Object.keys(r.data.scores)[1]; r.data.scores[k][12] = 7; const t = Math.max(Date.now(), Date.parse(r.updated_at)) + 50; r.data.updatedAt = t; r.updated_at = new Date(t).toISOString(); });   // the other phone scores hole 13 for Kevin
  }
  // ---- let it all land (slow answers, the 12 s check, the 15 s unsynced pass) ----
  let done = null; for (let i = 0; i < 45; i++) { await H.sleep(2000); done = await p.evaluate(a => { const c = window.__fakeDB.games.find(r => r.code === 'LIVE1QA').data, ids = a.ids; let miss = 0; Object.keys(a.want).forEach(k => { const [h, i] = k.split(':').map(Number); if (c.scores[ids[i]][h] !== a.want[k]) miss++; });
    let dirty = null; try { dirty = JSON.parse(localStorage.getItem('golf:dirty-games') || '[]'); } catch (e) {} return { miss, dirty: Object.keys(localStorage).filter(k => /dirty/i.test(k)).map(k => k + '=' + String(localStorage.getItem(k)).slice(0, 80)), calls: window.__slow.calls, max: window.__slow.max }; }, { ids, want }); if (done.miss === 0 && i > 8) break; }
  ok(done.miss === 0, 'the cloud has all 12 scores', done);
  ok(done.calls >= 3 && done.max >= 2500, 'the cloud really was slow (' + done.calls + ' answers, the slowest ' + done.max + ' ms)', done);
  const end = await p.evaluate(a => { const c = window.__fakeDB.games.find(r => r.code === 'LIVE1QA').data, L = state.game, ids = a.ids; const diff = []; ids.forEach((id, i) => { for (let h = 0; h < 18; h++) if ((L.scores[id][h] == null ? null : L.scores[id][h]) !== (c.scores[id][h] == null ? null : c.scores[id][h])) diff.push([i, h, L.scores[id][h], c.scores[id][h]]); });
    let dirty = false; try { dirty = !!(typeof isGameDirty === 'function' ? isGameDirty('LIVE1QA') : (JSON.parse(localStorage.getItem('golf:dirty') || '{}')['LIVE1QA'])); } catch (e) {}
    return { diff, other: [c.scores[ids[1]][12], L.scores[ids[1]][12]], rows: window.__fakeDB.games.filter(r => r.code === 'LIVE1QA').length, bad: (window.__toasts || []).filter(t => /couldn|could not|failed|error|offline|no connection|try again/i.test(t)), toasts: (window.__toasts || []).slice(0, 8), dirtyKeys: Object.keys(localStorage).filter(k => /dirty/i.test(k)).map(k => k + '=' + String(localStorage.getItem(k)).slice(0, 120)) }; }, { ids });
  ok(end.diff.length === 0, 'this phone and the cloud agree on every hole', end.diff.slice(0, 6));
  ok(end.other[0] === 7 && end.other[1] === 7, "the other phone's hole-13 score survived my slow saves, there and here", end.other);
  ok(end.rows === 1, 'still one round in the cloud', end.rows);
  ok(end.bad.length === 0, 'no "could not save" message on a slow connection', end.bad);
  ok(!end.dirtyKeys.some(k => /LIVE1QA/.test(k)), 'nothing left marked unsynced', end.dirtyKeys);
});
