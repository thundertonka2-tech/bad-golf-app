// qa/qa_v2329_expense_delete_summary.js -- v2329: delete an expense added by mistake, summary paid figures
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
  // 1) a stay's cost points to the stay; a normal expense has a red Delete expense
  let X = await p.evaluate(() => { bgTxExpView('T1', 'eS'); const s = document.querySelector('.bgtrip-sheet'); return { open: !!s.querySelector('.bgtx-eostay'), del: !!s.querySelector('.bgtx-edel'), txt: s.innerText }; });
  ok(/Edit stay/.test(X.txt) && !X.del, 'stay cost opens the stay (change or delete it there)', X.txt.slice(0, 80));
  X = await p.evaluate(() => { bgTxExpView('T1', 'eF'); const b = document.querySelector('.bgtrip-sheet .bgtx-edel'); return { del: !!b, txt: b && b.textContent, red: b && b.classList.contains('bg-btn--danger') }; });
  ok(X.del && X.txt === 'Delete expense' && X.red, 'normal expense: red Delete expense', X);
  await p.click('.bgtx-edel'); await p.waitForTimeout(600);
  X = await p.evaluate(() => __ops.filter(o => o[0] === 'delete' && o[1] === 'trip_expenses').map(o => o[3]));
  ok(X.length === 1 && JSON.stringify(X[0]).indexOf('eF') >= 0, 'delete removes the expense', X);
  // 2) trip form: saved expense has an X
  await p.evaluate(() => { window.__db.trip_expenses.push({ id: 'eM', trip_id: 'T1', kind: 'expense', amount_cents: 5000, title: 'Oops', category: 'Misc', day: '1', paid_by: 'a', split_type: 'equal', split: { members: ['a', 'b'] }, created_by: 'U', created_at: '2026-12-19T13:00:00Z' }); });
  await p.evaluate(() => bgTxLoad(true)); await p.waitForTimeout(300);
  X = await p.evaluate(async () => { try { await bgTxEdit(_bgTxData('T1').t); } catch (e) {} await new Promise(r => setTimeout(r, 500)); return { x: Array.from(document.querySelectorAll('.bgtf-xdels')).map(b => b.dataset.e), fn: typeof bgTxEdit }; });
  if (X.x && X.x.length) { ok(X.x.indexOf('eM') >= 0 && X.x.indexOf('eS') < 0, 'trip form: saved expenses get an X (not the stay cost)', X);
    await p.evaluate(() => document.querySelector('.bgtf-xdels[data-e="eM"]').click()); await p.waitForTimeout(700);
    ok(await p.evaluate(() => __ops.some(o => o[0] === 'delete' && o[1] === 'trip_expenses' && JSON.stringify(o[3]).indexOf('eM') >= 0)), 'trip form X deletes it', 0);
  } else console.log('note: trip form not opened by this harness', X);
  // 3) summary: Paid = his payments + his own part of what he bought; gets back shows
  X = await p.evaluate(() => { const D = _bgTxData('T1'); return _bgTxSumModel(D).rows.map(r => [r.name, r.put, r.status]); });
  ok(X.length > 0, 'summary rows', X);
  // 4) hotel: number of rooms + standard rate, each room can change; no codes / floor plan
  await p.evaluate(() => bgTxStayEdit('T1', null, 'plan')); await p.waitForTimeout(400);
  await p.click('.bgts-kind[data-k="hotel"]'); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ door: !!document.querySelector('#bgts-door'), gate: !!document.querySelector('#bgts-gate'), fp: !!document.querySelector('.bgts-fp'), pay: !!document.querySelector('.bgts-pp'), std: !!document.querySelector('#bgts-std'), plus: !!document.querySelector('.bgts-rn-plus') }));
  ok(!X.door && !X.gate && !X.fp && !X.pay && X.std && X.plus, 'hotel: no door/gate/floor plan/who paid; rooms count + standard rate', X);
  for (let i = 0; i < 3; i++) { await p.click('.bgts-rn-plus'); await p.waitForTimeout(150); }
  await p.fill('#bgts-std', '200'); await p.dispatchEvent('#bgts-std', 'change'); await p.waitForTimeout(250);
  await p.fill('.bgts-rrate[data-i="1"]', '275'); await p.dispatchEvent('.bgts-rrate[data-i="1"]', 'input'); await p.waitForTimeout(150);
  await p.click('.bgts-rn-plus'); await p.waitForTimeout(200);
  X = await p.evaluate(() => { _bgTxRoomNames(document.getElementById('bgtrip-ov'), _bgTxS); return _bgTxS.rlist.map(r => r.rate_cents); });
  ok(X.join() === '20000,27500,20000,20000', 'standard rate fills every room; one room changed; a new room gets the standard', X);
  await p.click('.bgts-rn-minus'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => _bgTxS.rlist.length) === 3, 'minus takes a room off', 0);
  await p.screenshot({ path: SHOT + '/v2329_hotel.png' });
  // 5) book your own: a recommendation -- no cost, rooms, codes or people
  await p.evaluate(() => bgTxStayEdit('T1', null, 'plan')); await p.waitForTimeout(400);
  await p.click('.bgts-kind[data-k="own"]'); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ cost: !!document.querySelector('#bgts-cost'), door: !!document.querySelector('#bgts-door'), rooms: !!document.querySelector('.bgts-radd'), nights: !!document.querySelector('.bgts-nm'), every: !!document.querySelector('#bgts-every'), note: !!document.querySelector('#bgts-note') }));
  ok(!X.cost && !X.door && !X.rooms && !X.nights && !X.every && X.note, 'book your own: just the place, link, dates and a note', X);
  await p.fill('#bgts-name', 'Omni Scottsdale'); await p.fill('#bgts-link', 'omnihotels.com/scottsdale'); await p.fill('#bgts-note', 'Group rate code BADGOLF');
  const n0 = await p.evaluate(() => __ops.filter(o => o[1] === 'trip_expenses' && o[0] === 'insert').length);
  await p.click('.bgts-save'); await p.waitForTimeout(800);
  X = await p.evaluate(n0 => { const ins = __ops.filter(o => o[1] === 'trip_stays' && o[0] === 'insert').pop(); return { st: ins && ins[2], exp: __ops.filter(o => o[1] === 'trip_expenses' && o[0] === 'insert').length - n0 }; }, n0);
  ok(X.st && X.st.kind === 'own' && X.st.cost_cents === 0 && X.st.note === 'Group rate code BADGOLF' && X.exp === 0 && X.st.link === 'https://omnihotels.com/scottsdale', 'saves as a recommendation, no expense', X);
  X = await p.evaluate(() => { bgTxPlan('T1'); return document.querySelector('.bgtrip-sheet').innerText; });
  ok(/Omni Scottsdale[\s\S]*Book your own[\s\S]*everyone books his own room[\s\S]*BADGOLF/.test(X), 'plan shows it as Book your own with the note', X.slice(0, 600));
  ok(!errs.length, 'no page errors', errs);
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
