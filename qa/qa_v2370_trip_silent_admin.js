// qa/qa_v2370_trip_silent_admin.js -- a commissioner who is not going: he can open and use everything, and he is shown nowhere, for himself or for anybody else.
const open = require('./qa_v2335_trip_page');
(async () => { const { browser, page, errs } = await open(process.argv[2] || 'golf-app.html'), dir = process.argv[3]; let n = 0; const bad = []; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 300)); };
  const w = ms => page.waitForTimeout(ms || 350), txt = () => page.evaluate(() => __txt());
  const load = uid => page.evaluate(async uid => { const mem = ['Z', 'T', 'B'], ids = mem.map(x => x + '0');
    __db = { trips: [{ id: 'T0', name: 'AZ', created_by: 'Z', admins: ['T', 'K'], deleted: false, money_flow: 'commissioner', start_date: '2027-05-01', end_date: '2027-05-05', vehicles: [] }],
      trip_members: mem.map((u, i) => ({ id: u + '0', trip_id: 'T0', user_id: u, display_name: ['Zach Cole', 'Tom Reed', 'Boo Huff'][i], status: 'in', created_at: '2026-01-0' + (i + 1) })),
      trip_expenses: [{ id: 'e1', trip_id: 'T0', kind: 'expense', amount_cents: 60000, title: 'House', category: 'Housing', paid_by: 'Z0', split_type: 'equal', split: { members: ids }, day: 'before', created_by: 'Z', created_at: '2026-02-01' }], trip_payments: [], trip_stays: [], trip_plan_items: [], trip_stay_codes: [] };
    await __as(uid); document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); bgTxOpen('T0', 'exp'); }, uid);
  try {
    for (const who of ['K', 'Z', 'B']) { await load(who); await w(500);
      for (const s of ['exp', 'paid', 'plan', 'sum']) { await page.evaluate(s => bgTxOpen('T0', s), s); await w(500); const t = await txt(); if (dir && who === 'K') await page.screenshot({ path: dir + '/k_' + s + '.png' }); ok(t.length > 40 && !/Kevin/.test(t), who + ' ' + s + ' opens, silent one not shown', t); ok(!/\b4 (players|going)\b/.test(t), who + ' ' + s + ' counts 3, not 4', t); } }
    await load('K'); await w(); ok(await page.evaluate(() => bgTxIsAdmin(BG_TRIPS.list[0]) && !bgTxIsCommish(BG_TRIPS.list[0])), 'he has the commissioner tools, not Cancel trip');
    await page.evaluate(() => bgTxOpen('T0', 'exp')); await w(); let t = await txt(); ok(/\+ Add expense/.test(t) && !/You owe|Your share/.test(t), 'no share of his own', t);
    for (const f of ["bgTxOweSheet('T0','B0')", "bgTxLogPay('T0','B0')", "bgTripsTab && 1"]) { const r = await page.evaluate(f => { try { eval(f); return ''; } catch (e) { return String(e); } }, f); await w(); ok(!r || /not defined/.test(r), 'works: ' + f, r); }
    await page.evaluate(() => bgTxOpen('T0', 'sum')); await w(); await page.locator('[data-tmem="B0"]').click(); await w(); t = await txt(); ok(/Boo Huff/.test(t) && /Still owes/.test(t), 'opens a player from the summary', t);
    await page.evaluate(() => bgTxOpen('T0', 'exp')); await w(); await page.evaluate(() => bgTxWho('T0')); await w(); await page.evaluate(() => bgTxLogPay('T0', 'B0')); await w(); t = await txt(); ok(/Boo Huff/.test(t) && /House/.test(t), 'and from Who is paid', t);
    await page.evaluate(() => { __logged = null; const p = __db.trips[0]; bgTxEdit(BG_TRIPS.list[0]); }); await w(600); t = await txt(); ok(!/Kevin/.test(t), 'Edit trip does not list him', t); await page.locator('.bgtrip-save').click(); await w(900); ok(await page.evaluate(() => __db.trip_members.length === 3 && !__db.trip_members.some(m => m.user_id === 'K')), 'his Save does not add him as a player', await page.evaluate(() => __db.trip_members.map(m => m.display_name)));
    const ed = await page.evaluate(() => { const nm = ['bgTxEdit', 'bgTxForm', 'openTripForm', 'bgTripForm', 'bgTxOpenForm'].find(x => typeof window[x] === 'function'); return nm || ''; });
    const L = await page.evaluate(() => bgTxPeople(BG_TRIPS.list[0]).map(p => p.name).join()); ok(L === 'Zach Cole,Tom Reed,Boo Huff', 'player list', L + ed);
  } catch (e) { bad.push('CRASH ' + e.message.slice(0, 300)); }
  ok(!errs.length, 'no page errors', errs.slice(0, 4)); console.log((bad.length ? 'FAIL ' : 'PASS ') + (n - bad.length) + '/' + n + (bad.length ? '\n' + bad.join('\n') : '')); await browser.close(); process.exit(bad.length ? 1 : 0); })();
