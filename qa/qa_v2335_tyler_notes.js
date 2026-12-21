// qa/qa_v2335_tyler_notes.js -- Tyler 12/21: plan add = commissioner only; a player's flight wins over the commissioner's;
// Player view shows his share; sheets fill the screen up to 900 px; the app's code text leaves the page; note for Bad Golf.
//   node qa/qa_v2335_tyler_notes.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  const c = await b.newContext({ viewport: { width: 678, height: 779 }, colorScheme: 'dark' }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => [...document.scripts].every(s => s.src || s.textContent.length < 100000)), 'app code text dropped after load');
  const src = require('fs').readFileSync(FILE, 'utf8');
  ok(src.includes("TT('Note for Bad Golf (optional)')") && !src.includes("TT('Note for Kevin"), 'note for Bad Golf');
  await p.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); try { localStorage.removeItem('bg_tx_view'); } catch (e) {}
    const FX = window.FX = { trips: [{ id: 'T1', name: 'Florida Showdown', tournament_id: null, created_by: 'U', money_flow: 'commissioner', start_date: '2026-12-28', end_date: '2026-12-31', place: 'Torrey Pines', admins: [], deleted: false, plan_imported: true }],
      trip_members: [['a', 'U', 'Tyler OConnor'], ['b', 'K', 'Bob Vandyke'], ['c', 'G', 'Big Bets'], ['d', null, 'Guest Guy']].map(m => ({ id: m[0], trip_id: 'T1', user_id: m[1], display_name: m[2], status: 'in' })),
      trip_expenses: [{ id: 'e1', trip_id: 'T1', kind: 'expense', amount_cents: 200000, title: 'Housing', category: 'Housing', paid_by: 'a', split_type: 'equal', split: { members: ['a', 'b', 'c', 'd'] }, created_by: 'U' }],
      trip_payments: [], trip_stays: [], trip_stay_codes: [],
      trip_plan_items: [{ id: 'f1', trip_id: 'T1', day: '1', time: '10:00', kind: 'flight', title: '100', data: { who: ['b', 'c', 'd'], fdir: 'in', airline: 'AA' }, created_by: 'U' },
        { id: 'f2', trip_id: 'T1', day: '1', time: '13:15', kind: 'flight', title: '222', data: { who: ['b', 'd'], fdir: 'in', airline: 'WN' }, created_by: 'K' },
        { id: 'f3', trip_id: 'T1', day: '4', time: '18:00', kind: 'flight', title: '300', data: { who: ['b'], fdir: 'out', airline: 'AA' }, created_by: 'U' }] };
    const q = t => { let rows = (FX[t] || []).slice(), one = false; const o = { then(f, g) { return Promise.resolve({ data: one ? (rows[0] || null) : JSON.parse(JSON.stringify(rows)), error: null }).then(f, g); } };
      ['select', 'order', 'limit', 'is', 'not', 'or', 'neq', 'gte', 'lte', 'ilike', 'range'].forEach(k => o[k] = () => o); o.eq = (k, v) => { rows = rows.filter(r => String(r[k]) === String(v)); return o; }; o.in = (k, v) => { rows = rows.filter(r => v.map(String).includes(String(r[k]))); return o; }; o.maybeSingle = o.single = () => { one = true; return o; }; return o; };
    supa = { from: q, rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: {} }) }, channel() { const x = { on() { return x; }, subscribe() { return x; }, unsubscribe() {} }; return x; }, removeChannel() {} }; window.supa = supa;
  });
  const as = (uid, view, fn) => p.evaluate(async ([uid, view, fn]) => { _authUser = { id: uid }; if (view) localStorage.setItem('bg_tx_view', view); else localStorage.removeItem('bg_tx_view'); await bgTxLoad(true); await window[fn]('T1', fn === 'bgTxOpen' ? 'exp' : undefined); await new Promise(r => setTimeout(r, 500));
    const s = document.querySelector('#bgtrip-ov .bdg-sheet'), r = s.getBoundingClientRect(); return { t: s.innerText, add: !!s.querySelector('.bgtx-additem'), fl: !!s.querySelector('.bgtx-addfl'), x: r.x, w: r.width, h: r.height, sw: s.scrollWidth - s.clientWidth, who: _bgTxPlanItems('T1').filter(i => i.kind === 'flight').map(i => i.id + ':' + i.data.who.join('')) }; }, [uid, view, fn]);
  let r = await as('U', 'commish', 'bgTxPlan'); await p.screenshot({ path: SHOT + '/z_plan_commish.png' });
  ok(r.add && r.fl, 'commissioner: + Add to the plan and + Flight', r);
  ok(r.who.join() === 'f1:c,f2:bd,f3:b', 'player flights win per direction; the leaving flight stays', r.who);
  ok(r.x <= 0.5 && r.w >= 662 && r.h >= 778 && r.sw <= 0, 'full view at 678 px', [r.x, r.w, r.h, r.sw]);
  r = await as('U', 'player', 'bgTxPlan'); ok(!r.add && r.fl, 'Player view: no + Add to the plan, + Flight stays', [r.add, r.fl]);
  r = await as('K', null, 'bgTxPlan'); ok(!r.add && r.fl, 'a player: no + Add to the plan, + Flight stays', [r.add, r.fl]);
  r = await as('U', 'player', 'bgTxOpen'); await p.screenshot({ path: SHOT + '/z_player.png' }); ok(!/the commissioner|collected/i.test(r.t.split(/EXPENSES/i)[0]) && /Your share/i.test(r.t) && r.t.includes('$500'), 'Player view: his share', r.t.slice(0, 300));
  r = await as('U', 'commish', 'bgTxOpen'); ok(/re the commissioner/.test(r.t), 'Commissioner view keeps the totals', r.t.slice(0, 200));
  await p.evaluate(() => { FX.trip_plan_items = FX.trip_plan_items.filter(x => x.id !== 'f2'); }); r = await as('U', 'commish', 'bgTxPlan'); ok(r.who.join() === 'f1:bcd,f3:b', "deleting the player's flight brings the commissioner's back", r.who);
  ok(!errs.length, 'no page errors', errs);
  console.log(fails.length ? 'FAILED ' + fails.length + ' of ' + n + ':\n  ' + fails.join('\n  ') : 'PASS ' + n + '/' + n); await b.close(); process.exit(fails.length ? 1 : 0);
})();
