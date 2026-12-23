// qa/qa_v2321_drivers.js -- v2321 tap a van's driver to change him for the whole trip; drivers are never riders (Tyler 12/20)
// vans to / from the course, summary (text / picture / PDF), copy for next year. Mock DB, phone size, dark.
//   node qa/qa_v2310_build5a.js golf-app.html [shotdir]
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
      const o = { select: () => o, order: () => o, limit: () => o, is: () => o, eq: (k, v) => { st.f.push([k, v]); return o; }, in: () => o, single: () => { st.single = true; return o; }, maybeSingle: () => { st.single = true; return o; },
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
      from: mk, storage: { from: () => ({ remove: async () => ({}), upload: async (path) => { __ops.push(['upload', path]); return { data: { path }, error: null }; }, createSignedUrl: async () => ({ data: { signedUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' } }) }) } };
    supaReady = true; BG_TRIPS.list = null; BG_TRIPS.at = 0;
    window.uiConfirm = async () => true;
  });

  await p.evaluate(() => bgTxLoad(true));
  // 1) van editor: the day's groups as tiles; tapping one fills the riders; nickname saves
  await p.evaluate(() => bgTxOpen('T1', 'plan')); await p.waitForTimeout(400);
  await p.evaluate(() => bgTxOpen('T1', 'plan')); await p.waitForTimeout(500);
  let X = await p.evaluate(() => ({ rides: !!document.querySelector('.bgtx-rides'), addcar: !!document.querySelector('.bgtx-addcar') }));
  ok(X.rides && !X.addcar, 'plan: Vehicles & riders button (no loose + Van or car)', X);
  await p.click('button.bgtx-rides'); await p.waitForTimeout(500);
  X = await p.evaluate(() => ({ fleet: !!document.querySelector('.bgtx-fleet'), n: document.querySelectorAll('.bgfl-v').length, q: (document.querySelector('.bgfl-count') || {}).innerText }));
  ok(X.fleet && X.n === 1 && /How many vehicles/.test(X.q), 'no vehicles yet -> starts with how many vehicles', X);
  await p.click('.bgfl-plus'); await p.waitForTimeout(150);
  await p.locator('.bgfl-v').nth(1).locator('.bgfl-t[data-t="car"]').click();
  X = await p.evaluate(() => _bgTxFl.list.map(v => [v.name, v.type, v.seats]));
  ok(X.length === 2 && X[1][1] === 'car' && X[1][2] === 4 && X[1][0] === 'Car 2', 'second vehicle as a car: 4 seats, named Car 2', X);
  // v2321: the driver is picked from player bubbles, not a dropdown
  await p.locator('.bgfl-v').nth(0).locator('.bgdp-cur').click(); await p.waitForTimeout(200);
  await p.click('#bgrd-drvpick .bgdp-p[data-m="a"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: SHOT + '/v2311_fleet.png' });
  await p.click('.bgfl-save'); await p.waitForTimeout(700);
  X = await p.evaluate(() => ({ trip: window.__db.trips.find(t => t.id === 'T1').vehicles, rides: !!document.querySelector('.bgtx-rides'), tiles: document.querySelectorAll('.bgrd-v:not(.bgrd-left)').length, ppl: Array.from(document.querySelectorAll('.bgrd-v')).map(v => Array.from(v.querySelectorAll('.bgrd-p')).map(s => s.lastElementChild.textContent)) }));
  ok(Array.isArray(X.trip) && X.trip.length === 2 && X.trip[0].driver === 'a', 'vehicles saved on the trip', X.trip);
  ok(X.rides && X.tiles === 2, 'then the riders board: a tile per vehicle', X);
  const all = [].concat.apply([], X.ppl);
  ok(all.length === 3 && X.ppl[0].length === 3, 'auto-filled by tee time: both groups fit van 1 (driver Tyler not a rider)', X.ppl);
  X = await p.evaluate(() => ({ leave: _bgTxRd.leave, backs: _bgTxRd.backs }));
  ok(Object.values(X.leave)[0] === '07:00' && Object.values(X.backs)[0] === '13:00', 'leave = first tee - 60 min, back = leave + 6 h', X);
  await p.screenshot({ path: SHOT + '/v2311_rides.png', fullPage: false });
  // move Hoon to the car
  await p.click('.bgrd-p[data-m="c"]'); await p.waitForTimeout(250);
  await p.click('#bgrd-pick .bg-tn-pk[data-v="' + (await p.evaluate(() => _bgTxFleet(_bgTxData('T1'))[1].id)) + '"]'); await p.waitForTimeout(300);
  X = await p.evaluate(() => { const f = _bgTxFleet(_bgTxData('T1')); return [ _bgTxRd.veh[f[0].id], _bgTxRd.veh[f[1].id] ]; });
  ok(X[1].indexOf('c') >= 0 && X[0].indexOf('c') < 0, 'tap a bubble -> moves to another vehicle', X);
  await p.click('.bgrd-save'); await p.waitForTimeout(900);
  X = await p.evaluate(() => window.__db.trip_plan_items.filter(x => x.kind === 'car' && x.data && x.data.vehicle).map(x => [x.title, x.data.dir, x.time, x.data.riders.join(','), (x.data.groups || []).join(',')]));
  ok(X.length === 4 && X.filter(r => r[1] === 'from').length === 2, 'save writes to + back for each vehicle', X);
  ok(X.some(r => r[1] === 'to' && r[3] === 'c' && r[4] === '1') && X.some(r => r[1] === 'from' && r[2] === '13:00'), 'riders, groups and the ride-back time are saved', X);
  // reopen: loads what was saved (no auto-fill)
  await p.evaluate(() => bgTxRides('T1', '1')); await p.waitForTimeout(500);
  X = await p.evaluate(() => { const f = _bgTxFleet(_bgTxData('T1')); return { saved: _bgTxRd.saved, car: _bgTxRd.veh[f[1].id] }; });
  ok(X.saved && X.car.join(',') === 'c', 'reopening a day shows the saved riders', X);
  // save again updates (no duplicates)
  await p.click('.bgrd-save'); await p.waitForTimeout(900);
  X = await p.evaluate(() => window.__db.trip_plan_items.filter(x => x.kind === 'car' && x.data && x.data.vehicle).length);
  ok(X === 4, 'saving again updates the same rides', X);
  // day 2 starts from the same vehicles
  await p.evaluate(() => bgTxRides('T1', '2', 'golf')); await p.waitForTimeout(500);
  X = await p.evaluate(() => ({ tiles: document.querySelectorAll('.bgrd-v:not(.bgrd-left)').length, saved: _bgTxRd.saved }));
  ok(X.tiles === 2 && !X.saved, 'another day reuses the vehicles', X);

  // ---- outings: dinner (from golf), night out (own list), airport (from flights) ----
  await p.evaluate(() => bgTxRides('T1', '1', 'dinner')); await p.waitForTimeout(500);
  X = await p.evaluate(() => { const f = _bgTxFleet(_bgTxData('T1')); return { tabs: document.querySelectorAll('.bgrd-out').length, car: _bgTxRd.veh[f[1].id].join(','), venue: !!document.querySelector('#bgrd-venue'), lv: _bgTxRd.leave[f[0].id], bk: _bgTxRd.backs[f[0].id] }; });
  ok(X.tabs === 6 && X.car === 'c' && X.venue && X.lv === '18:30' && X.bk === '00:30', 'dinner starts from the golf riders, with a venue box, back 6 h later', X);
  await p.fill('#bgrd-venue', 'Salt Lick'); await p.click('.bgrd-save'); await p.waitForTimeout(900);
  X = await p.evaluate(() => window.__db.trip_plan_items.filter(x => x.kind === 'car' && x.data && x.data.outing === 'dinner').map(x => [x.data.dir, x.data.venue]));
  ok(X.length === 4 && X.every(r => r[1] === 'Salt Lick'), 'dinner rides saved with the venue', X);
  await p.evaluate(() => bgTxRides('T1', '1', 'night')); await p.waitForTimeout(500);
  X = await p.evaluate(() => Object.values(_bgTxRd.veh).reduce((a, b) => a + b.length, 0));
  ok(X === 0, 'night out starts with its own empty van list', X);
  await p.click('.bgrd-auto'); await p.waitForTimeout(200);
  X = await p.evaluate(() => Object.values(_bgTxRd.veh).reduce((a, b) => a + b.length, 0));
  ok(X === 3, 'Fill everyone puts the riders in (driver not counted)', X);
  // flights: arriving / leaving, airline, several people, track button
  await p.evaluate(() => bgTxItemEdit('T1', null, 'flight')); await p.waitForTimeout(500);
  X = await p.evaluate(() => ({ fd: document.querySelectorAll('.bgti-fd').length, notes: !!document.querySelector('#bgti-detail'), bub: document.querySelectorAll('.bgti-who .bg-ss-av').length }));
  ok(X.fd === 2 && !X.notes && X.bub >= 4, 'flight editor: arriving/leaving, no notes, player bubbles', X);
  await p.fill('#bgti-air', 'American'); await p.fill('#bgti-title', '1234'); await p.fill('#bgti-time', '13:00');
  await p.click('.bgti-who[data-m="b"]'); await p.waitForTimeout(150); await p.click('.bgti-who[data-m="d"]'); await p.waitForTimeout(150);
  await p.click('.bgti-save:not(.bgti-more)'); await p.waitForTimeout(900);
  X = await p.evaluate(() => { const f = window.__db.trip_plan_items.filter(x => x.kind === 'flight').pop(); return { who: f.data.who, fdir: f.data.fdir, air: f.data.airline, url: _bgTxFlightUrl(f) }; });
  ok(X.who.length === 3 && X.fdir === 'in' && X.air === 'American' && /AA1234/.test(X.url), 'one flight, several people, Google flight status link', X);
  X = await p.evaluate(() => Array.from(document.querySelectorAll('.bgtx-track')).map(a => a.href));
  ok(X.some(u => /google\.com\/search\?q=AA1234/.test(u)), 'plan shows Track flight', X);
  await p.evaluate(() => bgTxRides('T1', '1', 'airport')); await p.waitForTimeout(500);
  X = await p.evaluate(() => _bgTxRd.runs.map(r => [r.time, r.riders.join(','), r.flights.length]));
  ok(X.length === 2 && X[0][0] === '12:00' && X[1][0] === '13:20', 'airport pickups built from the flights (an hour apart = two runs, 20 min after landing)', X);
  await p.screenshot({ path: SHOT + '/v2311_airport.png' });
  await p.click('.bgrd-save'); await p.waitForTimeout(900);
  X = await p.evaluate(() => window.__db.trip_plan_items.filter(x => x.kind === 'car' && x.data && x.data.outing === 'airport').length);
  ok(X === 2, 'airport runs saved', X);
  // 320 px: no sideways scroll
  await p.setViewportSize({ width: 320, height: 700 }); await p.waitForTimeout(300);
  X = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return [s.scrollWidth, s.clientWidth]; });
  ok(X[0] <= X[1] + 1, '320 px fits', X);
  await p.screenshot({ path: SHOT + '/v2311_rides_320.png' });

  // ===== v2321 =====
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => bgTxRides('T1', '1', 'golf')); await p.waitForTimeout(500);
  X = await p.evaluate(() => Array.from(document.querySelectorAll('.bgrd-v:not(.bgrd-left) .bgrd-drv')).map(d => [d.classList.contains('is-tap'), d.getAttribute('role'), (d.querySelector('.bgrd-chg') || {}).textContent]));
  ok(X.length === 2 && X.every(x => x[0] && x[1] === 'button') && X[0][2] === 'Change' && X[1][2] === 'Pick', 'v2321 each van has a tappable driver line (Change / Pick)', X);
  // put Kevin (b) as a rider in van 1 and save, then make Kevin the van 1 driver
  const F = await p.evaluate(() => _bgTxFleet(_bgTxData('T1')).map(v => v.id));
  await p.evaluate(([v0, v1]) => { _bgTxRd.veh[v0] = ['b', 'c']; _bgTxRd.veh[v1] = ['d']; _bgTxRd.dirty = true; _bgTxRidesPaint(); }, F); await p.waitForTimeout(200);
  await p.click('.bgrd-save'); await p.waitForTimeout(800);
  await p.evaluate(() => bgTxRides('T1', '1', 'golf')); await p.waitForTimeout(500);
  await p.locator('.bgrd-v[data-v="' + F[0] + '"] .bgrd-drv').click(); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ open: !!document.getElementById('bgrd-drvpick'), on: (document.querySelector('#bgrd-drvpick .bgdp-p.is-on') || {}).dataset && document.querySelector('#bgrd-drvpick .bgdp-p.is-on').dataset.m, n: document.querySelectorAll('#bgrd-drvpick .bgdp-p').length, none: !!document.querySelector('#bgrd-drvpick .bgdp-none') }));
  ok(X.open && X.on === 'a' && X.n === 4 && X.none, 'v2321 tap the driver: bubbles of everyone, current driver lit, No driver', X);
  await p.screenshot({ path: SHOT + '/v2321_drvpick.png' });
  await p.click('#bgrd-drvpick .bgdp-p[data-m="b"]'); await p.waitForTimeout(900);
  X = await p.evaluate(([v0, v1]) => ({ fleet: window.__db.trips.find(t => t.id === 'T1').vehicles.map(v => v.driver), v0: _bgTxRd.veh[v0], v1: _bgTxRd.veh[v1],
    saved: window.__db.trip_plan_items.filter(x => x.kind === 'car' && x.data && x.data.vehicle === v0 && x.day === '1' && (x.data.outing || 'golf') === 'golf').map(x => [x.data.dir, x.data.riders]),
    drv: (document.querySelector('.bgrd-v[data-v="' + v0 + '"] .bgrd-drv b') || {}).textContent }), F);
  ok(X.fleet[0] === 'b', 'v2321 new driver saved on the trip', X.fleet);
  ok(X.v0 && X.v0.indexOf('b') < 0 && X.v0.indexOf('a') >= 0 && X.v0.indexOf('c') >= 0, 'v2321 new driver left his seat; old driver rides in the same van', X.v0);
  ok(X.saved.length && X.saved.every(r => r[1].indexOf('b') < 0 && (r[0] === 'from' || r[1].indexOf('a') >= 0)), 'v2321 saved rides fixed too', X.saved);
  ok(/Kevin/.test(X.drv || ''), 'v2321 the van shows the new driver', X.drv);
  // swap: make Hoon (c) drive van 2, then pick Hoon for van 1 -> they swap
  await p.evaluate(async v1 => { await bgTxSetDriver('T1', v1, 'c'); }, F[1]); await p.waitForTimeout(300);
  await p.evaluate(async v0 => { await bgTxSetDriver('T1', v0, 'c'); }, F[0]); await p.waitForTimeout(300);
  X = await p.evaluate(() => window.__db.trips.find(t => t.id === 'T1').vehicles.map(v => v.driver));
  ok(X[0] === 'c' && X[1] === 'b', 'v2321 picking another van\'s driver swaps the two', X);
  // drivers saved as riders (old data) are never counted as riders
  await p.evaluate(v0 => { const it = window.__db.trip_plan_items.find(x => x.kind === 'car' && x.data && x.data.vehicle === v0 && x.day === '1' && x.data.dir !== 'from'); it.data.riders = it.data.riders.concat(['b']); const m = (BG_TRIPS.plan['T1'] || []).find(x => x.id === it.id); if (m) m.data = JSON.parse(JSON.stringify(it.data)); }, F[0]);
  await p.evaluate(() => bgTxRides('T1', '1', 'golf')); await p.waitForTimeout(500);
  X = await p.evaluate(() => { const fl = _bgTxFleet(_bgTxData('T1')); const dr = new Set(fl.map(v => v.driver)); return Object.keys(_bgTxRd.veh).some(k => _bgTxRd.veh[k].some(m => dr.has(m))); });
  ok(X === false, 'v2321 a driver saved as a rider is dropped from the rider list', X);
  // Vehicles screen: driver bubble, no dropdown showing
  await p.evaluate(() => bgTxFleet('T1')); await p.waitForTimeout(400);
  X = await p.evaluate(() => Array.from(document.querySelectorAll('.bgfl-v')).map(r => [!!r.querySelector('.bgdp-cur'), getComputedStyle(r.querySelector('.bgfl-drv')).display]));
  ok(X.length && X.every(x => x[0] && x[1] === 'none'), 'v2321 Vehicles screen: driver bubble, no dropdown', X);
  await p.screenshot({ path: SHOT + '/v2321_fleet.png' });
  await p.setViewportSize({ width: 390, height: 460 }); await p.waitForTimeout(300);   // the v2345 screen fits a full phone, so make it one that has to scroll
  await p.evaluate(() => { document.querySelector('#bgtrip-ov .bdg-sheet').scrollTop = 300; }); await p.waitForTimeout(100);
  X = await p.evaluate(() => document.querySelector('#bgtrip-ov .bdg-sheet').scrollTop);
  await p.evaluate(() => document.querySelectorAll('.bgfl-sp')[1].click()); await p.waitForTimeout(250);
  const X2 = await p.evaluate(() => document.querySelector('#bgtrip-ov .bdg-sheet').scrollTop);
  await p.setViewportSize({ width: 390, height: 844 });
  ok(X > 0 && Math.abs(X2 - X) < 10, 'v2321 Vehicles screen stays put after a tap (no jump to the top)', [X, X2]);
  ok(!errs.length, 'no page errors', errs);
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
