// qa/qa_v2319b_trip_paidback.js -- v2319: a player who pays for the group is paid back directly (Who you pay,
// Owed to you + Mark paid, Who's paid lines), no "tell the commissioner", Pick players starts empty, $0.00 box,
// live round tile colors. Mock DB, 390 px dark.
//   node qa/qa_v2319b_trip_paidback.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 600)); };
  const W = Number(process.env.W || 390);
  const c = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
    _authUser = { id: 'U' }; window.__ops = []; let seq = 0;
    const DB = window.__db = {
      trips: [{ id: 'T1', name: 'Ryder Cup 2027', tournament_id: 'TT', created_by: 'U', money_flow: 'commissioner', start_date: '2027-03-04', end_date: '2027-03-07', admins: [], deleted: false, plan_imported: true },
        { id: 'T2', name: 'Scottsdale boys trip', tournament_id: null, created_by: 'U', money_flow: 'commissioner', start_date: '2027-04-08', end_date: '2027-04-12', place: 'Scottsdale, AZ', admins: [], deleted: false, plan_imported: false },
        { id: 'T3', name: 'Vegas weekend', tournament_id: null, created_by: 'U', money_flow: 'commissioner', start_date: '2027-06-01', end_date: '2027-06-03', admins: [], deleted: false },
        { id: 'T4', name: 'Kevin trip', tournament_id: null, created_by: 'K', money_flow: 'commissioner', start_date: '2027-04-08', end_date: '2027-04-12', admins: [], deleted: false },
        { id: 'T5', name: 'Old trip', tournament_id: null, created_by: 'U', money_flow: 'commissioner', start_date: '2026-10-01', end_date: '2026-10-03', admins: [], deleted: false }],
      trip_members: [{ id: 'a', trip_id: 'T1', user_id: 'U', display_name: 'Tyler OConnor' },
        { id: 'a2', trip_id: 'T2', user_id: 'U', display_name: 'Tyler OConnor' }, { id: 'b2', trip_id: 'T2', user_id: 'K', display_name: 'Kevin Wells' }, { id: 'c2', trip_id: 'T2', user_id: null, display_name: 'Uncle Bob' },
        { id: 'a3', trip_id: 'T3', user_id: 'U', display_name: 'Tyler OConnor' }, { id: 'a4', trip_id: 'T4', user_id: 'U', display_name: 'Tyler OConnor' }, { id: 'a5', trip_id: 'T5', user_id: 'U', display_name: 'Tyler OConnor' }],
      trip_expenses: [{ id: 'e2', trip_id: 'T2', kind: 'expense', amount_cents: 300000, title: 'Rental house', category: 'Housing', paid_by: 'a2', split_type: 'equal', split: { members: ['a2', 'b2', 'c2'] }, created_by: 'U', created_at: '2026-12-01' }],
      trip_payments: [], trip_stays: [], trip_plan_items: [], trip_guest_links: [],
      tournaments: [{ id: 'TT', name: 'Ryder Cup 2027', commissioner_id: 'U', settings: {}, num_days: 3, status: 'setup' },
        { id: 'TT2', name: 'Desert Classic', commissioner_id: 'U', settings: {}, num_days: 3, status: 'setup' },
        { id: 'TT3', name: 'Someone else\u2019s cup', commissioner_id: 'Z', settings: {}, num_days: 1, status: 'setup' }],
      tournament_days: [{ id: 'd1', tournament_id: 'TT2', day_number: 1, play_date: '2027-04-09' }, { id: 'd2', tournament_id: 'TT2', day_number: 2, play_date: '2027-04-10' }, { id: 'd3', tournament_id: 'TT2', day_number: 3, play_date: '2027-04-11' }],
      tournament_players: [{ id: 'p1', tournament_id: 'TT2', user_id: 'U', display_name: 'Tyler OConnor' }, { id: 'p2', tournament_id: 'TT2', user_id: 'K', display_name: 'Kevin Wells' }, { id: 'p3', tournament_id: 'TT2', user_id: 'H', display_name: 'Hoon Choi' }]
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
        if (nm === 'trip_link_tourney') { const t = DB.trips.find(x => x.id === a.p_trip); t.tournament_id = a.p_tourney; return { data: { ok: true, added: 1, matched: 2, tripOnly: 1 }, error: null }; }
        if (nm === 'trip_unlink_tourney') { const t = DB.trips.find(x => x.id === a.p_trip); t.tournament_id = null; return { data: { ok: true }, error: null }; }
        if (nm === 'trip_tee_times') return { data: [], error: null };
        return { data: 0, error: null }; },
      from: mk, storage: { from: () => ({ remove: async () => ({}) }) } };
    supaReady = true; BG_TRIPS.list = null; BG_TRIPS.at = 0;
    window.uiConfirm = async (m, o) => { window.__lastConfirm = [m, o && o.title]; return true; };
    window.t2ListMine = async () => DB.tournaments.slice();
    window.t2Get = async id => DB.tournaments.find(x => x.id === id) || null;
    window.t2GetDays = async id => DB.tournament_days.filter(x => x.tournament_id === id);
    window.t2GetPlayers = async id => DB.tournament_players.filter(x => x.tournament_id === id);
    try { localStorage.removeItem('golf:trip-sug:TT2'); } catch (e) {}
  });
  await p.evaluate(() => bgTxLoad(true));
  const sheetTxt = () => p.evaluate(() => { const s = document.querySelector('#bgtrip-ov .bgtrip-sheet'); const ov = document.getElementById('bgtrip-ov'); return s && ov.style.display !== 'none' ? s.innerText : ''; });
  const noSide = async (lbl) => { const w = await p.evaluate(() => { const s = document.querySelector('#bgtrip-ov .bgtrip-sheet'); return s ? { sw: s.scrollWidth, cw: s.clientWidth, doc: document.documentElement.scrollWidth, vw: innerWidth } : null; }); ok(w && w.sw <= w.cw + 1 && w.doc <= w.vw + 1, 'no sideways scroll: ' + lbl, w); };


  // Trip T9: commissioner Z (Zach), me (U) and Kevin; I paid $90 for the group, Zach paid $300 for the house
  await p.evaluate(async () => {
    const DB = __db;
    DB.trips.push({ id: 'T9', name: 'Lake trip', tournament_id: null, created_by: 'Z', money_flow: 'commissioner', start_date: '2027-02-01', end_date: '2027-02-03', admins: [], deleted: false });
    DB.trip_members.push({ id: 'z9', trip_id: 'T9', user_id: 'Z', display_name: 'Zach Cole', created_at: '1' }, { id: 'u9', trip_id: 'T9', user_id: 'U', display_name: 'Tyler OConnor', created_at: '2' }, { id: 'k9', trip_id: 'T9', user_id: 'K', display_name: 'Kevin Wells', created_at: '3' });
    DB.trip_expenses.push({ id: 'h9', trip_id: 'T9', kind: 'expense', amount_cents: 30000, title: 'House', category: 'Housing', paid_by: 'z9', split_type: 'equal', split: { members: ['z9', 'u9', 'k9'] }, created_by: 'Z', created_at: '2026-12-01' },
      { id: 'f9', trip_id: 'T9', kind: 'expense', amount_cents: 9000, title: 'Groceries', category: 'Food', paid_by: 'u9', split_type: 'equal', split: { members: ['z9', 'u9', 'k9'] }, created_by: 'U', created_at: '2026-12-02' });
    await bgTxLoad(true); await bgTxOpen('T9', 'exp');
  });
  await p.waitForTimeout(600);
  let X = await p.evaluate(() => { const C = _bgTxData('T9').calc; const k = C.byId.k9, u = C.byId.u9;
    return { kOwed: k.owed, kC: k.owedC, kSide: k.side, uOwed: u.owed, uToMe: u.owedToMe, settle: C.settle.map(s => s.from + '>' + s.to + ':' + s.cents).join(',') }; });
  ok(X.kOwed === 13000 && X.kC === 10000 && X.kSide.u9 === 3000, 'Kevin owes Zach $100 and me $30', X);
  ok(X.uOwed === 10000 && X.uToMe.k9 === 3000 && X.uToMe.z9 === 3000, 'I owe Zach $100; Zach and Kevin each owe me $30', X);
  let T = await p.evaluate(() => document.querySelector('#bgtrip-ov .bgtrip-sheet').innerText);
  ok(/Owed to you/.test(T) && /\$60\b/.test(T) && (await p.evaluate(() => document.querySelectorAll('#bgtrip-ov .bgtx-ott').length)) === 2, 'my box: Owed to you $60 with a tile for each of the two (v2323)', T.slice(0, 600));
  ok(!/tell the commissioner/.test(T), 'no "I paid — tell the commissioner"', 1);
  await p.screenshot({ path: SHOT + '/v2319_owed_to_me.png', fullPage: false });
  await p.evaluate(() => { __ops = []; });
  // v2323: tap Kevin's tile -> breakdown -> part paid $10 -> Mark paid the rest
  await p.click('.bgtx-ott[data-m="k9"]'); await p.waitForTimeout(400);
  T = await sheetTxt();
  ok(/Kevin Wells/.test(T) && /Groceries/.test(T) && /\$30\b/.test(T) && /What he.s paid you/i.test(T) && /Nothing yet/.test(T) && /Text him the breakdown/.test(T), 'v2323 breakdown: Groceries $30, nothing paid yet, Text him', T.slice(0, 700));
  await noSide('v2323 breakdown fits');
  await p.screenshot({ path: SHOT + '/v2323_owe_sheet.png', fullPage: false });
  await p.fill('.bgtx-ows-amt', '10'); ok(await p.textContent('.bgtx-ows-mark') === 'Mark as partly paid', 'v2356: part of it -> the button says partly', 0); await p.click('.bgtx-ows-mark'); await p.waitForTimeout(900);
  X = await p.evaluate(() => ({ ins: __ops.filter(o => o[0] === 'insert' && o[1] === 'trip_payments').map(o => o[2]), txt: (document.querySelector('#bgtrip-ov .bgtrip-sheet') || {}).innerText || '' }));
  let r0 = X.ins[0] && (Array.isArray(X.ins[0]) ? X.ins[0][0] : X.ins[0]);
  ok(r0 && r0.amount_cents === 1000 && r0.member_id === 'k9' && r0.to_member_id === 'u9', 'v2323 part paid logs $10 Kevin -> me', r0);
  ok(/Still owes you\s*\$20\b/.test(X.txt) && /Paid[\s\S]*\$10\b/.test(X.txt), 'v2323 sheet refreshes: paid $10, still owes $20', X.txt.slice(0, 600));
  await p.evaluate(() => { __ops = []; });
  await p.click('.bgtx-ows-mark'); await p.waitForTimeout(900);
  X = await p.evaluate(() => ({ ins: __ops.filter(o => o[0] === 'insert' && o[1] === 'trip_payments').map(o => o[2]), conf: window.__lastConfirm }));
  const row = X.ins[0] && (Array.isArray(X.ins[0]) ? X.ins[0][0] : X.ins[0]);
  ok(row && row.member_id === 'k9' && row.to_member_id === 'u9' && row.amount_cents === 2000 && row.status === 'confirmed', 'Mark paid logs the rest, Kevin -> me $20, confirmed', X);
  X = await p.evaluate(() => { const C = _bgTxData('T9').calc; return { k: C.byId.k9.owed, toMe: C.byId.u9.owedToMe }; });
  ok(X.k === 10000 && !(X.toMe.k9 > 0), 'after Mark paid Kevin only owes Zach', X);
  // Who's paid shows who each person pays
  await p.evaluate(() => bgTxWho('T9', 'all')); await p.waitForTimeout(300);
  T = await p.evaluate(() => document.querySelector('#bgtrip-ov .bgtrip-sheet').innerText);
  ok(/Owed to him \$30\b/.test(T), "Who's paid: my tile says what's still owed to me", T.slice(0, 900));
  await p.screenshot({ path: SHOT + '/v2319_whos_paid.png' });
  // Add expense: amount box $0.00 format, Pick players starts empty, taps in place
  await p.evaluate(() => bgTxExpEdit('T9', null, {})); await p.waitForTimeout(300);
  X = await p.evaluate(() => { const a = document.getElementById('bgtx-amt'); a.value = '65'; a.dispatchEvent(new Event('input', { bubbles: true })); a.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); return { v: a.value, ph: a.placeholder }; });
  ok(X.v === '65.00' && X.ph === '0.00', 'amount reads 65.00', X);
  // v2332 (Tyler 12/21): "Paid by you · Change" + a "Who's in" grid, everyone on, tap to take someone out
  X = await p.evaluate(() => ({ pay: (document.querySelector('.bgtx-payby') || {}).innerText, on: document.querySelectorAll('.bgtx-win.is-on').length, n: document.querySelectorAll('.bgtx-win').length, oldRow: !!document.querySelector('.bgtx-ppick:not(.bgtx-wigrid)'), live: (document.getElementById('bgtx-live') || {}).textContent }));
  ok(/Paid by\s*you/.test(X.pay || '') && X.n === 3 && X.on === 3 && !X.oldRow && /\$21\.66 each|\$21 each|\$21\.67 each/.test(X.live || ''), 'Paid by you, and Who\'s in starts with everyone on', X);
  await p.click('.bgtx-win[data-m="k9"]'); await p.waitForTimeout(250);
  X = await p.evaluate(() => ({ on: document.querySelectorAll('.bgtx-win.is-on').length, split: _bgTxX.split, pick: _bgTxX.pick.slice().sort().join(), live: document.getElementById('bgtx-live').textContent }));
  ok(X.on === 2 && X.split === 'pick' && X.pick === 'u9,z9' && /\$32\.50 each/.test(X.live), 'tapping Kevin takes him out: 2 in, $32.50 each', X);
  await p.click('.bgtx-win[data-m="k9"]'); await p.waitForTimeout(250);
  X = await p.evaluate(() => _bgTxX.split); ok(X === 'equal', 'tapping him back makes it everyone again', X);
  // v2338 (Tyler 12/21): unchecking Split evenly clears everyone; Clear all / Select all by the count
  { const st = () => p.evaluate(() => ({ on: document.querySelectorAll('.bgtx-win.is-on').length, even: document.querySelector('.bgtx-sp[data-s="even"]').classList.contains('is-on'), btn: document.querySelector('.bgtx-wiall').textContent, live: document.getElementById('bgtx-live').textContent, cnt: document.querySelector('.bgtx-wicnt').textContent, amt: document.getElementById('bgtx-amt').value, w: document.documentElement.scrollWidth - innerWidth }));
    const tap = async s => { await p.click(s); await p.waitForTimeout(200); return st(); }; const EV = '.bgtx-sp[data-s="even"]', AL = '.bgtx-wiall'; let s0 = await st(); ok(s0.btn === 'Clear all' && s0.even && s0.w <= 0, 'everyone in: button says Clear all', s0);
    let s = await tap(EV); ok(s.on === 0 && !s.even && s.btn === 'Select all' && s.cnt === '0 of 3' && s.amt === '65.00' && /Pick at least one player/.test(s.live), 'unchecking Split evenly clears everyone', s); await p.screenshot({ path: SHOT + '/v2338_cleared.png' });
    s = await tap('.bgtx-win[data-m="k9"]'); ok(s.on === 1 && s.even && /\$65(\.00)? each/.test(s.live), 'then pick just the ones who are in', s);
    s = await tap(AL); ok(s.on === 0, 'Clear all', s); s = await tap(AL); ok(s.on === 3 && s.even, 'Select all', s); s = await tap(EV); s = await tap(EV); ok(s.on === 3 && s.even, 'tapping Split evenly again puts everyone back', s);
    s = await tap('.bgtx-win[data-m="k9"]'); await p.click('.bgtx-sp[data-s="custom"]'); await p.waitForTimeout(200); s = await tap(EV); ok(s.on === 3 && s.even, 'back from Custom amounts: everyone, evenly', s); }
  await p.click('.bgtx-pbchg'); await p.waitForTimeout(250); await p.click('.bgtx-pp[data-m="z9"]'); await p.waitForTimeout(250);
  X = await p.evaluate(() => ({ by: _bgTxX.paidBy, pay: document.querySelector('.bgtx-payby').innerText, open: !!document.querySelector('.bgtx-pp') }));
  ok(X.by === 'z9' && /Paid by\s*Zach C/.test(X.pay) && !X.open, 'Change → pick Zach → "Paid by Zach C", picker closes', X);
  X = await p.evaluate(() => { const b = getComputedStyle(document.querySelector('.bgtx-amtwrap')); const i = getComputedStyle(document.getElementById('bgtx-amt')); return [b.minHeight, i.fontSize, b.borderTopStyle]; });
  ok(X[0] === '44px' && X[1] === '16px' && X[2] === 'solid', 'amount box sized like the app inputs', X);
  await p.screenshot({ path: SHOT + '/v2319_add_expense.png' });
  await p.evaluate(() => bgTxClose());
  // live round tile
  X = await p.evaluate(() => { const w = document.createElement('div'); w.innerHTML = bgRoundLiveCardHtml({ course: 'Pinehurst No. 2', type: 't', sub: 'TEST \u2014 Pinehurst 2026 \u00b7 Day 5 \u00b7 Group 4 \u00b7 thru 17', btnHtml: '<button class="bg-btn bg-btn--sm small home-invite-btn" type="button">Join round</button>', extrasHtml: '<button class="bg-btn bg-btn--danger bg-btn--sm small home-leave-btn" style="flex:1 1 100%">Leave round</button>' });
    w.style.width = '370px'; document.getElementById('panel-home') ? document.getElementById('panel-home').prepend(w) : document.body.prepend(w);
    const c = w.querySelector('.bg-rl'), j = w.querySelector('.home-invite-btn'), l = w.querySelector('.home-leave-btn');
    const out = { card: getComputedStyle(c).backgroundColor, border: getComputedStyle(c).borderTopColor, join: getComputedStyle(j).backgroundColor, leave: getComputedStyle(l).backgroundColor, leaveC: getComputedStyle(l).color };
    window.__lw = w; return out; });
  ok(X.card !== 'rgb(47, 111, 176)' && X.join !== 'rgb(255, 255, 255)' && /rgba\(0, 0, 0, 0\)|transparent/.test(X.leave), 'live tile: app tile, blue Join, outline Leave', X);
  await p.evaluate(() => { window.scrollTo(0, 0); __lw.scrollIntoView(); }); await p.screenshot({ path: SHOT + '/v2319_live_tile.png' });
  await p.evaluate(() => __lw.remove());
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + ' ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
