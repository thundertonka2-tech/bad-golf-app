'use strict';
// qa/qa_v2352_events_open_seat_hcp.js -- filling an "Open n" seat must carry the player's handicap, so he does not start the day off 0.
const { lab } = require('./qa_v2352_events_cloud.js'); const FILE = process.argv[2] || 'golf-app.html';
const id = n => '10000000-0000-4000-8000-0000000000' + (10 + n), TID = '7e570000-0000-4000-8000-000000000001', DAY = '7e570000-0000-4000-8000-0000000000d1', iso = new Date().toISOString();
const N = [['Ann Boss', 8], ['Bo Diaz', 14.2], ['Cy Young', 21]];
const seed = { games: [], profiles: N.map((x, i) => ({ id: id(i), display_name: x[0], my_player: x[0], role: 'user', hcp_index: x[1], created_at: iso, app_prefs: {} })),
  tournaments: [{ id: TID, name: 'Seat', commissioner_id: id(0), num_days: 1, team_a_name: 'Players', team_b_name: 'Team B', status: 'draft', join_code: 'S1', settings: { type: 'oneday', setupSaved: true, startDate: iso.slice(0, 10) }, created_at: iso, updated_at: iso }], tournament_days: [{ id: DAY, tournament_id: TID, day_number: 1, format: 'stroke', status: 'pending', settings: {}, created_at: iso }],
  tournament_players: [['p0', 'Ann Boss', id(0), 8], ['p1', 'Open 1', null, null], ['p2', 'Open 2', null, null]].map(x => ({ id: x[0], tournament_id: TID, display_name: x[1], user_id: x[2], handicap: x[3], claimed: !!x[2], team: 'A', created_at: iso })) };
let n = 0, bad = 0; const ok = (c, l, d) => { n++; if (!c) { bad++; console.log('  x ' + l, JSON.stringify(d)); } };
(async () => { const L = await lab(seed), P = i => L.C.DB.tournament_players.find(x => x.id === i); try { const p = await L.phone(FILE, { id: id(0), name: 'Ann Boss' });
  await p.evaluate(async t => { await openT2Home(t); }, TID); await p.waitForTimeout(800);
  p.evaluate(() => { t2FillSlotPrompt('p1'); }); await p.waitForSelector('.bgan-f'); await p.fill('.bgan-f', 'Bo'); await p.fill('.bgan-l', 'Diaz'); await p.waitForSelector('.bgan-use'); await p.click('.bgan-use'); await p.waitForTimeout(1200);
  ok(P('p1').user_id === id(1) && P('p1').handicap === 14.2, 'account takes the seat with his handicap', P('p1'));
  p.evaluate(() => { t2FillSlotPrompt('p2'); }); await p.waitForSelector('.bgan-f'); await p.fill('.bgan-f', 'Zed'); await p.fill('.bgan-l', 'Quill'); await p.waitForTimeout(400); const h = await p.$('.bgan-hcp'); if (h) await h.fill('17.5'); await p.click('.bgan-new'); await p.waitForTimeout(1200);
  ok(P('p2').display_name === 'Zed Quill' && P('p2').handicap === 17.5, 'new player takes the seat with the typed handicap', P('p2')); ok(!p.errs.length, 'no page errors', p.errs);
} catch (e) { bad++; n++; console.log(e.stack); } await L.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + '/' + n); process.exit(bad ? 1 : 0); })();
