// qa/qa_v2327_trip_bubbles_icons.js -- v2327: trip plan icons, bubbles, listing link, driver, vehicle dropdown, ride kinds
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
  await p.evaluate(() => { window.__db.trips[0].vehicles = [{ id: 'V1', name: 'Van 1', type: 'van', seats: 8, driver: 'a' }, { id: 'V2', name: 'Big bus', type: 'bus', seats: 12, driver: 'd' }]; window.__db.trip_stays[0].link = 'airbnb.com/rooms/123'; });
  await p.evaluate(() => bgTxLoad(true));
  // 1) plan: our icons, View listing, old typed rooms list read as tiles with bubbles, no text block
  await p.evaluate(() => bgTxPlan('T1')); await p.waitForTimeout(700);
  let X = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { pics: Array.from(s.querySelectorAll('img.bgtx-pic')).map(i => i.getAttribute('src').replace(/.*\//, '')), txt: s.innerText, rooms: !!s.querySelector('.bgtx-rooms'), tiles: Array.from(s.querySelectorAll('.bgtx-rtile')).map(t => t.innerText.replace(/\s+/g, ' ')), bub: s.querySelectorAll('.bgtx-rtile .bgtx-bubin .bg-ss-av').length, link: (Array.from(s.querySelectorAll('a.bgtx-dir')).find(a => /listing/.test(a.innerText)) || {}).href }; });
  ok(X.pics.indexOf('cat-housing.webp') >= 0 && X.pics.indexOf('tx-door.webp') >= 0 && X.pics.indexOf('tx-pin.webp') >= 0 && X.pics.indexOf('tx-checkin.webp') >= 0 && X.pics.indexOf('van.webp') >= 0 && X.pics.indexOf('cat-food.webp') >= 0, 'plan uses our icons', X.pics);
  ok(X.link === 'https://airbnb.com/rooms/123', 'View listing link', X.link);
  ok(!X.rooms && X.tiles.length === 2 && /King/.test(X.tiles[0]) && X.bub === 4, 'old rooms text shows as room tiles with bubbles, text block gone', X.tiles);
  await p.screenshot({ path: SHOT + '/v2327_plan.png', fullPage: false });
  // 2) stay editor: link field, no Rooms textarea, nights as bubbles greyed in place, adjustment player bubbles
  await p.evaluate(() => bgTxStayEdit('T1', 'S1', 'plan')); await p.waitForTimeout(400);
  X = await p.evaluate(() => ({ link: (document.querySelector('#bgts-link') || {}).value, ta: !!document.querySelector('#bgts-rooms'), sel: !!document.querySelector('select#bgts-amem'), amb: (document.querySelector('.bgts-aopen').click(), 0) }));
  await p.waitForTimeout(300); X.amb = await p.evaluate(() => document.querySelectorAll('.bgts-amb').length);
  ok(X.link === 'airbnb.com/rooms/123' && !X.ta && !X.sel && X.amb === 4, 'stay editor: link box, no typed rooms, adjustment by bubbles', X);
  await p.click('#bgts-every'); await p.waitForTimeout(300);
  const nb = await p.evaluate(() => Array.from(document.querySelectorAll('.bgtx-night')[0].querySelectorAll('.bgts-nm')).map(b => b.innerText.trim().split('\n').pop()));
  ok(nb.join() === 'Gregory J,Hoon C,Kevin W,Tyler O', 'night bubbles alphabetical', nb);
  await p.evaluate(() => document.querySelectorAll('.bgtx-night')[0].querySelector('.bgts-nm[data-m="b"]').click()); await p.waitForTimeout(300);
  X = await p.evaluate(() => { const b = document.querySelectorAll('.bgtx-night')[0].querySelector('.bgts-nm[data-m="b"]'); return { on: b.classList.contains('is-on'), op: getComputedStyle(b).opacity, idx: Array.from(b.parentNode.children).indexOf(b), av: !!b.querySelector('.bg-ss-av') }; });
  ok(!X.on && +X.op < 0.5 && X.idx === 2 && X.av, 'missed night: bubble greys out in place', X);
  await p.screenshot({ path: SHOT + '/v2327_stay.png' });
  await p.fill('#bgts-link', 'vrbo.com/999'); await p.click('.bgts-save'); await p.waitForTimeout(600);
  X = await p.evaluate(() => { const u = __ops.filter(o => o[0] === 'update' && o[1] === 'trip_stays').pop(); return u ? u[2] : null; });
  ok(X && X.link === 'https://vrbo.com/999' && X.rooms === null && X.rooms_list.length === 2, 'stay saves link, rooms text cleared, tiles kept', X);
  // 3) van editor: vehicle dropdown, one driver + Change driver, named ride kinds
  await p.evaluate(() => { const it = window.__db.trip_plan_items.find(x => x.id === 'v1'); bgTxItemEdit('T1', it); }); await p.waitForTimeout(500);
  X = await p.evaluate(() => ({ sel: Array.from(document.querySelectorAll('#bgti-veh option')).map(o => o.textContent), kinds: Array.from(document.querySelectorAll('.bgti-dir')).map(b => b.innerText.trim()), drv: document.querySelectorAll('.bgti-drv').length, one: (document.querySelector('.bgtx-drvone') || {}).innerText }));
  ok(X.sel.length === 2 && /Van 1 · Van · 8 seats/.test(X.sel[0]), 'vehicle dropdown lists the trip vehicles', X.sel);
  ok(X.kinds.indexOf('Other ride') < 0 && X.kinds.indexOf('To dinner') >= 0 && X.kinds.indexOf('Airport pickup') >= 0, 'named ride kinds, no Other ride', X.kinds);
  ok(X.drv === 0 && /Tyler/.test(X.one || ''), 'one driver shown', X);
  await p.click('.bgti-drvchg'); await p.waitForTimeout(250);
  await p.click('.bgti-drv[data-m="b"]'); await p.waitForTimeout(250);
  X = await p.evaluate(() => ({ d: _bgTxI.driver, r: _bgTxI.riders.slice(), pick: document.querySelectorAll('.bgti-drv').length }));
  ok(X.d === 'b' && X.r.indexOf('a') >= 0 && X.r.indexOf('b') < 0 && X.pick === 0, 'change driver: old driver takes a seat, picker closes', X);
  await p.selectOption('#bgti-veh', 'V2'); await p.waitForTimeout(250);
  await p.click('.bgti-dir[data-d="dinner:to"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: SHOT + '/v2327_van.png' });
  await p.click('.bgti-save:not(.bgti-more)'); await p.waitForTimeout(500);
  X = await p.evaluate(() => { const u = __ops.filter(o => o[0] === 'update' && o[1] === 'trip_plan_items').pop(); return u ? { t: u[2].title, d: u[2].data } : null; });
  ok(X && X.t === 'Big bus' && X.d.vehicle === 'V2' && X.d.type === 'bus' && X.d.driver === 'd' && X.d.outing === 'dinner' && X.d.dir === 'to', 'van saves vehicle, its driver, ride kind', X);
  X = await p.evaluate(() => { bgTxPlan('T1'); return Array.from(document.querySelectorAll('.bgtx-day')[0].querySelectorAll('.bgtx-item-t')).map(x => x.innerText); });
  ok(X.some(t => /Big bus · to dinner/.test(t)) && !X.some(t => /· $/.test(t)), 'plan row reads the ride kind (no stray dot)', X);
  const w = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { sw: s.scrollWidth, cw: s.clientWidth }; }); ok(w.sw <= w.cw + 1, 'no sideways scroll', w);
  ok(!errs.length, 'no page errors', errs);
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
