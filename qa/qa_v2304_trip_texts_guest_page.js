// qa/qa_v2304_trip_texts_guest_page.js -- Trips Build 3 (Text who owes + guest page) + Tyler's 12/19 v2303 fixes:
// picker speed (no duplicate rows), Cost per player / deposit per player / live balance, How to pay gone.
//   node qa/qa_v2304_trip_texts_guest_page.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
    _authUser = { id: 'U' }; window.__rpc = []; window.__sms = [];
    const chain = (data) => { const o = { select: () => o, eq: () => o, in: () => o, order: () => o, limit: () => o, single: () => o, insert: () => o, update: () => o, delete: () => o, then: (r, j) => Promise.resolve({ data: data, error: null }).then(r, j) }; return o; };
    supa = { rpc: async (nm, a) => { __rpc.push([nm, a]);
        if (nm === 'trip_guest_link') return { data: 'tok_' + a.p_member + '_abcdefghijklmnopqrstuvwxyz', error: null };
        if (nm === 'trip_mark_reminded') return { data: a.p_members.length, error: null };
        if (nm === 'bg_trip_guest_page') return a.p_token === 'good_token_good_token_good' ? { data: window.__guest, error: null } : { data: null, error: null };
        return { data: null, error: null }; },
      from: (t) => chain(t === 'trip_guest_links' ? [{ member_id: 'c', last_seen: '2026-12-19T15:00:00Z' }] : []) };
    supaReady = true;
    const L = 'abcdefghijklmnopqrstuvwxyz'; const nm = i => 'Pl' + L[i % 26] + L[(i / 26 | 0) % 26] + 'yer Ma' + L[(i * 7) % 26] + L[(i * 3) % 26] + 'son';
    const names = Array.from({ length: 400 }, (_, i) => nm(i));
    window._rosterAllProfiles = names.map((x, i) => ({ id: 'u' + i, display_name: x, my_player: x })); window._rosterAllProfilesAt = Date.now() + 1e9;
    window.fetchProfiles = async () => window._rosterAllProfiles;
    window._rosterFriendSet = new Set(names.slice(0, 120).map(x => normalizeNameSegment(x)));
    localStorage.setItem('golf:roster-pick-filter', 'all');
    const t = { id: 'T1', name: 'Myrtle Beach 2027', created_by: 'U', money_flow: 'commissioner', start_date: '2027-04-08', end_date: '2027-04-11', place: 'Myrtle Beach, SC', cost_per_player: 1200, deposit_amount: 200, deposit_due: '2027-03-01', balance_due: '2027-04-01', admins: [], how_to_pay: 'OLD HOW TO PAY TEXT' };
    const mem = [{ id: 'a', trip_id: 'T1', user_id: 'U', display_name: 'Tyler OConnor' }, { id: 'b', trip_id: 'T1', user_id: 'K', display_name: 'Kevin Wells', reminded_count: 2, reminded_at: '2026-12-18T18:00:00Z' },
      { id: 'c', trip_id: 'T1', user_id: null, display_name: 'Hoon Choi' }, { id: 'e', trip_id: 'T1', user_id: 'G', display_name: 'Gregory Jackson' }];
    const pays = [{ id: 'p1', trip_id: 'T1', member_id: 'b', amount_cents: 20000, method: 'cash', paid_on: '2026-12-10', status: 'confirmed' }];
    BG_TRIPS.list = [t]; BG_TRIPS.members = { T1: mem }; BG_TRIPS.expenses = { T1: [] }; BG_TRIPS.payments = { T1: pays }; BG_TRIPS.tplayers = {};
    BG_TRIPS.calc = { T1: bgTxCalc(t, mem, [], pays, { today: '2026-12-19' }) }; BG_TRIPS.at = Date.now() + 1e9;
    window.__guest = { trip: { name: 'Myrtle Beach 2027', start_date: '2027-04-08', end_date: '2027-04-11', place: 'Myrtle Beach, SC', money_flow: 'commissioner', deposit_amount: 200, deposit_due: '2027-03-01', balance_due: '2027-04-01', commish: 'Tyler OConnor', estimate: false, categories: null, how_to_pay: 'OLD HOW TO PAY TEXT' },
      me: { name: 'Hoon Choi', share: 120000, paid: 5000, fronted: 0, owed: 115000, waiting: 0, cats: { Housing: 80000, 'Course fee': 40000 }, claimed: false },
      payments: [{ amount_cents: 5000, method: 'cash', paid_on: '2026-12-12', status: 'confirmed' }], settle: [] };
    // block real navigation to sms:
    const _href = Object.getOwnPropertyDescriptor(Location.prototype, 'href');
  });
  const cdp = await c.newCDPSession(p);

  // ---------- 1) New trip form: cost, deposit per player, live balance, no How to pay; picker speed ----------
  await p.evaluate(() => bgTxEdit(null)); await p.waitForTimeout(800);
  const F = await p.evaluate(() => ({ how: !!document.querySelector('#bgtf-how'), cost: !!document.querySelector('#bgtf-cost'), lbl: Array.from(document.querySelectorAll('.bgtrip-form .bgtrip-lbl, .bgtrip-form .bgtx-mtl')).map(x => x.textContent.trim()), bal: (document.querySelector('#bgtf-bal') || {}).textContent }));
  ok(!F.how && !F.lbl.includes('How to pay'), 'form: How to pay is gone', F);
  ok(F.cost && F.lbl.includes('Cost per player') && F.lbl.includes('Deposit') && F.lbl.includes('Balance') && F.lbl.includes('Balance due date'), 'form: Cost per player + Deposit + Balance (each beside its due date, v2333)', F.lbl);
  await p.fill('#bgtf-cost', '1200'); await p.fill('#bgtf-dep', '200');
  ok((await p.textContent('#bgtf-bal')).trim() === '$1,000', 'form: balance = 1200 - 200 live', await p.textContent('#bgtf-bal'));
  await p.fill('#bgtf-dep', '1500');
  ok(/more than the cost/.test(await p.textContent('#bgtf-bal')), 'form: deposit over cost is flagged', await p.textContent('#bgtf-bal'));
  await p.fill('#bgtf-dep', '200');
  await p.screenshot({ path: SHOT + '/v2304_form.png', fullPage: false });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  let t0 = Date.now(); await p.click('.bgtx-addp'); await p.waitForSelector('.bgtx-ap-row');
  await p.waitForTimeout(2000);
  const rows = await p.evaluate(() => ({ n: document.querySelectorAll('.bgtx-ap-row').length, uniq: new Set(Array.from(document.querySelectorAll('.bgtx-ap-row')).map(r => r.dataset.name)).size }));
  ok(rows.n === rows.uniq && rows.n <= 402, 'picker: each player listed once (was 3 copies)', rows);
  const taps = [];
  for (let i = 0; i < 4; i++) { const row = (await p.$$('.bgtx-ap-row'))[5 + i]; const s = Date.now(); await row.tap(); await p.waitForFunction(r => r.getAttribute('aria-pressed') === 'true', row); taps.push(Date.now() - s); }
  console.log('picker touch taps (6x slower CPU, includes ~300ms tool overhead):', taps.join(', '));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await p.click('#bgtx-ap-done'); await p.waitForTimeout(300);
  // Picker preserved the form values
  ok(/^1,?200(\.00)?$/.test(await p.inputValue('#bgtf-cost')) && /^200(\.00)?$/.test(await p.inputValue('#bgtf-dep')), 'form keeps cost + deposit after the picker', [await p.inputValue('#bgtf-cost'), await p.inputValue('#bgtf-dep')]);

  // ---------- 2) Trip view: estimate, deposit / balance rows, no How to pay, Text who owes button ----------
  await p.evaluate(() => { bgTxClose(); _authUser = { id: 'K' }; bgTxOpen('T1'); }); await p.waitForTimeout(400);
  const V = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { txt: s.innerText, ds: Array.from(s.querySelectorAll('.bgtx-ds-row')).map(x => x.innerText.replace(/\s+/g, ' ')), text: !!s.querySelector('.bgtx-text') }; });
  ok(/You still owe\s*\$1,000/.test(V.txt), 'player (Kevin): owes $1,000 of the $1,200 estimate', V.txt.slice(0, 200));
  ok(V.ds.length === 2 && /Deposit \$200 Paid/.test(V.ds[0]) && /Balance \$1,000 Due · Apr 1/.test(V.ds[1]), 'player box: Deposit paid / Balance due Apr 1', V.ds);
  ok(!/OLD HOW TO PAY/.test(V.txt) && !/How to pay/.test(V.txt), 'trip view: How to pay is gone', 0);
  ok(/Estimate until the expenses are added/.test(V.txt), 'player box says it is an estimate', 0);
  ok(!V.text, 'player: no Text who owes button', 0);
  await p.screenshot({ path: SHOT + '/v2304_player.png' });
  await p.evaluate(() => { _authUser = { id: 'U' }; bgTxOpen('T1'); }); await p.waitForTimeout(300);
  const H = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { text: !!s.querySelector('.bgtx-text'), txt: s.innerText }; });
  ok(H.text, 'commissioner: Text who owes on the hub', 0);
  ok(/\$1,200 each · estimate until expenses are added/.test(H.txt) && /Cost per player\s*\$1,200/.test(H.txt) && /Deposit per player/.test(H.txt), 'hub + details show the cost estimate', H.txt.slice(0, 600));
  await p.screenshot({ path: SHOT + '/v2304_hub.png' });

  // ---------- 3) Who's paid: deposit/balance line + Reminded line ----------
  await p.click('.bgtx-who'); await p.waitForTimeout(300);
  const W = await p.evaluate(() => Array.from(document.querySelectorAll('.bgtx-wt')).map(x => x.innerText.replace(/\s+/g, ' ')));
  ok(W.some(x => /Kevin/.test(x) && /Deposit paid · Balance \$1,000 left/.test(x) && /Reminded 2× · last Dec 18/.test(x)), 'Who\u2019s paid: Kevin deposit paid, balance left, reminded 2x', W);
  ok(W.some(x => /Hoon/.test(x) && /Deposit \$200 due Mar 1 · Balance \$1,000 left/.test(x)), 'Who\u2019s paid: Hoon deposit due Mar 1', W);
  ok(await p.$('.bgtx-wtext') !== null, 'Who\u2019s paid has Text who owes too', 0);
  await p.screenshot({ path: SHOT + '/v2304_who.png' });

  // ---------- 4) Text who owes: default picks, fields, preview, one each, guest link, reminded ----------
  await p.click('.bgtx-wtext'); await p.waitForTimeout(300);
  const T = await p.evaluate(() => ({ picks: _bgTxT.pick.slice(), rows: document.querySelectorAll('.bgtx-tpk').length, prev: document.querySelector('.bgtx-tprev').textContent, switches: /alert|auto-remind/i.test(document.querySelector('.bgtrip-sheet').innerText) }));
  ok(T.picks.join() === 'b,c,e' && T.rows === 3, 'Text who owes: everyone who owes ticked (not the commissioner)', T);
  ok(!T.switches, 'no in-app alert / auto-remind switches', 0);
  ok(/^Hi Kevin,\nMyrtle Beach 2027: you owe \$1,000\.\nBalance \$1,000 due Apr 1\nSee your breakdown in Bad Golf → Trips$/.test(T.prev), 'preview text for Kevin', T.prev);
  await p.click('.bgtx-tf[data-k="bd"]'); await p.fill('#bgtx-tnote', 'Venmo me @tyler'); await p.waitForTimeout(400);
  await p.screenshot({ path: SHOT + '/v2304_text.png' });
  await p.click('.bgtx-tgo'); await p.waitForTimeout(400);
  const S1 = await p.evaluate(() => ({ q: _bgTxT.q.map(x => x.body), btn: document.querySelector('.bgtx-sgo').textContent }));
  ok(S1.q.length === 3 && /Open Messages · 1 of 3/.test(S1.btn), 'send screen: Open Messages · 1 of 3', S1.btn);
  ok(/Trip cost \$1,200/.test(S1.q[0]) && /Venmo me @tyler/.test(S1.q[0]), 'breakdown + note in the text', S1.q[0]);
  ok(/See your breakdown: https:\/\/officialbadgolf\.com\/app\/\?tx=tok_c_/.test(S1.q[1]) && !/tx=/.test(S1.q[0]) && !/tx=/.test(S1.q[2]), 'only the guest gets his own link', S1.q);
  ok(/Deposit \$200 due Mar 1 · Balance \$1,000 due Apr 1/.test(S1.q[1]), 'guest text names deposit + balance', S1.q[1]);
  await p.screenshot({ path: SHOT + '/v2304_send.png' });
  // tap Open Messages (navigation to sms: is swallowed in headless)
  await p.evaluate(() => { _bgTxCanSms = () => false; navigator.clipboard.writeText = async (x) => { window.__sms.push(x); }; });
  await p.click('.bgtx-sgo'); await p.waitForTimeout(700);
  const S2 = await p.evaluate(() => ({ i: _bgTxT.i, btn: (document.querySelector('.bgtx-sgo') || {}).textContent, rpc: __rpc.filter(x => x[0] === 'trip_mark_reminded').map(x => x[1].p_members.join()), sms: __sms.length, rc: BG_TRIPS.members.T1.find(m => m.id === 'b').reminded_count }));
  ok(S2.i === 1 && /2 of 3/.test(S2.btn) && S2.rpc.join('|') === 'b' && S2.sms === 1 && S2.rc === 3, 'after the 1st: next is ready, Kevin logged reminded', S2);
  await p.click('.bgtx-sskip'); await p.waitForTimeout(200); await p.click('.bgtx-sgo'); await p.waitForTimeout(700);
  const S3 = await p.evaluate(() => ({ done: /Done/.test(document.querySelector('.bgtrip-sheet').innerText), txt: document.querySelector('.bgtrip-sheet').innerText }));
  ok(S3.done && /2 texts/.test(S3.txt), 'done screen counts 2 sent (one skipped)', S3.txt.slice(0, 120));
  // group text
  await p.evaluate(() => bgTxText('T1')); await p.waitForTimeout(200); await p.click('.bgtx-tmode[data-v="group"]'); await p.waitForTimeout(200);
  const G = await p.evaluate(() => document.querySelector('.bgtx-tprev').textContent);
  ok(/^Myrtle Beach 2027 — still owed:\nKevin W?\.? ?\$1,000|Kevin/.test(G) && /Hoon.*\$1,200/.test(G) && /Deposit \$200 due Mar 1 · Balance due Apr 1/.test(G) && !/tx=/.test(G), 'group text: whole list, no guest links', G);

  // ---------- 5) Log a payment for a guest: guest link row ----------
  await p.evaluate(() => bgTxLogPay('T1', 'c')); await p.waitForTimeout(500);
  const GL = await p.evaluate(() => (document.querySelector('.bgtx-glink') || {}).innerText || '');
  ok(/On · opened Dec 19/.test(GL) && /Turn off/.test(GL), 'guest link shows On + Turn off', GL);

  // ---------- 6) Guest page: only his numbers, deposit/balance, no How to pay, claim ----------
  await p.evaluate(() => { bgTxClose(); _authUser = null; }); await p.evaluate(() => bgTxGuestOpen('good_token_good_token_good')); await p.waitForTimeout(600);
  const GP = await p.evaluate(() => { const g = document.getElementById('bgtxg'); return { txt: g.innerText, w: g.scrollWidth, cw: g.clientWidth, btn: Array.from(g.querySelectorAll('button')).map(b => b.textContent) }; });
  ok(/You still owe\s*\$1,150/.test(GP.txt) && /Deposit \$200\s*\$150 left · Mar 1/.test(GP.txt) && /Balance \$1,000\s*Due · Apr 1/.test(GP.txt), 'guest page: owes + deposit / balance', GP.txt.slice(0, 400));
  ok(/Housing\s*\$800/.test(GP.txt) && /Course fee\s*\$400/.test(GP.txt) && /Your payments/i.test(GP.txt), 'guest page: his share by category + payments', 0);
  ok(!/How to pay|OLD HOW TO PAY|Kevin|Gregory/.test(GP.txt), 'guest page: no How to pay, no other members', 0);
  ok(GP.btn.includes('Get the free app') && GP.btn.includes('Sign in to keep this trip'), 'guest page: Get the free app + Sign in', GP.btn);
  ok(GP.w <= GP.cw + 1, 'guest page fits the phone', GP);
  await p.screenshot({ path: SHOT + '/v2304_guest.png', fullPage: true });
  await p.click('.txg-claim'); await p.waitForTimeout(300);
  const CL = await p.evaluate(() => ({ pend: localStorage.getItem('golf:pending-txclaim'), auth: document.getElementById('auth-modal').classList.contains('show'), gone: !document.getElementById('bgtxg') }));
  ok(CL.pend === 'good_token_good_token_good' && CL.auth && CL.gone, 'Sign in: token stashed, sign-in opens', CL);
  await p.evaluate(() => { document.getElementById('auth-modal').classList.remove('show'); bgTxGuestOpen('dead_token_dead_token_dead'); }); await p.waitForTimeout(400);
  ok(/This link is turned off/.test(await p.evaluate(() => document.getElementById('bgtxg').innerText)), 'dead link message', 0);
  await p.evaluate(() => bgTxGuestClose());
  // ?tx= routing
  const p2 = await c.newPage(); const e2 = []; p2.on('pageerror', e => e2.push(e.message));
  await p2.goto('file://' + FILE + '?tx=abcabcabcabcabcabcabcabc'); await p2.waitForTimeout(3000);
  const R2 = await p2.evaluate(() => ({ open: !!document.getElementById('bgtxg'), url: location.search }));
  ok(R2.open && !/tx=/.test(R2.url), '?tx= opens the guest page signed out and leaves the address bar', R2);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
