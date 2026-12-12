// qa_v2260_flows_two_scorers_merge_shows.js -- two phones keeping score on one round with live updates down (patch flows 05).
// The "other phone" writes straight to the fake cloud row; this phone only has its own saves and the 12 s check.
//   - the other phone scores Kevin + Hoon on hole 8, I score me + Britt: the cloud ends with all four (already true)
//   - and THIS phone shows all four without waiting for the other phone's next entry (the fix)
//   - a hole I changed after my save went out keeps MY number
//   - while a text box has focus nothing repaints under the keyboard; the holes arrive with the next save
//   - nothing is saved differently: the cloud copy is the same as before the fix
//   node qa_v2260_flows_two_scorers_merge_shows.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});DB.games.forEach(function(r){if(r.data&&r.data.createdBy===h.U1)r.data.createdBy='IDrive Bombs';});};`;
H.runTest('qa_v2260_flows_two_scorers_merge_shows', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  await p.evaluate(async () => { await openRecent({ code: 'LIVE1QA' }); }); await H.sleep(4500);
  await p.evaluate(() => { try { const d = document.getElementById('gps-denied-panel'); if (d) d.style.display = 'none'; if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('score'); }); await H.sleep(1000);
  const ids = await p.evaluate(() => state.game.players.map(x => x.id));
  const hole = (h) => p.evaluate((h) => ({ local: Object.values(state.game.scores).map(a => a[h]), cloud: Object.values(window.__fakeDB.games.find(r => r.code === 'LIVE1QA').data.scores).map(a => a[h]) }), h);
  const other = (cells) => p.evaluate((cells) => { const r = window.__fakeDB.games.find(r => r.code === 'LIVE1QA'); cells.forEach(c => { r.data.scores[c[0]][c[1]] = c[2]; }); const t = Math.max(Date.now(), Date.parse(r.updated_at)) + 50; r.data.updatedAt = t; r.updated_at = new Date(t).toISOString(); }, cells);
  const tap = (pid, v) => p.evaluate(([pid, v]) => { const b = document.querySelector('#panel-score .sg[data-set="' + v + '"][data-pid="' + pid + '"]'); if (b) b.click(); return !!b; }, [pid, v]);
  ok(await p.evaluate(() => state.currentHole === 8 && !state.viewOnlyMode), 'on hole 8 of the live round, scoring');
  const goto = (n) => p.evaluate((n) => { state.currentHole = n; renderScoreEntry(); }, n);
  // 1. both phones score hole 8 (I leave Britt blank so the card stays on this hole)
  await other([[ids[1], 7, 6], [ids[2], 7, 2]]);
  await tap(ids[0], 3); await H.sleep(6000);
  let h = await hole(7);
  ok(h.cloud.join() === '3,6,2,', 'the cloud has my hole-8 score and the other phone\'s two', h.cloud);
  ok(h.local.join() === '3,6,2,', 'this phone shows the other scorer\'s hole-8 scores after my save', h.local);
  const shown = await p.evaluate((ids) => state.currentHole + ':' + [1, 2].map(k => { const b = document.querySelector('#panel-score .sg.is-on[data-pid="' + ids[k] + '"]'); return b ? b.dataset.set : '-'; }).join(), ids);
  ok(shown === '8:6,2', 'and the score screen is repainted with them', shown);
  // 2. my own later change stands
  await goto(12); await H.sleep(500);
  await tap(ids[0], 4); await H.sleep(5000);
  await other([[ids[0], 11, 9], [ids[1], 11, 5]]);          // the other phone has an old 9 for me and a 5 for Kevin
  await tap(ids[3], 6); await H.sleep(6000);
  h = await hole(11);
  ok(h.local[0] === 4 && h.cloud[0] === 4, 'a hole I entered myself keeps my number, here and in the cloud', h);
  ok(h.local[1] === 5 && h.local[3] === 6 && h.cloud[1] === 5 && h.cloud[3] === 6, 'the other phone\'s Kevin score arrives beside it', h);
  // 3. typing in a box: no repaint under the keyboard, holes arrive with the next save
  await goto(14); await H.sleep(500);
  await p.evaluate(() => { const i = document.createElement('input'); i.id = 'qa-box'; i.type = 'text'; i.setAttribute('data-no-select-all', 'true'); document.body.appendChild(i); i.focus(); });
  await other([[ids[2], 13, 3]]);
  await tap(ids[0], 4); await H.sleep(6000);
  h = await hole(13);
  ok(h.cloud[2] === 3 && h.cloud[0] === 4 && h.local[0] === 4, 'while a text box has focus my score still saves and merges in the cloud', h);
  ok(await p.evaluate(() => !!document.activeElement && document.activeElement.id === 'qa-box') && h.local[2] == null, 'and nothing is repainted under the keyboard', h.local);
  await p.evaluate(() => { const i = document.getElementById('qa-box'); i.blur(); i.remove(); });
  await tap(ids[3], 5); await H.sleep(6000);
  h = await hole(13);
  ok(h.local[2] === 3 && h.local[3] === 5 && h.cloud.join() === '4,,3,5', 'after the box closes the next save brings the other scorer\'s hole in', h);
});
