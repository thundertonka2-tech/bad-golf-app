// qa/qa_v2310_build5a.js -- Trips Build 4: Trip plan, lodging by night + room adjustments,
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
  await p.evaluate(() => { const it = window.__db.trip_plan_items.find(x => x.id === 'v1'); bgTxItemEdit('T1', it); }); await p.waitForTimeout(600);
  if (await p.$('.bgti-grpadd')) { await p.click('.bgti-grpadd'); await p.waitForTimeout(300); }   // v2327: other groups behind Add a group
  let X = await p.evaluate(() => ({ g: Array.from(document.querySelectorAll('.bgti-grp')).map(b => b.innerText.replace(/\s+/g, ' ')), dn: !!document.querySelector('#bgti-dname') }));
  ok(X.g.length >= 1 && !X.dn, 'van editor shows the day groups (v2311: no nickname box)', X);
  await p.screenshot({ path: SHOT + '/v2310_van.png' });
  await p.click('.bgti-grp'); await p.waitForTimeout(200);
  X = await p.evaluate(() => ({ on: document.querySelectorAll('.bgti-grp.is-on').length, riders: _bgTxI.riders.slice(), groups: _bgTxI.groups.slice() }));
  ok(X.on === 1 && X.groups.length === 1 && X.riders.indexOf('b') >= 0, 'tapping a group fills its riders', X);
  await p.click('.bgti-save:not(.bgti-more)'); await p.waitForTimeout(500);
  X = await p.evaluate(() => { const u = __ops.filter(o => o[0] === 'update' && o[1] === 'trip_plan_items').pop(); return u ? u[2].data : null; });
  ok(X && Array.isArray(X.groups) && X.groups.length === 1, 'van saves groups', X);
  X = await p.evaluate(() => document.querySelector('.bgtrip-sheet').innerText);
  ok(/Group 1/.test(X), 'plan list shows the group', X.slice(0, 1200));
  // 2) stay editor: rooms as tiles, one room per player, floor plan uploads
  await p.evaluate(() => { (BG_TRIPS.stays.T1 || []).forEach(x => { x.rooms = null; }); bgTxStayEdit('T1', 'S1', 'plan'); }); await p.waitForTimeout(400);   // v2327: no old typed list here
  await p.click('.bgts-radd'); await p.waitForTimeout(150);
  ok(!!(await p.$('.bgtx-rs .bgts-rtog')), 'v2331: + Add a room opens the slide-up Add sheet', 0);
  await p.click('.bgts-rtog[data-m="a"]'); await p.waitForTimeout(100); await p.click('.bgts-rtog[data-m="b"]'); await p.waitForTimeout(100);
  await p.click('.bgtx-rs .bgts-rclose'); await p.waitForTimeout(150);
  ok(!(await p.$('.bgtx-rs')), 'v2331: Done closes the sheet', 0);
  await p.click('.bgts-radd'); await p.waitForTimeout(150); await p.click('.bgtx-rs .bgts-rclose'); await p.waitForTimeout(150);
  await p.fill('.bgts-rname[data-i="1"]', 'Bunk room');
  // v2331: tap a person -> Move to -> pick the room
  await p.click('.bgtx-rcard .bgts-rmv[data-m="b"]'); await p.waitForTimeout(200);
  ok((await p.$$('.bgtx-rs .bgts-rto')).length >= 3, 'v2331: tapping a person opens Move to with every room, a new room and Take out', (await p.$$('.bgtx-rs .bgts-rto')).length);
  await p.screenshot({ path: SHOT + '/v2331_move_sheet.png' });
  await p.click('.bgtx-rs .bgts-rto[data-i="1"]'); await p.waitForTimeout(200);
  X = await p.evaluate(() => JSON.parse(JSON.stringify(_bgTxS.rlist)));
  ok(X.length === 2 && X[0].members.join() === 'a' && X[1].members.join() === 'b' && X[1].name === 'Bunk room', 'one room per player, names kept', X);
  await p.evaluate(() => document.querySelector('.bgtx-rlist').scrollIntoView({ block: 'start' })); await p.screenshot({ path: SHOT + '/v2331_rooms.png' });
  await p.setInputFiles('#bgts-fpfile', { name: 'plan.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8DwnwEIGBkZGBgYAAAiBAP9W1Y2ZwAAAABJRU5ErkJggg==', 'base64') });
  await p.waitForTimeout(600);
  await p.screenshot({ path: SHOT + '/v2310_rooms.png' });
  await p.click('.bgts-save'); await p.waitForTimeout(700);
  X = await p.evaluate(() => { const u = __ops.filter(o => o[0] === 'update' && o[1] === 'trip_stays').pop(); return { rec: u ? u[2] : null, up: __ops.filter(o => o[0] === 'upload').map(o => o[1]) }; });
  ok(X.rec && X.rec.rooms_list && X.rec.rooms_list.length === 2 && /^T1\/floorplan-/.test(X.rec.floor_plan || ''), 'stay saves rooms list + floor plan path', X);
  X = await p.evaluate(() => { bgTxPlan('T1'); return document.querySelector('.bgtrip-sheet').innerText; });
  ok(/Bunk room/.test(X) && /Floor plan/.test(X), 'stay card shows room tiles + floor plan', X.slice(0, 900));
  await p.evaluate(() => { const r = document.querySelector('.bgtx-rgrid'); if (r) r.scrollIntoView(); }); await p.screenshot({ path: SHOT + '/v2310_staycard.png' });
  { const w = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { sw: s.scrollWidth, cw: s.clientWidth }; }); ok(w.sw <= w.cw + 1, 'no sideways scroll', w); }
  // 3) course logo picker
  await p.evaluate(() => { window.t2MergeSettings = async (id, fn) => { const s = {}; fn(s); window.__ms = s; return true; }; supa.auth = { getUser: async () => ({ data: { user: { id: 'U' } } }) }; bgCourseLogoPicker({ id: 'TT', settings: {} }, 'forest-dunes-mi', 'Forest Dunes Golf Club', null); });
  await p.waitForTimeout(300);
  await p.setInputFiles('#bg-clogo-file', { name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8DwnwEIGBkZGBgYAAAiBAP9W1Y2ZwAAAABJRU5ErkJggg==', 'base64') });
  await p.waitForTimeout(800);
  X = await p.evaluate(() => ({ ms: window.__ms && window.__ms.courseLogos && Object.keys(window.__ms.courseLogos), img: !!document.querySelector('#bg-clogo-ov img.bg-clogo'), ins: __ops.filter(o => o[1] === 'course_logos').map(o => o[0]) }));
  ok(X.ms && X.ms[0] === 'forest-dunes-mi' && X.img && X.ins.length, 'course logo saves to the event + shared table', X);
  await p.screenshot({ path: SHOT + '/v2310_clogo.png' });
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f)); if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 5));
  await b.close();
})();
