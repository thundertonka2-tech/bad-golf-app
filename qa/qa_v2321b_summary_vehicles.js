// qa/qa_v2321b_summary_vehicles.js -- v2321 Summary totals + buttons readable; remove a vehicle (Tyler 12/20)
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
  await p.evaluate(() => { const t = window.__db.trips.find(x => x.id === 'T1'); t.vehicles = [{ id: 'v1', name: 'Van 1', type: 'van', seats: 8, driver: 'a' }, { id: 'v2', name: 'Van 2', type: 'van', seats: 8, driver: '' }, { id: 'v3', name: 'G-Wagon', type: 'car', seats: 4, driver: '' }];
    window.__db.trip_plan_items.push({ id: 'r3', trip_id: 'T1', day: '1', time: '08:00', kind: 'car', title: 'G-Wagon', data: { vehicle: 'v3', riders: ['b'], dir: 'to', outing: 'golf' }, created_by: 'U' });
    window.__db.trip_expenses.push({ id: 'eBig', trip_id: 'T1', kind: 'expense', amount_cents: 3342500, title: 'Green fees', category: 'Course fee', day: '1', paid_by: 'a', split_type: 'equal', split: { members: ['a', 'b', 'c', 'd'] }, created_by: 'U', created_at: '2026-12-19T12:00:00Z' }); });
  await p.evaluate(() => bgTxLoad(true)); await p.waitForTimeout(400);
  for (const [W, Hh] of [[390, 844], [320, 700]]) {
    await p.setViewportSize({ width: W, height: Hh });
    await p.evaluate(() => bgTxOpen('T1', 'sum')); await p.waitForTimeout(700);
    let X = await p.evaluate(() => { const bs = Array.from(document.querySelectorAll('.bgtx-sumt b')); const acts = Array.from(document.querySelectorAll('.bgtx-sum-acts > .bg-btn'));
      return { cut: bs.map(b => [b.textContent, b.scrollWidth > b.clientWidth + 1]), acts: acts.map(a => { const r = a.getBoundingClientRect(); return [a.textContent, Math.round(r.left), Math.round(r.top), Math.round(r.width), a.scrollWidth > a.clientWidth + 1]; }) }; });
    console.log(W, JSON.stringify(X));
    ok(X.cut.length === 3 && X.cut.every(c => !c[1] && !/\u2026|\.\.\./.test(c[0])), W + ' totals show in full', X.cut);
    ok(X.acts.length === 4 && X.acts.every(a => !a[4]) && X.acts[0][2] === X.acts[1][2] && X.acts[2][2] === X.acts[3][2] && Math.abs(X.acts[0][3] - X.acts[3][3]) < 2, W + ' four summary buttons in a 2 x 2, same size, text fits', X.acts);
    await p.evaluate(() => { const b = document.querySelector('.bgtx-sum-acts'); if (b) b.scrollIntoView({ block: 'center' }); });
    await p.screenshot({ path: SHOT + '/sum_' + W + '.png' });
    await p.evaluate(() => { const b = document.querySelector('.bgtx-sumt'); if (b) b.scrollIntoView({ block: 'center' }); }); await p.screenshot({ path: SHOT + '/sumt_' + W + '.png' });
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => bgTxFleet('T1')); await p.waitForTimeout(400);
  let X = await p.evaluate(() => Array.from(document.querySelectorAll('.bgfl-v')).map(r => !!r.querySelector('.bgfl-del')));
  ok(X.length === 3 && X.every(Boolean), 'every vehicle has an x', X);
  await p.screenshot({ path: SHOT + '/fleet_del.png' });
  await p.locator('.bgfl-v[data-v="v3"] .bgfl-del').click(); await p.waitForTimeout(300);
  X = await p.evaluate(() => _bgTxFl.list.map(v => v.id));
  ok(JSON.stringify(X) === '["v1","v2"]', 'x removes that vehicle (not the last one)', X);
  await p.click('.bgfl-save'); await p.waitForTimeout(900);
  X = await p.evaluate(() => ({ veh: window.__db.trips.find(t => t.id === 'T1').vehicles.map(v => v.id), items: window.__db.trip_plan_items.filter(x => x.data && x.data.vehicle === 'v3').length, rides: !!document.querySelector('.bgtx-rides') }));
  ok(JSON.stringify(X.veh) === '["v1","v2"]' && X.items === 0 && X.rides, 'saved: vehicle gone, its saved rides gone, back on Rides', X);
  await p.evaluate(() => bgTxFleet('T1')); await p.waitForTimeout(300);
  await p.locator('.bgfl-v').nth(0).locator('.bgfl-del').click(); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ n: _bgTxFl.list.length, dis: document.querySelector('.bgfl-del').disabled }));
  ok(X.n === 1 && X.dis, 'the last vehicle cannot be removed', X);
  ok(!errs.length, 'no page errors', errs);
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
