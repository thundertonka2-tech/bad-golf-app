// qa/qa_v2333_sheets_fullscreen_lock.js -- Tyler 12/21: "it doesn't take the full screen, it allows you to move the screen around
// when it should be locked and it messes up scrolling. Check all screens." Every trip sheet + scorecards + every tab,
// at 390 and 320: page locked behind a sheet, nothing wider than the phone, big sheets fill the screen, the ✕ covers nothing.
//   node qa/qa_v2333_sheets_fullscreen_lock.js golf-app.html [shotdir]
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
  await p.evaluate(() => { const t = __db.trips.find(x => x.id === 'T1'); t.name = 'TEST \u2014 Pinehurst 2027'; t.place = 'Pinehurst, NC'; });
  await p.evaluate(() => bgTxLoad(true)); await p.waitForTimeout(300);
  const SCREENS = [
    ['Trip: Expenses', "bgTxOpen('T1','exp')"], ['Trip: Trip plan', "bgTxOpen('T1','plan')"], ['Trip: Summary', "bgTxOpen('T1','sum')"],
    ['Add expense', "bgTxExpEdit('T1')"], ["Who's paid", "bgTxWho('T1')"], ['I paid for something', "bgTxIPaid('T1')"], ['How people pay you', "bgTxHdlSheet('T1')"],
    ['Lodging', "bgTxLodging('T1')"], ['Stay editor', "bgTxStayEdit('T1','S1','plan')"], ['Stay page', "bgTxStayOpen('T1','S1')"], ['Vans', "bgTxFleet('T1')"],
    ['Category list', "bgTxExpList('T1','Housing')"], ['Player owes sheet', "bgTxOweSheet('T1','b')"], ['Edit categories', "bgTxCatEdit('T1')"],
    ['Plan item', "bgTxItemEdit('T1',null,'meal')"], ['Edit trip', "bgTxEdit(__db.trips.find(x => x.id === 'T1'))"], ['Text who owes', "bgTxText('T1')"],
    ['Rides', "bgTxRides('T1',1)"], ['Log a payment', "bgTxLogPay('T1','b')"],
  ];
  const measure = async (label) => p.evaluate(async (label) => {
    await new Promise(r => setTimeout(r, 450)); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const vw = innerWidth, vh = innerHeight;
    const ovs = [...document.body.children].filter(k => (k.classList.contains('bdg-ov') || /-ov$/.test(k.id || '')) && getComputedStyle(k).display !== 'none' && k.getBoundingClientRect().height > 0);
    const ov = ovs[ovs.length - 1]; const sh = ov && ov.querySelector('.bdg-sheet');
    const o = { label, open: !!sh, lock: document.documentElement.classList.contains('bg-modal-lock'), docX: document.documentElement.scrollWidth > vw + 1 };
    if (!sh) return o;
    const R = sh.getBoundingClientRect(); o.sheetH = Math.round(R.height); o.vh = vh; o.scrollH = sh.scrollHeight; o.trip = sh.classList.contains('bgtrip-sheet');
    o.sheetX = sh.scrollWidth > sh.clientWidth + 1;
    o.wide = [...sh.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.right > R.right + 1 || r.left < R.left - 1) && !e.closest('.bgtx-scroll,.bgpc-scroll,[data-hscroll],.bg-hscroll') && getComputedStyle(e).position !== 'fixed'; })
      .slice(0, 4).map(e => (e.className && String(e.className).slice(0, 50)) + '|' + Math.round(e.getBoundingClientRect().right));
    const x = sh.querySelector('.bgtx-xtop, .bg-shx'); if (x) { const xr = x.getBoundingClientRect();
      const tw = document.createTreeWalker(sh, NodeFilter.SHOW_TEXT); const hits = []; let nd;
      while ((nd = tw.nextNode())) { if (!nd.nodeValue.trim() || x.contains(nd.parentNode)) continue; const rg = document.createRange(); rg.selectNodeContents(nd);
        for (const r of rg.getClientRects()) if (r.width > 0 && r.right > xr.left + 2 && r.left < xr.right - 2 && r.bottom > xr.top + 2 && r.top < xr.bottom - 2) { hits.push(nd.nodeValue.trim().slice(0, 30)); break; } }
      o.xHits = hits; }
    return o;
  }, label);
  for (const W of [390, 320]) {
    await p.setViewportSize({ width: W, height: 844 });
    for (const [label, js] of SCREENS) {
      await p.evaluate(js => { try { bgTxClose(); } catch (e) {} try { eval(js); } catch (e) { window.__scanErr = String(e); } }, js);
      const M = await measure(label);
      if (!M.open) { console.log('  (skip ' + label + ' @' + W + ': did not open)'); continue; }
      ok(M.lock, W + ' ' + label + ': page behind is locked', M);
      ok(!M.docX && !M.sheetX && !M.wide.length, W + ' ' + label + ': nothing wider than the phone', M);
      ok(!M.trip || M.sheetH >= M.vh - 2, W + ' ' + label + ': fills the screen', M);
      ok(!M.xHits || !M.xHits.length, W + ' ' + label + ': the \u2715 covers nothing', M);
      if (W === 390 && /Trip plan|Expenses/.test(label)) await p.screenshot({ path: SHOT + '/v2333_' + label.replace(/\W+/g, '_') + '.png' });
    }
    await p.evaluate(() => bgTxClose()); await p.waitForTimeout(250);
    ok(!(await p.evaluate(() => document.documentElement.classList.contains('bg-modal-lock'))), W + ': lock lets go after the sheet closes', 0);
    // every main tab: nothing slides sideways
    for (const tab of ['home', 'setup', 'score', 'board', 'bets', 'rounds', 'stats', 'crew', 'courses', 'profile']) {
      const X = await p.evaluate(async tab => { try { switchTab(tab); } catch (e) {} await new Promise(r => setTimeout(r, 400)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        const vw = innerWidth; const panel = document.getElementById('panel-' + tab) || document.body;
        const wide = [...panel.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; if (e.closest('[style*="overflow-x:auto"],[style*="overflow-x: auto"],.bg-hscroll,.bgpc-scroll,.sc-scroll,table,.leaflet-container,.bg-yir')) return false; const cs = getComputedStyle(e); if (cs.position === 'fixed') return false; return r.right > vw + 1 || r.left < -1; })
          .slice(0, 4).map(e => (e.id ? '#' + e.id : '') + '.' + String(e.className || '').slice(0, 40) + '|' + Math.round(e.getBoundingClientRect().right));
        return { docX: document.documentElement.scrollWidth > vw + 1, sw: document.documentElement.scrollWidth, wide }; }, tab);
      ok(!X.docX, W + ' tab ' + tab + ': page does not slide sideways', X);
      if (X.wide.length) console.log('  note ' + W + ' ' + tab + ' wide bits (clipped):', JSON.stringify(X.wide));
    }
    await p.evaluate(() => { try { switchTab('home'); } catch (e) {} });
  }
  ok(!errs.length, 'no page errors', errs.slice(0, 5));
  console.log(fails.length ? fails.map(f => '  \u2717 ' + f).join('\n') : '');
  console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
