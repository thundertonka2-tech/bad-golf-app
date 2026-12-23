// qa_v2348_home_trips.js -- Home shows every trip that is under way or coming up, owed or not. Stubbed DB.
// node qa/qa_v2348_home_trips.js golf-app.html [shotdir]
const open = require('./qa_v2335_trip_page');
(async () => { const { browser, page, errs } = await open(process.argv[2] || 'golf-app.html'), dir = process.argv[3]; let n = 0; const fails = []; const ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d)); };
  const run = (trips, uid) => page.evaluate(async ([trips, uid]) => {
    const D = k => { const d = new Date(); d.setDate(d.getDate() + k); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    __db = { trips: [], trip_members: [], trip_expenses: [], trip_payments: [] };
    trips.forEach((t, i) => { const id = 'T' + i; __db.trips.push({ id, name: t.n, created_by: 'Z', admins: [], deleted: false, money_flow: 'commissioner', start_date: t.a == null ? null : D(t.a), end_date: t.a == null ? null : D(t.b), vehicles: [], canceled_at: t.x ? new Date(Date.now() - t.x * 864e5).toISOString() : null });
      ['Z', 'K'].forEach(u => __db.trip_members.push({ id: u + i, trip_id: id, user_id: u, display_name: u === 'Z' ? 'Zach Cole' : 'Kevin Wells', status: 'in', created_at: '2026-01-01' }));
      if (t.c) __db.trip_expenses.push({ id: 'e' + i, trip_id: id, kind: 'expense', amount_cents: 20000, title: 'House', category: 'Housing', paid_by: 'Z' + i, split_type: 'equal', split: { members: ['Z' + i, 'K' + i] }, created_by: 'Z', created_at: '2026-01-02' });
      if (t.p) __db.trip_payments.push({ id: 'p' + i, trip_id: id, member_id: 'K' + i, to_member_id: null, amount_cents: 10000, method: 'cash', status: 'confirmed', paid_on: D(-1), created_at: '2026-01-03' }); });
    await __as(uid); await bgTxHomeTile(); const h = document.getElementById('home-trips-tile');
    return { hidden: h.hidden, names: [...h.querySelectorAll('.bg-rt-cn')].map(x => x.textContent), btns: h.querySelectorAll('.bgtx-hb').length }; }, [trips, uid]);
  try {
    let r = await run([{ n: 'AZ', a: 165, b: 170, c: 1, p: 1 }], 'K'); ok(!r.hidden && r.names.join() === 'AZ', 'paid up, months away', r);
    r = await run([{ n: 'AZ', a: 165, b: 170, c: 1 }], 'Z'); ok(r.names.join() === 'AZ', 'commissioner sees it', r);
    r = await run([{ n: 'AZ', a: 165, b: 170 }], 'K'); ok(r.names.join() === 'AZ', 'no costs yet', r);
    r = await run([{ n: 'Now', a: -1, b: 2 }], 'K'); ok(r.names.join() === 'Now', 'under way', r);
    r = await run([{ n: 'TBD' }], 'K'); ok(r.names.join() === 'TBD', 'dates not set yet', r);
    r = await run([{ n: 'C', a: 90, b: 92 }, { n: 'Done', a: -9, b: -5 }, { n: 'A', a: -1, b: 1 }, { n: 'B', a: 30, b: 33 }, { n: 'D', a: 200, b: 201 }], 'K'); ok(r.names.join() === 'A,B,C,D,Done' && r.btns === 0 /* v2360: the card itself opens the trip */, 'soonest first, all coming up, then finished', r); if (dir) { await page.evaluate(() => { const h = document.getElementById('home-trips-tile'); h.scrollIntoView(); }); await page.waitForTimeout(300); await page.screenshot({ path: dir + '/home.png' }); }
    const wide = await page.evaluate(() => { const h = document.getElementById('home-trips-tile'); return h.scrollWidth > h.clientWidth + 1; }); ok(!wide, 'fits');
    r = await run([{ n: 'Done', a: -9, b: -5 }], 'K'); ok(r.names.join() === 'Done', 'finished stays 30 days', r); r = await run([{ n: 'Old', a: -50, b: -40 }], 'K'); ok(r.hidden, 'gone after 30', r);
    r = await run([{ n: 'X', a: 60, b: 62, x: 20 }], 'K'); ok(r.hidden, 'canceled 20 days ago, settled', r); r = await run([{ n: 'Not mine', a: 5, b: 8, c: 1 }], 'A'); ok(r.hidden, "somebody else's trip (an app admin can read it)", r); r = await run([], 'K'); ok(r.hidden, 'no trips', r);
    await run([{ n: 'I run it', a: 60, b: 62, c: 1 }], 'Z'); r = await page.evaluate(async () => { const d = __db.trip_members.find(m => m.user_id === 'Z'); d.user_id = null; await bgTxLoad(true); await bgTxHomeTile(); const h = document.getElementById('home-trips-tile'); const inTrips = (BG_TRIPS.list || []).length; await renderTripsTab(); return { hidden: h.hidden, inTrips, tab: /I run it/.test((document.getElementById('trips-body') || {}).textContent || '') }; }); ok(r.hidden && r.inTrips === 1 && r.tab, 'a trip I run but am not on: not on Home, still under Trips (v2361)', r);
    // Who's going: tap a player -> his costs, payments and what he still owes
    r = await run([{ n: 'AZ', a: 165, b: 170, c: 1 }], 'Z'); await page.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); bgTxOpen('T0', 'exp'); }); const w = ms => page.waitForTimeout(ms || 400), txt = () => page.evaluate(() => __txt()); await w();
    await page.locator('.bgtx-ptap[data-m="K0"]').click(); await w(); let t = await txt(); ok(/Kevin Wells Still owes \$100/.test(t) && /House \$100/.test(t) && /Payments Nothing yet/i.test(t) && /Log a payment/.test(t), 'player page', t);
    await page.locator('.bgtx-pllog').click(); await w(); t = await txt(); ok(/Log a payment/.test(t) && /Full \$100/.test(t), 'log', t); await page.locator('.bgtx-psave').click(); await w(700); t = await txt(); ok(/Kevin Wells Paid in full/.test(t) && /Still owes \$0/.test(t), 'back on his page, paid', t);
    await page.locator('.bgtx-back').first().click(); await w(); ok(/Who’s going/i.test(await txt()), 'back to the trip'); await page.locator('.bgtx-ptap[data-m="Z0"]').click(); await w(); t = await txt(); ok(/Zach Cole Commissioner/.test(t) && !/Log a payment/.test(t) && /Fronted \$200/.test(t), 'the commissioner', t);
    await page.evaluate(async () => { await __as('K'); bgTxOpen('T0', 'exp'); }); await w(); await page.locator('.bgtx-ptap[data-m="Z0"]').click(); await w(); ok(!/Log a payment/.test(await txt()) && /Zach Cole/.test(await txt()), 'a player can look, not log');
  } catch (e) { fails.push('CRASH ' + e.message.slice(0, 300)); }
  if (errs.length) fails.push('page errors ' + errs.slice(0, 3)); console.log((n - fails.length) + '/' + n + (fails.length ? '\n' + fails.join('\n') : '')); await browser.close(); process.exit(fails.length ? 1 : 0); })();
