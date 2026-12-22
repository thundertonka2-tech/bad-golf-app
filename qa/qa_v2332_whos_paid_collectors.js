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
  // v2332: several collectors -- a chip per collector, only the person who gets the money can log it
  await p.evaluate(async () => {
    const DB = __db;
    DB.trips.push({ id: 'T9', name: 'Lake trip', tournament_id: null, created_by: 'Z', money_flow: 'commissioner', start_date: '2027-02-01', end_date: '2027-02-03', admins: ['U'], deleted: false });
    DB.trip_members.push({ id: 'z9', trip_id: 'T9', user_id: 'Z', display_name: 'Zach Cole', created_at: '1' }, { id: 'u9', trip_id: 'T9', user_id: 'U', display_name: 'Tyler OConnor', created_at: '2' }, { id: 'k9', trip_id: 'T9', user_id: 'K', display_name: 'Kevin Wells', created_at: '3' });
    DB.trip_expenses.push({ id: 'h9', trip_id: 'T9', kind: 'expense', amount_cents: 30000, title: 'House', category: 'Housing', paid_by: 'z9', split_type: 'equal', split: { members: ['z9', 'u9', 'k9'] }, created_by: 'Z', created_at: '2026-12-01' },
      { id: 'f9', trip_id: 'T9', kind: 'expense', amount_cents: 9000, title: 'Groceries', category: 'Food', paid_by: 'u9', split_type: 'equal', split: { members: ['z9', 'u9', 'k9'] }, created_by: 'U', created_at: '2026-12-02' });
    await bgTxLoad(true); bgTxWho('T9', 'all');
  });
  await p.waitForTimeout(600);
  let X = await p.evaluate(() => ({ chips: [...document.querySelectorAll('.bgtx-wchips .bgtx-wf')].map(b => b.textContent.trim()), tap: [...document.querySelectorAll('.bgtx-wt.is-tap')].map(t => t.dataset.m) }));
  ok(X.chips.join('|') === 'All|Owes me|Owes Zach C|Paid', 'chips: All · Owes me · Owes Zach C · Paid', X.chips);
  ok(X.tap.sort().join() === 'k9,u9,z9', 'v2347: a co-admin can open everybody (logs money paid to the commissioner)', X.tap);
  await p.click('.bgtx-wf[data-f="to:u9"]'); await p.waitForTimeout(300);
  X = await p.evaluate(() => [...document.querySelectorAll('.bgtx-wt')].map(t => t.innerText.replace(/\s+/g, ' ')));
  ok(X.length === 2 && X.every(t => /Owes you \$30/.test(t)), 'Owes me: Kevin and Zach, $30 each', X);
  X = await p.evaluate(() => ({ tot: (document.querySelector('.bgtx-wtot') || {}).innerText, plain: /Pay back directly/i.test(document.querySelector('#bgtrip-ov').innerText) }));
  ok(/Owed to you/.test(X.tot || '') && /2 players/.test(X.tot) && /\$60/.test(X.tot) && !X.plain, 'v2339: Owes me leads with the total, no second plain list', X);
  await p.click('.bgtx-wf[data-f="to:z9"]'); await p.waitForTimeout(300);
  X = await p.evaluate(() => [...document.querySelectorAll('.bgtx-wt')].map(t => ({ t: t.innerText.replace(/\s+/g, ' '), tap: t.classList.contains('is-tap') })));
  ok(X.length === 2 && X.some(x => /Kevin/.test(x.t) && /Owes Zach C \$100/.test(x.t)), 'Owes Zach: Kevin $100 (and me)', X);
  X = await p.evaluate(() => ({ tot: (document.querySelector('.bgtx-wtot') || {}).innerText, plain: /Pay back directly/i.test(document.querySelector('#bgtrip-ov').innerText) })); ok(/Owed to Zach C/.test(X.tot || '') && /\$200/.test(X.tot) && !X.plain, "v2339: Zach's chip shows only what goes to Zach", X);
  await p.screenshot({ path: SHOT + '/v2332_whos_paid.png' });
  await p.click('.bgtx-wf[data-f="to:u9"]'); await p.waitForTimeout(300);
  await p.click('.bgtx-wt.is-tap[data-m="k9"]'); await p.waitForTimeout(400);
  X = await p.evaluate(() => document.querySelector('#bgtrip-ov').innerText);
  ok(/He paid you/i.test(X) && !/Log a payment/.test(X), 'tapping Kevin opens my own "He paid you" sheet, not Log a payment', X.slice(0, 300));
  X = await p.evaluate(() => { bgTxLogPay('T9', 'k9'); return document.querySelector('#bgtrip-ov').innerText; });
  ok(!/Log a payment/.test(X), 'Log a payment (to the commissioner) is closed to me', X.slice(0, 200));
  // my box names who I pay, no Log my payment button
  X = await p.evaluate(async () => { await bgTxOpen('T9', 'exp'); await new Promise(r => setTimeout(r, 400)); return document.querySelector('#bgtrip-ov .bgtrip-sheet').innerText; });
  ok(/Who you pay/i.test(X) && /Zach C/.test(X) && /hasn.t added how to pay him yet/.test(X) && !/Log my payment/.test(X), 'my box: Who you pay names Zach even with no pay apps', X.slice(0, 500));
  // Owed to you: each player shows what he has paid you and what is left; a player paid up stays, marked Paid
  X = await p.evaluate(async () => { __db.trip_payments.push({ id: 'py1', trip_id: 'T9', member_id: 'k9', to_member_id: 'u9', amount_cents: 1000, status: 'confirmed', paid_on: '2027-01-10', method: 'cash' },
      { id: 'py2', trip_id: 'T9', member_id: 'z9', to_member_id: 'u9', amount_cents: 3000, status: 'confirmed', paid_on: '2027-01-11', method: 'cash' });
    BG_TRIPS.list = null; await bgTxLoad(true); await bgTxOpen('T9', 'exp'); await new Promise(r => setTimeout(r, 400));
    const t = [...document.querySelectorAll('#bgtrip-ov .bgtx-ott')].map(b => b.innerText.replace(/\s+/g, ' ')); document.querySelector('#bgtrip-ov .bgtx-otm').scrollIntoView({ block: 'center' }); return t; });
  ok(X.length === 2 && X.some(t => /Kevin/.test(t) && /\$20/.test(t) && /\$10 paid so far/.test(t)) && X.some(t => /Zach/.test(t) && /Paid ✓/.test(t) && /\$30 paid/.test(t)), 'Owed to you: Kevin $20 left, $10 paid so far; Zach Paid ✓ $30 paid', X);
  // v2332 (Tyler 12/21): the ✕ on a player's sheet goes where Back goes (the trip), not Home
  X = await p.evaluate(async () => { bgTxOweSheet('T9', 'z9'); await new Promise(r => setTimeout(r, 300)); const a = !!document.querySelector('#bgtrip-ov .bgtx-ows'); document.querySelector('#bgtrip-ov .bgtx-xtop').click(); await new Promise(r => setTimeout(r, 500)); const ov = document.getElementById('bgtrip-ov'); return { a, open: !!(ov && ov.querySelector('.bgtrip-sheet')), still: !!document.querySelector('#bgtrip-ov .bgtx-ows'), owed: !!document.querySelector('#bgtrip-ov .bgtx-ott') }; });
  ok(X.a && X.open && !X.still && X.owed, 'the ✕ on a player sheet goes back to the trip, like Back', X);
  X = await p.evaluate(() => { const D = _bgTxData('T9'); return D.exps.map(e => _bgTxExpRow(D, e)).join(' '); });
  ok(!/object Object/.test(X) && /paid by/.test(X), 'expense rows show the day, never [object Object]', X.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300));
  await p.screenshot({ path: SHOT + '/v2332_owed_paid.png' });
  // as the commissioner Zach: every tile opens Log a payment
  X = await p.evaluate(async () => { _authUser = { id: 'Z' }; BG_TRIPS.list = null; await bgTxLoad(true); bgTxWho('T9', 'all'); await new Promise(r => setTimeout(r, 400)); return [...document.querySelectorAll('.bgtx-wt.is-tap')].map(t => t.dataset.m).sort(); });
  ok(X.join() === 'k9,u9', 'the commissioner can log payments from Kevin and me', X);
  console.log(errs.length ? 'errors ' + errs.slice(0, 3) : '');
  fails.forEach(f => console.log('  ✗ ' + f)); console.log((fails.length ? 'FAIL' : 'PASS') + ' ' + (n - fails.length) + '/' + n); await b.close(); process.exit(fails.length ? 1 : 0);
})();
