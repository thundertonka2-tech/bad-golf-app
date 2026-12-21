// qa/qa_v2328_places_by_night_hotels_codes.js -- v2328: several places a night, hotel rooms, codes for the people staying, my stay, groups set riders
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
        insert: v => { st.op = 'insert'; st.vals = v; return o; }, upsert: v => { st.op = 'insert'; st.vals = v; return o; }, update: v => { st.op = 'update'; st.vals = v; return o; }, delete: () => { st.op = 'delete'; return o; },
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
  // 1) math: hotel rooms split by nightly rate; house unchanged
  let X = await p.evaluate(() => {
    const h = bgTxStaySplit({ kind: 'hotel', check_in: '2027-03-04', check_out: '2027-03-06', rooms_list: [{ name: '101', members: ['a', 'b'], rate_cents: 20000 }, { name: '102', members: ['c'], rate_cents: 15000 }] }, ['a', 'b', 'c', 'd'], 'a');
    const hp = bgTxStaySplit({ kind: 'hotel', check_in: '2027-03-04', check_out: '2027-03-06', everyone_every_night: false, who_stayed: { '2027-03-04': ['a', 'b', 'c'], '2027-03-05': ['a', 'c'] }, rooms_list: [{ name: '101', members: ['a', 'b'], rate_cents: 20000 }, { name: '102', members: ['c'], rate_cents: 15000 }] }, ['a', 'b', 'c', 'd'], 'a');
    const hs = bgTxStaySplit({ check_in: '2027-03-04', check_out: '2027-03-06', cost_cents: 40000 }, ['a', 'b', 'c', 'd'], 'a');
    return { h: h.amounts, ht: h.total, hd: h.amounts.d, hp: hp.amounts, hs: hs.amounts };
  });
  ok(X.ht === 70000 && X.h.a === 20000 && X.h.b === 20000 && X.h.c === 30000 && !X.hd, 'hotel: each room rate x nights, split by its people; no room, no share', X);
  ok(X.hp.a === 30000 && X.hp.b === 10000 && X.hp.c === 30000, 'hotel: a night away = pay nothing that night', X.hp);
  ok(X.hs.a === 10000 && X.hs.d === 10000, 'house math unchanged', X.hs);
  // 2) a second house the same nights: per-night picker, nobody placed by default; moving Kevin + Hoon
  await p.evaluate(() => bgTxStayEdit('T1', null, 'plan')); await p.waitForTimeout(400);
  X = await p.evaluate(() => ({ every: !!document.querySelector('#bgts-every'), note: /Another place shares/.test(document.querySelector('.bgtrip-sheet').innerText), on: document.querySelectorAll('.bgts-nm.is-on').length, away: document.querySelectorAll('.bgts-nm.is-away').length, tag: (document.querySelector('.bgts-nm.is-away small') || {}).textContent }));
  ok(!X.every && X.note && X.on === 0 && X.away === 12 && X.tag === 'Lake house', 'overlapping house: no Everyone switch, everyone shows at Lake house, nobody picked', X);
  await p.fill('#bgts-name', 'Guest cottage'); await p.fill('#bgts-cost', '600'); await p.fill('#bgts-door', '7788'); await p.fill('#bgts-gate', '1234');
  for (const n of ['2027-03-04', '2027-03-05', '2027-03-06']) for (const m of ['b', 'c']) { await p.evaluate(([n, m]) => document.querySelector('.bgts-nm[data-n="' + n + '"][data-m="' + m + '"]').click(), [n, m]); await p.waitForTimeout(120); }
  X = await p.evaluate(() => document.querySelector('#bgts-live').textContent);
  ok(/Kevin W moves from Lake house/.test(X) && /Hoon C moves from Lake house/.test(X) && /2 stayed/.test(X), 'live line says who moves', X);
  await p.screenshot({ path: SHOT + '/v2328_overlap.png' });
  await p.click('.bgts-save'); await p.waitForTimeout(900);
  X = await p.evaluate(() => { const ins = __ops.filter(o => o[1] === 'trip_stays' && o[0] === 'insert').pop(); const lake = __ops.filter(o => o[1] === 'trip_stays' && o[0] === 'update').pop(); const code = __ops.filter(o => o[1] === 'trip_stay_codes').pop(); const ex = __ops.filter(o => o[1] === 'trip_expenses' && o[0] === 'update').pop();
    return { insDoor: ins && ins[2].door_code, kind: ins && ins[2].kind, lake: lake && lake[2], code: code && code[2], ex: ex && ex[2] }; });
  ok(X.insDoor === null && X.kind === 'house' && X.code && X.code.door_code === '7788' && X.code.gate_code === '1234', 'codes go to trip_stay_codes, not the stay row', X);
  ok(X.lake && X.lake.everyone_every_night === false && X.lake.who_stayed['2027-03-05'].slice().sort().join() === 'a,d', 'Kevin + Hoon come off Lake house those nights', X.lake);
  ok(X.ex && X.ex.split && X.ex.split.amounts && !X.ex.split.amounts.b && !X.ex.split.amounts.c && (X.ex.split.amounts.a + X.ex.split.amounts.d) === 120000, 'Lake house cost re-split over who is left', X.ex);
  // 3) a hotel stay: rate per room, total from rooms, no adjustments
  await p.evaluate(() => bgTxLoad(true)); await p.evaluate(() => bgTxStayEdit('T1', null, 'plan')); await p.waitForTimeout(400);
  await p.click('.bgts-kind[data-k="hotel"]'); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ cost: !!document.querySelector('#bgts-cost'), adj: !!document.querySelector('.bgts-aadd'), tot: (document.querySelector('#bgts-htot') || {}).textContent }));
  ok(!X.cost && !X.adj && /\$0/.test(X.tot || ''), 'hotel: no cost box, no adjustments, total from rooms', X);
  await p.fill('#bgts-name', 'Marriott'); await p.fill('#bgts-ci', '2027-03-06'); await p.dispatchEvent('#bgts-ci', 'change'); await p.waitForTimeout(250);
  await p.fill('#bgts-co', '2027-03-07'); await p.dispatchEvent('#bgts-co', 'change'); await p.waitForTimeout(250);
  await p.click('.bgts-radd'); await p.waitForTimeout(200); await p.click('.bgts-rtog[data-m="a"]'); await p.waitForTimeout(150); await p.click('.bgts-rtog[data-m="d"]'); await p.waitForTimeout(150); await p.click('.bgtx-rs .bgts-rclose'); await p.waitForTimeout(150);
  await p.fill('.bgts-rrate[data-i="0"]', '250'); await p.dispatchEvent('.bgts-rrate[data-i="0"]', 'input'); await p.waitForTimeout(150);
  X = await p.evaluate(() => document.querySelector('#bgts-htot').textContent);
  ok(/\$250/.test(X), 'hotel total follows the room rate', X);
  await p.screenshot({ path: SHOT + '/v2328_hotel.png' });
  await p.click('.bgts-save'); await p.waitForTimeout(900);
  X = await p.evaluate(() => { const ins = __ops.filter(o => o[1] === 'trip_stays' && o[0] === 'insert').pop(); const ex = __ops.filter(o => o[1] === 'trip_expenses' && o[0] === 'insert').pop(); return { st: ins && ins[2], ex: ex && ex[2] }; });
  ok(X.st && X.st.kind === 'hotel' && X.st.cost_cents === 25000 && X.st.rooms_list[0].rate_cents === 25000 && X.ex && X.ex.amount_cents === 25000 && X.ex.split.amounts.a === 12500 && X.ex.split.amounts.d === 12500, 'hotel saves rate, total and the Housing split', X);
  // 4) my stay card (as Kevin): his nights, only codes he can see
  await p.evaluate(() => { _authUser = { id: 'K' }; bgTxLoad(true); }); await p.waitForTimeout(400);
  X = await p.evaluate(() => { bgTxPlan('T1'); const s = document.querySelector('.bgtrip-sheet'); return { mine: Array.from(s.querySelectorAll('.bgtx-mine-r')).map(x => x.innerText.replace(/\s+/g, ' ')), h: s.innerText.slice(0, 300) }; });
  ok(X.mine.length >= 1 && /Guest cottage/.test(X.mine.join('|')) && !/Marriott/.test(X.mine.join('|')), 'my stay card lists only my places', X);
  // 5) van: picking a group replaces the riders
  await p.evaluate(() => { _authUser = { id: 'U' }; bgTxLoad(true); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const it = window.__db.trip_plan_items.find(x => x.id === 'v2'); bgTxItemEdit('T1', it); }); await p.waitForTimeout(600);
  X = await p.evaluate(() => _bgTxI.riders.slice());
  if (await p.$('.bgti-grpadd')) { await p.click('.bgti-grpadd'); await p.waitForTimeout(250); }
  await p.evaluate(() => { const b = Array.from(document.querySelectorAll('.bgti-grp')).find(x => /Group 1/.test(x.innerText)); b.click(); }); await p.waitForTimeout(300);
  const Y = await p.evaluate(() => ({ r: _bgTxI.riders.slice().sort(), d: _bgTxI.driver, g: _bgTxI.groups.slice() }));
  ok(X.indexOf('a') >= 0 && Y.g.join() === '1' && Y.r.indexOf('a') < 0 && Y.r.length >= 1 && Y.r.every(m => m !== Y.d), 'picking a group sets the riders to that group (old riders off)', { before: X, after: Y });
  const w = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { sw: s.scrollWidth, cw: s.clientWidth }; }); ok(w.sw <= w.cw + 1, 'no sideways scroll', w);
  ok(!errs.length, 'no page errors', errs);
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
