// qa/qa_v2308_trip_plan_lodging_summary.js -- Trips Build 4: Trip plan, lodging by night + room adjustments,
// vans to / from the course, summary (text / picture / PDF), copy for next year. Mock DB, phone size, dark.
//   node qa/qa_v2308_trip_plan_lodging_summary.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 500)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
    _authUser = { id: 'U' }; window.__ops = []; let seq = 0;
    const DB = window.__db = {
      trips: [{ id: 'T1', name: 'Ryder Cup 2027', tournament_id: 'TT', created_by: 'U', money_flow: 'commissioner', start_date: '2027-03-04', end_date: '2027-03-07', place: 'Austin, TX', cost_per_player: 1500, admins: [], deleted: false, plan_imported: true, categories: null },
        { id: 'T0', name: 'Boys trip 2026', tournament_id: null, created_by: 'U', money_flow: 'commissioner', start_date: '2026-10-01', end_date: '2026-10-03', admins: [], deleted: false, plan_imported: true }],
      trip_members: [{ id: 'a', trip_id: 'T1', user_id: 'U', display_name: 'Tyler OConnor' }, { id: 'b', trip_id: 'T1', user_id: 'K', display_name: 'Kevin Wells' }, { id: 'c', trip_id: 'T1', user_id: null, display_name: 'Hoon Choi' }, { id: 'd', trip_id: 'T1', user_id: 'G', display_name: 'Gregory Jackson' },
        { id: 'a0', trip_id: 'T0', user_id: 'U', display_name: 'Tyler OConnor' }, { id: 'b0', trip_id: 'T0', user_id: 'K', display_name: 'Kevin Wells' }],
      trip_expenses: [{ id: 'eS', trip_id: 'T1', kind: 'expense', amount_cents: 120000, title: 'Lake house', category: 'Housing', day: 'before', paid_by: 'a', split_type: 'nights', split: { amounts: { a: 50000, b: 23334, c: 23333, d: 23333 }, stay: 'S1' }, created_by: 'U', created_at: '2026-12-19T10:00:00Z' },
        { id: 'eF', trip_id: 'T1', kind: 'expense', amount_cents: 40000, title: 'Green fees', category: 'Course fee', day: '1', paid_by: 'b', split_type: 'equal', split: { members: ['a', 'b', 'c', 'd'] }, created_by: 'K', created_at: '2026-12-19T11:00:00Z' },
        { id: 'e0', trip_id: 'T0', kind: 'expense', amount_cents: 30000, title: 'Cabin', category: 'Housing', paid_by: 'a0', split_type: 'equal', split: { members: ['a0', 'b0'] }, created_by: 'U', created_at: '2026-09-19T11:00:00Z' }],
      trip_payments: [{ id: 'p1', trip_id: 'T1', member_id: 'b', amount_cents: 30000, method: 'cash', paid_on: '2026-12-10', status: 'confirmed' }],
      trip_stays: [{ id: 'S1', trip_id: 'T1', name: 'Lake house', address: '1 Lake Rd, Austin TX', check_in: '2027-03-04', check_out: '2027-03-07', cost_cents: 120000, paid_by: 'a', everyone_every_night: true, who_stayed: {}, adjustments: [{ member: 'a', label: 'King room', amount_cents: 20000 }], door_code: '4512', rooms: 'King: Tyler\nBunk: Kevin, Hoon, Gregory', expense_id: 'eS', created_at: '2026-12-19T10:00:00Z' }],
      trip_plan_items: [{ id: 'i1', trip_id: 'T1', day: '1', time: '19:00', kind: 'food', title: 'Dinner at Salt Lick', detail: 'Bring cash', link: 'saltlickbbq.com', data: {}, created_by: 'K' },
        { id: 'v1', trip_id: 'T1', day: '1', time: '07:15', kind: 'car', title: 'Van 1', data: { driver: 'a', riders: ['b'], dir: 'to' }, created_by: 'U' },
        { id: 'v2', trip_id: 'T1', day: '1', time: '14:30', kind: 'car', title: 'Van 2', data: { driver: 'd', riders: ['a', 'c'], dir: 'from' }, created_by: 'U' },
        { id: 'f1', trip_id: 'T1', day: '1', time: '11:40', kind: 'flight', title: 'AA 1234', detail: 'From DFW', data: { who: ['c'] }, created_by: 'U' }],
      tournaments: [{ id: 'TT', name: 'Ryder Cup 2027', commissioner_id: 'U', settings: {} }], tournament_players: [], trip_guest_links: []
    };
    const mk = (t) => { const st = { t: t, op: 'select', vals: null, f: [], single: false };
      const o = { select: () => o, order: () => o, limit: () => o, is: () => o, eq: (k, v) => { st.f.push([k, v]); return o; }, in: () => o, single: () => { st.single = true; return o; },
        insert: v => { st.op = 'insert'; st.vals = v; return o; }, update: v => { st.op = 'update'; st.vals = v; return o; }, delete: () => { st.op = 'delete'; return o; },
        then: (r, j) => Promise.resolve(run(st)).then(r, j) }; return o; };
    const run = st => { const tb = DB[st.t] = DB[st.t] || []; const match = x => st.f.every(([k, v]) => x[k] === v);
      if (st.op !== 'select') __ops.push([st.op, st.t, JSON.parse(JSON.stringify(st.vals || null)), st.f.slice()]);
      if (st.op === 'insert') { const arr = (Array.isArray(st.vals) ? st.vals : [st.vals]).map(v => Object.assign({ id: 'N' + (++seq), created_at: new Date(Date.now() + seq).toISOString() }, v)); arr.forEach(x => tb.push(x)); return { data: st.single ? arr[0] : arr, error: null }; }
      if (st.op === 'update') { const hit = tb.filter(match); hit.forEach(x => Object.assign(x, st.vals)); return { data: hit.map(x => ({ id: x.id })), error: null }; }
      if (st.op === 'delete') { const hit = tb.filter(match); DB[st.t] = tb.filter(x => !match(x)); return { data: hit.map(x => ({ id: x.id })), error: null }; }
      const rows = tb.filter(match); return { data: st.single ? rows[0] : rows, error: null }; };
    supa = { rpc: async (nm, a) => { __ops.push(['rpc', nm, a]);
        if (nm === 'trip_tee_times') return { data: [{ day: 1, date: '2027-03-04', course: 'Barton Creek Fazio', groups: [{ n: 1, time: '08:00', players: [{ name: 'Kevin Wells', uid: 'K' }, { name: 'Hoon Choi' }] }, { n: 2, time: '08:10', players: [{ name: 'Tyler OConnor', uid: 'U' }, { name: 'Gregory Jackson', uid: 'G' }] }] }], error: null };
        return { data: 0, error: null }; },
      from: mk, storage: { from: () => ({ remove: async () => ({}) }) } };
    supaReady = true; BG_TRIPS.list = null; BG_TRIPS.at = 0;
    window.uiConfirm = async () => true;
  });
  await p.evaluate(() => bgTxLoad(true));
  const noSide = async (lbl) => { const w = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { sw: s.scrollWidth, cw: s.clientWidth, doc: document.documentElement.scrollWidth }; }); ok(w.sw <= w.cw + 1 && w.doc <= 391, lbl + ': nothing runs off the side', w); };

  // 1) the trip opens on Expenses with three tabs; the stay's Housing shows as a Lodging expense
  await p.evaluate(() => bgTxOpen('T1')); await p.waitForTimeout(300);
  let X = await p.evaluate(() => ({ tabs: Array.from(document.querySelectorAll('.bgtx-tab')).map(x => x.textContent + (x.classList.contains('is-on') ? '*' : '')), txt: document.querySelector('.bgtrip-sheet').innerText }));
  ok(X.tabs.join() === 'Expenses*,Trip plan,Summary', 'upcoming trip opens on Expenses, 3 tabs', X.tabs);
  ok(/Lake house[\s\S]*Lodging/.test(X.txt), 'stay expense tagged Lodging', X.txt.slice(0, 900));
  ok(!/Estimate until/.test(X.txt), 'a stay ends the cost-per-player estimate', 0);

  // 2) Trip plan
  await p.click('.bgtx-tab[data-tab="plan"]'); await p.waitForTimeout(600);
  X = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { txt: s.innerText, day1: (s.querySelectorAll('.bgtx-day')[0] || {}).innerText, dir: (s.querySelector('.bgtx-dir') || {}).href, door: (s.querySelector('.bgtx-door') || {}).innerText, rides: (s.querySelector('.bgtx-rides') || {}).innerText, mine: !!s.querySelector('.bgtx-item.is-mine') }; });
  ok(/Lake house/.test(X.txt) && /Thu, Mar 4 → Sun, Mar 7 · 3 nights|3 nights/.test(X.txt), 'stays card: name + nights', X.txt.slice(0, 400));
  ok(/4 stayed · from \$233\.3\d to \$500/.test(X.txt), 'stays card: N stayed · from/to (king room)', X.txt.slice(0, 500));
  ok(/maps|google/.test(X.dir || '') && /4512/.test(X.door || ''), 'directions + door code', [X.dir, X.door]);
  ok(/Barton Creek Fazio/.test(X.day1) && /2 groups · first tee 8:00/.test(X.day1) && /8:10 AM[\s\S]*Tyler/.test(X.day1), 'Day 1: tee times pulled from the tourney, my group shown', X.day1);
  ok(/Check in · Lake house/.test(X.day1) && /Dinner at Salt Lick/.test(X.day1) && /Van 1 · to the course/.test(X.day1) && /Van 2 · back from the course/.test(X.day1), 'Day 1: check in, dinner, vans', X.day1);
  ok(X.mine, 'my van is highlighted', 0);
  ok(/Van 1\s+Leaves\s+7:15 AM/.test(X.rides) && /Van 2\s+Returns\s+2:30 PM/.test(X.rides) && /Driver\s+Hoon C\s+Tyler O/.test(X.rides) && /* v2345 ride tiles: Leaves / Returns, the driver, then the riders */ /(Flight|Arriving) · AA 1234/.test(X.rides) && /Lands Day 1/.test(X.rides), 'Rides card: vans to / from with times + riders, flying in', X.rides);
  ok(/Check out · Lake house/.test(await p.evaluate(() => document.querySelectorAll('.bgtx-day')[3].innerText)), 'Day 4: check out', 0);
  await noSide('plan'); await p.screenshot({ path: SHOT + '/v2308_plan.png', fullPage: false });
  await p.evaluate(() => document.querySelector('.bgtx-rides').scrollIntoView()); await p.waitForTimeout(100); await p.screenshot({ path: SHOT + '/v2308_rides.png' });

  // 3) Lodging + Housing per player
  await p.click('.bgtx-lodg'); await p.waitForTimeout(300);
  X = await p.evaluate(() => Array.from(document.querySelectorAll('.bgtx-tbl .bgtx-tr:not(.bgtx-th)')).map(r => r.innerText.replace(/\s+/g, ' ')));
  ok(X.length === 4 && X.some(r => /Tyler.* 3 \$500/.test(r)) && X.some(r => /Kevin.* 3 \$233\.3\d/.test(r))   /* v2327: alphabetical */, 'Housing per player: nights + $', X);
  await noSide('lodging'); await p.screenshot({ path: SHOT + '/v2308_lodging.png' });

  // 4) stay editor: Gregory misses a night, Kevin cheaper room, save -> stay + its Housing expense follow
  await p.click('.bgtx-stay.is-tap'); await p.waitForTimeout(300);
  await p.click('#bgts-every'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelectorAll('.bgtx-night').length) === 3, 'switch off: one row per night', 0);
  await p.click('.bgts-nm[data-n="2027-03-06"][data-m="d"]'); await p.waitForTimeout(200);
  ok(!(await p.$('.bgts-amb')) && !!(await p.$('.bgts-aopen')), 'v2330: no player list until + Add an extra charge', 0);
  await p.click('.bgts-aopen'); await p.waitForTimeout(250);
  ok((await p.$$('.bgtx-xc-num')).length === 3, 'v2330: three numbered steps (Who / What for / How much)', 0);
  await p.click('.bgts-amb[data-m="b"]'); await p.waitForTimeout(200); await p.fill('#bgts-albl', 'Couch'); await p.evaluate(() => document.querySelector('.bgtx-xc').scrollIntoView({ block: 'start' })); await p.screenshot({ path: SHOT + '/v2330_extra_open.png' }); await p.click('.bgts-adir[data-d="less"]'); await p.waitForTimeout(200); await p.fill('#bgts-aamt', '50'); await p.click('.bgts-aadd'); await p.waitForTimeout(200);
  { const rows = await p.$$eval('.bgtx-xc-row', r => r.map(x => x.textContent)); ok(rows.some(t => /Couch/.test(t) && /\u2212\$50/.test(t)) && !(await p.$('.bgts-amb')), 'v2330: the charge shows as a tile and the box closes', rows); }
  const live = await p.textContent('#bgts-live');
  ok(/4 stayed · from/.test(live), 'live line updates', live);
  await noSide('stay editor'); await p.evaluate(() => document.querySelector('.bgtx-xc').scrollIntoView({ block: 'start' })); await p.screenshot({ path: SHOT + '/v2308_stay.png', fullPage: false });
  await p.click('.bgts-save'); await p.waitForTimeout(700);
  X = await p.evaluate(() => ({ st: __db.trip_stays[0], ex: __db.trip_expenses.find(e => e.id === 'eS') }));
  const sum = o => Object.values(o).reduce((a, x) => a + x, 0);
  ok(X.st.everyone_every_night === false && X.st.who_stayed['2027-03-06'].slice().sort().join() === 'a,b,c' && X.st.adjustments.length === 2, 'stay saved: who stayed per night + adjustments', X.st);
  ok(X.ex.split_type === 'nights' && sum(X.ex.split.amounts) === 120000 && X.ex.split.stay === 'S1' && X.ex.amounts === undefined && X.ex.split.amounts.d < X.ex.split.amounts.c, 'Housing expense re-split by nights, total kept', X.ex.split);

  // 5) stay expense opens the stay (not the plain expense editor)
  await p.evaluate(() => bgTxExpView('T1', 'eS')); await p.waitForTimeout(200);
  ok(!!(await p.$('#bgts-name')), 'tapping the stay\u2019s Housing expense opens the stay', 0);

  // 6) + Van or car: next number, To the course default, same riders ride back -> 2 rows
  await p.evaluate(() => bgTxPlan('T1')); await p.waitForTimeout(200);
  await p.evaluate(() => bgTxItemEdit('T1', null, 'car'));   // v2311: vans are added from Vehicles & riders; the single-van editor is still reachable await p.waitForTimeout(200);
  X = await p.evaluate(() => ({ t: document.querySelector('#bgti-title').value, dir: (document.querySelector('.bgti-dir.is-on') || {}).textContent }));
  ok(X.t === 'Van 3' && X.dir === 'To the course', 'new van: Van 3, To the course', X);
  await p.fill('#bgti-time', '06:50'); await p.click('.bgti-drv[data-m="b"]'); await p.waitForTimeout(150); await p.click('.bgti-rid[data-m="d"]'); await p.waitForTimeout(150);
  await p.click('#bgti-back'); await p.waitForTimeout(200); await p.fill('#bgti-btime', '15:00');
  await noSide('van editor'); await p.screenshot({ path: SHOT + '/v2308_van.png', fullPage: false });
  await p.click('.bgti-save'); await p.waitForTimeout(600);
  X = await p.evaluate(() => __db.trip_plan_items.filter(x => x.title === 'Van 3').map(x => [x.time, x.data.dir, x.data.driver, x.data.riders.join()]));
  ok(X.length === 2 && X[0].join() === '06:50,to,b,d' && X[1].join() === '15:00,from,b,d', 'van to the course + the ride back saved', X);

  // 7) Add expense: By nights stayed
  await p.evaluate(() => bgTxExpEdit('T1', null, {})); await p.waitForTimeout(200);
  ok(!!(await p.$('.bgtx-sp[data-s="nights"]')), 'Add expense offers By nights stayed', 0);
  await p.fill('#bgtx-amt', '110'); await p.fill('#bgtx-title', 'Groceries'); await p.click('.bgtx-cp[data-c="Food"]'); await p.waitForTimeout(150); await p.click('.bgtx-sp[data-s="nights"]'); await p.waitForTimeout(150);
  ok(/11 nights in all/.test(await p.textContent('#bgtx-live')), 'live: nights in all', await p.textContent('#bgtx-live'));
  await p.click('.bgtx-esave'); await p.waitForTimeout(600);
  X = await p.evaluate(() => __db.trip_expenses.find(e => e.title === 'Groceries'));
  ok(X && X.split_type === 'nights' && sum(X.split.amounts) === 11000 && X.split.amounts.d === 2000, 'nights expense: Gregory 2 of 11 nights', X && X.split);

  // 8) Summary
  await p.evaluate(() => bgTxOpen('T1', 'sum')); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ txt: document.querySelector('.bgtrip-sheet').innerText, rows: document.querySelectorAll('.bgtx-tbl4 .bgtx-tr:not(.bgtx-th)').length, bars: document.querySelectorAll('.bgtx-cbar').length, body: bgTxSumTextBody(_bgTxData('T1')) }));
  ok(/Total\s*\$1,710/.test(X.txt) && /Collected\s*\$300/.test(X.txt), 'summary totals', X.txt.slice(0, 300));
  ok(X.rows === 4 && X.bars === 3, 'summary: 4 players, 3 category bars', [X.rows, X.bars]);
  ok(/Text it/.test(X.txt) && /Save picture/.test(X.txt) && /Print \/ PDF/.test(X.txt) && /Copy this trip for next year/.test(X.txt), 'summary actions', 0);
  ok(/^Ryder Cup 2027 — trip summary/.test(X.body) && /Total \$1,710 · Collected \$300/.test(X.body) && /Kevin Wells: /.test(X.body), 'Text it body', X.body);
  const cv = await p.evaluate(async () => { const c = await _bgTxSumCanvas(_bgTxData('T1')); let n = 0; try { n = c.toDataURL('image/png').length; } catch (e) { n = 99999; /* file:// taints the icons; fine on the app's own origin */ } return [c.width, c.height, n]; });
  ok(cv[0] === 1080 && cv[1] > 900 && cv[2] > 20000, 'Save picture draws', cv);
  await noSide('summary'); await p.screenshot({ path: SHOT + '/v2308_summary.png', fullPage: false });
  const pic = await p.evaluate(async () => { try { return (await _bgTxSumCanvas(_bgTxData('T1'))).toDataURL('image/png'); } catch (e) { return ''; } });
  if (pic) require('fs').writeFileSync(SHOT + '/v2308_summary_picture.png', Buffer.from(pic.split(',')[1], 'base64'));

  // 9) Copy for next year
  await p.click('.bgtx-copy'); await p.waitForTimeout(900);
  X = await p.evaluate(() => { const t = __db.trips.find(x => x.name === 'Ryder Cup 2028'); return t && { t, mem: __db.trip_members.filter(m => m.trip_id === t.id).length, st: __db.trip_stays.filter(s => s.trip_id === t.id), it: __db.trip_plan_items.filter(s => s.trip_id === t.id).map(x => x.kind), pays: __db.trip_payments.filter(x => x.trip_id === t.id).length, ex: __db.trip_expenses.filter(x => x.trip_id === t.id).length }; });
  ok(X && X.t.start_date === '2028-03-02' && X.t.end_date === '2028-03-05' && !X.t.tournament_id, 'copy: 52 weeks on (Thu-Sun), plain trip', X && X.t);
  ok(X && X.mem === 4 && X.st.length === 1 && !X.st[0].cost_cents && !X.st[0].door_code && X.st[0].check_in === '2028-03-02' && X.it.join() === 'food' && X.pays === 0 && X.ex === 0, 'copy: people, stay (no price/code), plan skeleton, nothing paid', X);

  // 10) ended trip opens on Summary; non-admin view
  await p.evaluate(() => { delete BG_TRIPS.tab.T0; bgTxOpen('T0'); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelector('.bgtx-tab.is-on').dataset.tab) === 'sum' && /Trip over/.test(await p.evaluate(() => document.querySelector('.bgtrip-sheet').innerText)), 'ended trip opens on its summary', 0);
  await p.evaluate(() => { _authUser = { id: 'K' }; bgTxPlan('T1'); }); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ add: !!document.querySelector('.bgtx-addstay'), tapStay: !!document.querySelector('.bgtx-stay.is-tap'), item: !!document.querySelector('.bgtx-additem'), din: !!document.querySelector('.bgtx-item.is-tap[data-item="i1"]'), van: !!document.querySelector('.bgtx-ride.is-tap[data-item="v1"]') }));
  ok(!X.add && !X.tapStay && !X.item && X.din && !X.van, 'player: sees stays, cannot add to the plan (commissioners only since v2335), edits only his own items', X);

  // 11) Home tile: Expenses + Trip plan buttons
  await p.evaluate(() => { _authUser = { id: 'K' }; let h = document.getElementById('home-trips-tile'); if (!h) { h = document.createElement('div'); h.id = 'home-trips-tile'; document.body.appendChild(h); } bgTxClose(); return bgTxHomeTile(); }); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#home-trips-tile .bgtrip-open').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#bgtrip-ov .bgtx-tab[data-tab="plan"]').click()); await p.waitForTimeout(300);   /* v2360: the card opens the trip */ 
  ok(await p.evaluate(() => (document.querySelector('.bgtx-tab.is-on') || {}).dataset.tab) === 'plan', 'Home tile Trip plan button opens the plan', 0);

  ok(!errs.length, 'no page errors', errs);
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
