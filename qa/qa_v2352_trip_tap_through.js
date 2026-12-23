// qa_v2352_trip_tap_through.js -- trip summary players / categories and "Your share" lines open the costs behind them; a cost can be changed and Back returns.
// node qa/qa_v2352_trip_tap_through.js golf-app.html [shotdir]
const open = require('./qa_v2335_trip_page');
(async () => { const { browser, page, errs } = await open(process.argv[2] || 'golf-app.html'), dir = process.argv[3]; let n = 0; const fails = []; const ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
  const w = ms => page.waitForTimeout(ms || 350), txt = () => page.evaluate(() => __txt()), shot = async f => { if (dir) await page.screenshot({ path: dir + '/' + f + '.png' }); };
  const load = uid => page.evaluate(async uid => {
    const mem = ['Z', 'K', 'B'], ids = mem.map(x => x + '0');
    __db = { trips: [{ id: 'T0', name: 'AZ', created_by: 'Z', admins: [], deleted: false, money_flow: 'commissioner', start_date: '2027-05-01', end_date: '2027-05-05', vehicles: [] }],
      trip_members: mem.map((u, i) => ({ id: u + '0', trip_id: 'T0', user_id: u, display_name: ['Zach Cole', 'Kevin Wells', 'Boo Huff'][i], status: 'in', created_at: '2026-01-0' + (i + 1) })),
      trip_expenses: [['e1', 60000, 'House', 'Housing', ids], ['e2', 9000, 'Dinner', 'Food', ids], ['e3', 4000, 'Kevin extra', 'Food', ['K0']]].map((e, i) => ({ id: e[0], trip_id: 'T0', kind: 'expense', amount_cents: e[1], title: e[2], category: e[3], paid_by: 'Z0', split_type: e[4].length === 3 ? 'equal' : 'pick', split: { members: e[4] }, created_by: 'Z', created_at: '2026-01-0' + (i + 4) })), trip_payments: [] };
    await __as(uid); document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); bgTxOpen('T0', 'sum'); }, uid);
  try {
    await load('Z'); await w(); await shot('sum');
    ok(await page.locator('[data-tmem]').count() === 3, 'a tap target per player');
    ok(await page.evaluate(() => [...document.querySelectorAll('.bgtx-tapr')].every(e => e.getBoundingClientRect().height >= 40) && document.querySelector('.bgtrip-sheet').scrollWidth <= document.querySelector('.bgtrip-sheet').clientWidth + 1), 'big enough, no sideways scroll');
    await page.locator('[data-tmem="K0"]').click(); await w(); let t = await txt(); ok(/Kevin Wells Still owes \$270/.test(t) && /House \$200/.test(t) && /Kevin extra \$40/.test(t) && /\+ Add expense/.test(t) && /Log a payment/.test(t), 'player page', t); await shot('player');
    await page.locator('[data-texp="e3"]').click(); await w(); t = await txt(); ok(/Edit expense/.test(t), 'cost opens to edit', t);
    await page.fill('#bgtx-amt', '50'); await page.locator('.bgtx-xsave, .bgtx-esave').first().click().catch(async () => { await page.evaluate(() => [...document.querySelectorAll('#bgtrip-ov button')].find(b => /^Save/.test(b.textContent.trim())).click()); }); await w(900);
    t = await txt(); ok(/Kevin Wells Still owes \$280/.test(t) && /Kevin extra \$50/.test(t), 'saved, back on his page', t);
    await page.locator('[data-texp="e1"]').click(); await w(); await page.locator('.bgtx-back, .bgtx-xcancel').first().click(); await w(); t = await txt(); ok(/Kevin Wells Still owes/.test(t), 'Back from a cost returns to him', t);
    await page.locator('.bgtx-pladd').click(); await w(); ok(await page.evaluate(() => _bgTxX && !_bgTxX.eid && _bgTxX.split === 'pick' && _bgTxX.pick.join() === 'K0'), 'Add expense starts with only him in');
    await page.locator('.bgtx-back').first().click(); await w(); ok(/Kevin Wells/.test(await txt()), 'back to him again'); await page.locator('.bgtx-back').first().click(); await w(); t = await txt(); ok(/By category/i.test(t) && /Players/i.test(t), 'then back to the summary', t);
    await page.locator('[data-tcat="Food"]').click(); await w(); t = await txt(); ok(/Food 2 · \$140/.test(t) && /Dinner/.test(t), 'category opens its costs', t);
    await page.locator('.bgtx-erow[data-exp="e2"]').click(); await w(); ok(/Edit expense/.test(await txt()), 'edit from the list'); await page.locator('.bgtx-back').first().click(); await w(); ok(/Food 2/.test(await txt()), 'back to the list'); await page.locator('.bgtx-back').first().click(); await w(); ok(/By category/i.test(await txt()), 'back to the summary');
    // v2356 (Tyler 12/23): a payment that does not cover it says so on the button, while he types
    { await page.evaluate(() => bgTxLogPay('T0', 'K0')); await w(); const lab = () => page.evaluate(() => document.querySelector('.bgtx-psave').textContent); const full = await lab(); await page.locator('.bgtx-pa[data-a="other"]').click(); await w(); await page.locator('#bgtx-pamt').fill('50'); const part = await lab(); await shot('part'); await page.locator('#bgtx-pamt').fill(String(await page.evaluate(() => _bgTxData('T0').calc.byId.K0.owedC / 100))); const all = await lab(); ok(/paid in full/.test(full) && part === 'Mark as partly paid' && /paid in full/.test(all), 'button follows the amount', [full, part, all]);
      await page.locator('#bgtx-pamt').fill('50'); await page.locator('.bgtx-psave').click(); await w(600); ok(await page.evaluate(() => { const x = __db.trip_payments || []; return x.length === 1 && x[0].amount_cents === 5000; }), 'one tap saves the $50'); }
    // a player: Your share lines open; he can look, not change
    await load('K'); await w(); await page.evaluate(() => bgTxOpen('T0', 'exp')); await w(); await shot('share'); await page.locator('.bgtx-me [data-tcat="Housing"]').click(); await w(); ok(/Housing 1 · \$600/.test(await txt()), 'Your share line opens', await txt());
    await page.locator('.bgtx-erow').first().click(); await w(); t = await txt(); ok(/Split/i.test(t) && !/Edit expense|Delete expense/.test(t), 'player only looks', t);
    await page.evaluate(() => bgTxOpen('T0', 'sum')); await w(); await page.locator('[data-tmem="B0"]').click(); await w(); t = await txt(); ok(/Boo Huff/.test(t) && !/Add expense|Log a payment/.test(t), 'player looks at another player, no buttons', t);
    await page.evaluate(() => { bgTxClose(); bgTxOpen('T0', 'exp'); }); await w(); ok(/Expenses/i.test(await txt()) && await page.evaluate(() => !_bgTxRet), 'closing forgets where it came from');
  } catch (e) { fails.push('CRASH ' + e.message.slice(0, 300)); }
  if (errs.length) fails.push('page errors ' + errs.slice(0, 3)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + (fails.length ? '\n' + fails.join('\n') : '')); await browser.close(); process.exit(fails.length ? 1 : 0); })();
