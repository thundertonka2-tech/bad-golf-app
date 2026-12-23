// qa/qa_v2333_player_view.js -- Tyler 12/21: "a commissioner view and then a simple player view" on the trip pages.
//   node qa/qa_v2333_player_view.js golf-app.html [shotdir]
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
  await p.evaluate(() => { try { localStorage.removeItem('bg_tx_view'); } catch (e) {} return bgTxLoad(true); }); await p.waitForTimeout(300);
  const read = async (tab) => p.evaluate(async (tab) => { await bgTxOpen('T1', tab); await new Promise(r => setTimeout(r, 450)); const sh = document.querySelector('#bgtrip-ov .bgtrip-sheet');
    return { seg: [...sh.querySelectorAll('.bgtx-vbtn')].map(b => b.textContent + (b.classList.contains('is-on') ? '*' : '')).join('|'), txt: sh.innerText.replace(/\s+/g, ' '), btns: sh.querySelectorAll('button').length }; }, tab);
  const out = {};
  for (const tab of ['exp', 'plan', 'sum']) out['c' + tab] = await read(tab);
  ok(out.cexp.seg === 'Player view|Commissioner view*', 'commissioner sees the switch, Commissioner view on by default', out.cexp.seg);
  await p.screenshot({ path: SHOT + '/v2333_view_commish.png' });
  await p.click('.bgtx-vbtn[data-v="player"]'); await p.waitForTimeout(500);
  for (const tab of ['exp', 'plan', 'sum']) out['p' + tab] = await read(tab);
  ok(out.pexp.seg === 'Player view*|Commissioner view', 'tap Player view: it is on', out.pexp.seg);
  ok(await p.evaluate(() => localStorage.getItem('bg_tx_view')) === 'player', 'remembers the choice', 0);
  for (const tab of ['exp', 'plan', 'sum']) { console.log(tab, 'buttons commish', out['c' + tab].btns, 'player', out['p' + tab].btns); ok(out['p' + tab].btns < out['c' + tab].btns, tab + ': player view is simpler (fewer controls)', [out['c' + tab].btns, out['p' + tab].btns]); }
  ok(!/Add a stay/.test(out.pplan.txt) && /Add a stay/.test(out.cplan.txt), 'plan: no Add a stay in Player view', 0);
  await p.screenshot({ path: SHOT + '/v2333_view_player.png' });
  await p.evaluate(() => { _authUser = { id: 'K' }; return bgTxLoad(true); }); await p.waitForTimeout(300);
  const k = await read('exp'); ok(k.seg === '', 'a player never sees the switch', k.seg);
  // v2354 (Tyler 12/23): Max did not see the switch -- every kind of commissioner gets it on every tab; players never do
  const who = [['creator, trip on its own', 'X', { created_by: 'X', admins: [], tournament_id: null }, { commissioner_id: 'U', settings: {} }, true],
    ['co-admin, trip on its own', 'X', { created_by: 'U', admins: ['X'], tournament_id: null }, { commissioner_id: 'U', settings: {} }, true],
    ['creator, trip linked to someone else\u2019s tourney', 'X', { created_by: 'X', admins: [], tournament_id: 'TT' }, { commissioner_id: 'U', settings: {} }, true],
    ['tourney commissioner, trip made by someone else', 'X', { created_by: 'U', admins: [], tournament_id: 'TT' }, { commissioner_id: 'X', settings: {} }, true],
    ['tourney co-admin', 'X', { created_by: 'U', admins: null, tournament_id: 'TT' }, { commissioner_id: 'U', settings: { admins: ['X'] } }, true],
    ['commissioner, canceled trip', 'X', { created_by: 'X', admins: [], tournament_id: null, canceled_at: '2026-12-20T00:00:00Z' }, { commissioner_id: 'U', settings: {} }, true],
    ['player only', 'X', { created_by: 'U', admins: [], tournament_id: 'TT', canceled_at: null }, { commissioner_id: 'U', settings: { admins: ['K'] } }, false]];
  for (const w of who) { for (const mem of [true, false]) { for (const tab of ['exp', 'plan', 'sum']) {
    await p.evaluate(async ([w, mem]) => { _authUser = { id: w[1] }; localStorage.removeItem('bg_tx_view'); Object.assign(__db.trips.find(t => t.id === 'T1'), { canceled_at: null }, w[2]); Object.assign(__db.tournaments[0], w[3]);
      __db.trip_members.find(m => m.id === 'c').user_id = mem ? w[1] : null; await bgTxLoad(true); }, [w, mem]);
    const s = await read(tab); ok(s.seg === (w[4] ? 'Player view|Commissioner view*' : ''), w[0] + (mem ? '' : ' (not going himself)') + ' / ' + tab, s.seg); } } }
  await p.evaluate(() => { _authUser = { id: 'U' }; localStorage.setItem('bg_tx_view', 'commish'); Object.assign(__db.trips[0], { created_by: 'U', admins: [], tournament_id: 'TT', canceled_at: null }); return bgTxLoad(true); });
  for (const [th, w] of [['dark', 390], ['light', 390], ['dark', 320]]) { await p.setViewportSize({ width: w, height: 844 }); await p.evaluate(t => { try { if (typeof setTheme === 'function') setTheme(t); } catch (e) {} document.documentElement.setAttribute('data-theme', t); document.body.classList.toggle('light', t === 'light'); }, th);
    await read('exp'); const g = await p.evaluate(() => [...document.querySelectorAll('.bgtx-vbtn')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.height), b.scrollWidth <= b.clientWidth + 1]; }));
    ok(g.length === 2 && g.every(x => x[0] >= 48 && x[1]), 'switch is big and fits at ' + w + ' ' + th, g); await p.screenshot({ path: SHOT + '/v2354_view_' + th + w + '.png' }); }
  ok(!errs.length, 'no page errors', errs.slice(0, 4));
  console.log(fails.length ? fails.map(f => '  \u2717 ' + f).join('\n') : ''); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
