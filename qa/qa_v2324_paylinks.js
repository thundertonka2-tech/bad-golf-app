// qa/qa_v2324_paylinks.js -- v2319: a player who pays for the group is paid back directly (Who you pay,
// Owed to you + Mark paid, Who's paid lines), no "tell the commissioner", Pick players starts empty, $0.00 box,
// live round tile colors. Mock DB, 390 px dark.
//   node qa/qa_v2324_paylinks.js golf-app.html [shotdir]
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


  // v2324 pay links. Trip T9: commissioner Zach (venmo zach-cole), me, Kevin; I paid $90 groceries, Zach $300 house
  await p.evaluate(async () => {
    const DB = __db;
    DB.trips.push({ id: 'T9', name: 'Lake trip', tournament_id: null, created_by: 'Z', money_flow: 'commissioner', start_date: '2027-02-01', end_date: '2027-02-03', admins: [], deleted: false, created_at: '2026-12-01' });
    DB.trip_members.push({ id: 'z9', trip_id: 'T9', user_id: 'Z', display_name: 'Zach Cole', created_at: '1', pay_handles: { venmo: 'zach-cole', paypal: 'zachc' } }, { id: 'u9', trip_id: 'T9', user_id: 'U', display_name: 'Tyler OConnor', created_at: '2' }, { id: 'k9', trip_id: 'T9', user_id: 'K', display_name: 'Kevin Wells', created_at: '3' });
    DB.trip_expenses.push({ id: 'h9', trip_id: 'T9', kind: 'expense', amount_cents: 30000, title: 'House', category: 'Housing', paid_by: 'z9', split_type: 'equal', split: { members: ['z9', 'u9', 'k9'] }, created_by: 'Z', created_at: '2026-12-01' },
      { id: 'f9', trip_id: 'T9', kind: 'expense', amount_cents: 9000, title: 'Groceries', category: 'Food', paid_by: 'u9', split_type: 'equal', split: { members: ['z9', 'u9', 'k9'] }, created_by: 'U', created_at: '2026-12-02' });
    const r0 = supa.rpc; supa.rpc = async (nm, a) => { if (nm === 'trip_set_pay_handles') { __ops.push(['rpc', nm, a]); const m = DB.trip_members.find(x => x.id === a.p_member); if (m) m.pay_handles = a.p_handles; return { data: a.p_handles, error: null }; } return r0(nm, a); };
    try { localStorage.removeItem('bg_pay_handles'); } catch (e) {}
    window.__clip = []; window._bgTxCanSms = () => false; try { _bgTxCanSms = () => false; } catch (e) {} try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.__clip.push(t); } }, configurable: true }); } catch (e) {}
    await bgTxLoad(true); await bgTxOpen('T9', 'exp');
  });
  await p.waitForTimeout(600);
  let X = await p.evaluate(() => Array.from(document.querySelectorAll('#bgtrip-ov .bgpay-a, #bgtrip-ov a.bgpay-now')).map(a => [a.textContent, a.getAttribute('href')]));
  ok(X.length === 2 && X[0][1] === 'https://venmo.com/zach-cole?txn=pay&amount=100.00&note=Lake%20trip' && X[1][1] === 'https://paypal.me/zachc/100.00USD' && /Venmo/.test(X[0][0]), 'Who you pay: Zach $100 with Venmo + PayPal links, amount in', X);
  // v2344: Pay now. Two apps on file = he picks once, then it opens that app; one app = straight there
  X = await p.evaluate(async () => { const o = {}, q = x => document.querySelector('#bgtrip-ov ' + x); document.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); });
    o.pick = !!q('button.bgpay-now--pick') && q('.bgpay-alt').hidden && /Pay now\s*\$100/.test(q('.bgpay-now').innerText); q('.bgpay-now').click(); o.open = !q('.bgpay-alt').hidden;
    q('.bgpay-paypal').click(); await bgTxOpen('T9', 'exp'); o.next = q('a.bgpay-now').getAttribute('href'); o.alt = [...document.querySelectorAll('#bgtrip-ov .bgpay-alt .bgpay-a')].map(a => a.dataset.k).join(); o.h = q('.bgpay-now').getBoundingClientRect().height;
    const z = __db.trip_members.find(m => m.id === 'z9'); const keep = z.pay_handles; z.pay_handles = { cashapp: 'zc' }; await bgTxLoad(true); await bgTxOpen('T9', 'exp'); o.one = q('a.bgpay-now').getAttribute('href'); o.noalt = !q('.bgpay-alt');
    const D = _bgTxData('T9'); o.home = _bgTxHomePay(D.t).includes('https://cash.app/$zc/100.00'); z.pay_handles = null; await bgTxLoad(true); o.none = _bgTxHomePay(_bgTxData('T9').t);
    z.pay_handles = keep; const tr = __db.trips.find(x => x.id === 'T9'); tr.money_flow = 'direct'; await bgTxLoad(true); await bgTxOpen('T9', 'exp'); const D2 = _bgTxData('T9'), st = D2.calc.settle.filter(x => x.from === 'u9'); o.dir = [st.length, document.querySelectorAll('#bgtrip-ov .bgpay-now').length]; o.dirAmt = st.length && q('a.bgpay-now').getAttribute('href').includes((st[0].cents / 100).toFixed(2));
    tr.money_flow = 'commissioner'; localStorage.removeItem('bg_pay_app'); await bgTxLoad(true); await bgTxOpen('T9', 'exp'); return o; });
  ok(X.pick && X.open, 'Pay now: two apps, first tap asks which', X); ok(X.next === 'https://paypal.me/zachc/100.00USD' && X.alt === 'venmo' && X.h >= 48, 'after that Pay now opens the app he picked', X);
  ok(X.one === 'https://cash.app/$zc/100.00' && X.noalt, 'one app: Pay now is that app', X); ok(X.home && X.none === '', 'Home tile: same button; nothing when no app is on file', X); ok(X.dir[0] === 1 && X.dir[1] === 1 && X.dirAmt, 'pay back whoever paid: Pay now there too', X);
  let T = await sheetTxt();
  ok(/Who you pay/i.test(T) && /How people pay you/.test(T), 'my box: Who you pay + How people pay you', T.slice(0, 700));
  await p.screenshot({ path: SHOT + '/v2324_whoyoupay.png', fullPage: false });
  await p.click('.bgtx-hdl'); await p.waitForTimeout(300);
  await p.fill('#bgpay-venmo', '@Tyler-O'); await p.fill('#bgpay-cashapp', '$tylero'); await p.screenshot({ path: SHOT + '/v2324_handles.png', fullPage: false });
  await p.click('.bgpay-save'); await p.waitForTimeout(700);
  X = await p.evaluate(() => ({ rpc: __ops.filter(o => o[1] === 'trip_set_pay_handles').map(o => o[2]), ls: localStorage.getItem('bg_pay_handles'), sync: BG_SYNC_PREFS.indexOf('bg_pay_handles') >= 0, btn: (document.querySelector('.bgtx-hdl') || {}).textContent }));
  ok(X.rpc.length === 1 && X.rpc[0].p_member === 'u9' && X.rpc[0].p_handles.venmo === 'Tyler-O' && X.rpc[0].p_handles.cashapp === 'tylero' && !X.rpc[0].p_handles.paypal, 'handles saved to my trip row, cleaned', X.rpc);
  ok(/Tyler-O/.test(X.ls || '') && X.sync, 'and to my profile (synced with the account)', X);
  ok(/Paid with Venmo, Cash App/.test(X.btn || ''), 'button reads Paid with Venmo, Cash App', X.btn);
  // breakdown text carries my links with Kevin's $30
  await p.click('.bgtx-ott[data-m="k9"]'); await p.waitForTimeout(300); await p.click('.bgtx-ows-text'); await p.waitForTimeout(300);
  X = await p.evaluate(() => window.__clip.slice(-1)[0] || '');
  ok(/Venmo: https:\/\/venmo\.com\/Tyler-O\?txn=pay&amount=30\.00/.test(X) && /Cash App: https:\/\/cash\.app\/\$tylero\/30\.00/.test(X), 'Text him: links with $30 in', X);
  // the commissioner's text to Kevin: pay Zach $100 (Venmo/PayPal) and me $30 (Venmo/Cash App)
  X = await p.evaluate(() => { const D = _bgTxData('T9'); return _bgTxTextMsg(D, D.calc.byId.k9, { f: { name: true, amt: true, due: false, bd: false }, note: '' }, ''); });
  ok(/Pay Zach C \$100:\nVenmo: https:\/\/venmo\.com\/zach-cole\?txn=pay&amount=100\.00/.test(X) && /Pay Tyler O \$30:\nVenmo: https:\/\/venmo\.com\/Tyler-O\?txn=pay&amount=30\.00/.test(X) && /PayPal: https:\/\/paypal\.me\/zachc\/100\.00USD/.test(X), 'reminder text: each payee with his links, amount in', X);
  ok(/breakdown/i.test(X.split('\n').slice(-1)[0]), 'breakdown line stays last', X.split('\n').slice(-1)[0]);
  // New trip form: How players pay you, filled from the profile
  await p.evaluate(() => bgTxEdit(null)); await p.waitForTimeout(400);
  X = await p.evaluate(() => ({ v: (document.getElementById('bgtf-pay-venmo') || {}).value, c: (document.getElementById('bgtf-pay-cashapp') || {}).value, before: !!document.querySelector('#bgtf-pay + .bgtf-tcard + .bdg-sheet-btns') }));
  ok(X.v === 'Tyler-O' && X.c === 'tylero' && X.before, 'New trip form: How players pay you, filled from the profile, above the buttons', X);
  await noSide('v2324 form fits');
  await p.evaluate(() => { const s = document.querySelector('#bgtf-pay'); if (s) s.scrollIntoView({ block: 'center' }); }); await p.screenshot({ path: SHOT + '/v2324_form.png', fullPage: false });
  // a new trip saves them on my row
  await p.fill('#bgtf-name', 'Pay test trip'); await p.evaluate(() => { __ops = []; }); await p.click('.bgtrip-save'); await p.waitForTimeout(1500);
  X = await p.evaluate(() => ({ rpc: __ops.filter(o => o[1] === 'trip_set_pay_handles').map(o => o[2]), trip: __db.trips.find(t => t.name === 'Pay test trip') }));
  const myRow = await p.evaluate(id => __db.trip_members.find(m => m.trip_id === id && m.user_id === 'U'), X.trip && X.trip.id);
  ok(X.trip && myRow && myRow.pay_handles && myRow.pay_handles.venmo === 'Tyler-O', 'new trip: my handles land on my row', { rpc: X.rpc, myRow });
  ok(X.rpc.some(r => r.p_member === 'a') && !X.rpc.some(r => r.p_member === 'k9'), 'profile handles reach my other trips where I collect (not trips where I only owe)', X.rpc.map(r => r.p_member));
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + ' ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
