// qa/qa_v2318_trip_link.js -- v2318: link a trip made before the tourney (Expenses tab, link sheet,
// Edit trip on a plain trip, Unlink, Trip row summary, one-time suggestion). Mock DB, 390 px dark.
//   node qa/qa_v2318_trip_link.js golf-app.html [shotdir]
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

  // 1) linkable = my plain trips, not ended over a week ago, not someone else's
  let X = await p.evaluate(() => bgTxLinkable().map(t => t.id).sort());
  ok(X.join() === 'T2,T3', 'linkable trips: my plain upcoming ones', X);

  // 2) Expenses tab offers "Use an existing trip"
  X = await p.evaluate(async () => {
    const el = document.createElement('div'); el.innerHTML = '<div id="evp-exp-body"></div>'; document.body.appendChild(el);
    const S = { el: el, tid: 'TT2', tab: 'exp' }; _bgEvp = S; BG_TRIPS.tourneys.TT2 = __db.tournaments[1];
    window._bgEvpStepDown = f => f();
    await bgTxEvpExp(S);
    const out = { setup: !!el.querySelector('.bgtrip-evp-setup'), link: !!el.querySelector('.bgtrip-evp-link') };
    el.querySelector('.bgtrip-evp-link').click(); await new Promise(r => setTimeout(r, 400));
    _bgEvp = null; el.remove(); return out;
  });
  ok(X.setup && X.link, 'Expenses tab: Set up trip money + Use an existing trip', X);
  let T = await sheetTxt();
  ok(/Link a trip/.test(T) && /Scottsdale boys trip/.test(T) && /Vegas weekend/.test(T) && !/Kevin trip/.test(T) && !/Old trip/.test(T), 'link sheet lists my plain trips', T);
  X = await p.evaluate(() => Array.from(document.querySelectorAll('.bgtx-lk')).map(w => w.dataset.link + (w.querySelector('.bgtx-lk-tag') ? '*' : '')));
  ok(X.join() === 'T2*,T3', 'trip with matching dates first, tagged Dates match', X);
  ok(/Make a new trip/.test(T) && /Cancel/.test(T), 'Make a new trip + Cancel', T);
  await noSide('link sheet'); await p.screenshot({ path: SHOT + '/v2318_link_sheet.png' });

  // 3) tap the trip -> confirm -> link RPC -> opens the trip, now a tourney trip
  await p.evaluate(() => { __ops = []; }); await p.click('.bgtx-lk[data-link="T2"] .bgtrip-open'); await p.waitForTimeout(700);
  X = await p.evaluate(() => ({ ops: __ops.filter(o => o[0] === 'rpc').map(o => o[1] + ':' + JSON.stringify(o[2])), conf: window.__lastConfirm, tid: (BG_TRIPS.list.find(t => t.id === 'T2') || {}).tournament_id }));
  ok(X.ops.some(o => o === 'trip_link_tourney:{"p_trip":"T2","p_tourney":"TT2"}'), 'link RPC with trip + tourney', X.ops);
  ok(X.conf && X.conf[1] === 'Link the trip?' && /keep their splits/.test(X.conf[0]), 'confirm explains the merge', X.conf);
  ok(X.tid === 'TT2', 'trip list reloaded with the link', X.tid);
  T = await sheetTxt(); ok(/Scottsdale boys trip/.test(T) && /Expenses/.test(T), 'trip opens after linking', T.slice(0, 200));

  // 4) Edit trip on a linked trip (I own it + run the tourney): fixed tourney + Unlink
  await p.evaluate(async () => { BG_TRIPS.tourneys.TT2 = __db.tournaments[1]; await bgTxEdit(BG_TRIPS.list.find(t => t.id === 'T2')); }); await p.waitForTimeout(400);
  X = await p.evaluate(() => ({ fixed: (document.querySelector('.bgtrip-fixed') || {}).innerText, sel: !!document.querySelector('#bgtf-tour'), un: !!document.querySelector('.bgtf-unlink') }));
  ok(X.fixed === 'Desert Classic' && !X.sel && X.un, 'linked trip: tourney fixed, Unlink shown', X);
  await noSide('edit linked'); await p.screenshot({ path: SHOT + '/v2318_edit_linked.png' });
  await p.evaluate(() => { __ops = []; }); await p.click('.bgtf-unlink'); await p.waitForTimeout(700);
  X = await p.evaluate(() => ({ ops: __ops.filter(o => o[0] === 'rpc').map(o => o[1]), conf: window.__lastConfirm, tid: (BG_TRIPS.list.find(t => t.id === 'T2') || {}).tournament_id }));
  ok(X.ops.indexOf('trip_unlink_tourney') >= 0 && X.conf[1] === 'Unlink the tourney?' && !X.tid, 'Unlink: confirm + RPC + plain again', X);

  // 5) Edit trip on a plain trip: tourney select is open; picking + Save links on the server, people untouched
  await p.evaluate(async () => { await bgTxEdit(BG_TRIPS.list.find(t => t.id === 'T2')); }); await p.waitForTimeout(500);
  X = await p.evaluate(() => { const s = document.querySelector('#bgtf-tour'); return s ? Array.from(s.options).map(o => o.textContent) : null; });
  ok(X && X.indexOf('Desert Classic') >= 0 && X.indexOf('Someone else\u2019s cup') < 0 && X.indexOf('Ryder Cup 2027') < 0, 'plain trip: picker lists my tourneys without a trip', X);
  const before = await p.evaluate(() => _bgTxF.people.map(x => x.name).join());
  await p.selectOption('#bgtf-tour', 'TT2'); await p.waitForTimeout(300);
  X = await p.evaluate(() => ({ ppl: _bgTxF.people.map(x => x.name).join(), los: _bgTxF._linkOnSave, start: document.querySelector('#bgtf-start').value }));
  ok(X.los && X.ppl === before && X.start === '2027-04-08', 'pick a tourney: people + dates unchanged until Save', [X, before]);
  await p.evaluate(() => { __ops = []; });
  await p.evaluate(() => { const b = Array.from(document.querySelectorAll('#bgtrip-ov .bdg-sheet-btns .bg-btn')).find(x => /Save/.test(x.textContent)); b.click(); }); await p.waitForTimeout(900);
  X = await p.evaluate(() => ({ ops: __ops.map(o => o[0] + ':' + o[1] + (o[0] === 'update' ? ':' + JSON.stringify(o[2]) : '')), tid: (BG_TRIPS.list.find(t => t.id === 'T2') || {}).tournament_id, toast: (document.querySelector('.toast,#toast,.bg-toast') || {}).textContent }));
  ok(X.ops.some(o => /^update:trips:/.test(o) && !/tournament_id/.test(o)), 'save: trip row updated without touching the link', X.ops);
  ok(X.ops.indexOf('rpc:trip_link_tourney') >= 0 && X.tid === 'TT2', 'save: link RPC ran', X);
  ok(!X.ops.some(o => /^insert:trip_members/.test(o)), 'save: no member rows added by the app (server merges)', X.ops);

  // 6) Trip row on the tourney checklist names the linked trip; the old Trip button opens the trip
  X = await p.evaluate(() => bgTripSummary(__db.tournaments[1]));
  ok(/Scottsdale boys trip/.test(X), 'Trip row names the linked trip', X);
  await p.evaluate(async () => { bgTxClose(); await supa.rpc('trip_unlink_tourney', { p_trip: 'T2' }); await bgTxLoad(true); });
  X = await p.evaluate(() => bgTripSummary(__db.tournaments[1]));
  ok(/Part of a trip\? Link it or make one/.test(X), 'Trip row with no trip: offers to link', X);
  await p.evaluate(async () => { _t2Current = __db.tournaments[1]; await bgTripForTourneyOpen(__db.tournaments[1]); }); await p.waitForTimeout(400);
  T = await sheetTxt(); ok(/Link a trip/.test(T) && /Make a new trip/.test(T), 'tourney Trip button: link sheet when I have plain trips', T.slice(0, 200));
  await p.evaluate(() => bgTxClose());

  // 7) one-time suggestion when the tourney falls inside a trip
  await p.evaluate(() => { __ops = []; window.__lastConfirm = null; });
  await p.evaluate(async () => { _t2Current = __db.tournaments[1]; await bgTxSuggestLink(__db.tournaments[1]); }); await p.waitForTimeout(500);
  X = await p.evaluate(() => ({ conf: window.__lastConfirm, ops: __ops.filter(o => o[0] === 'rpc').map(o => o[1] + ':' + (o[2] || {}).p_trip) }));
  ok(X.conf && X.conf[1] === 'Part of a trip?' && X.ops.indexOf('trip_link_tourney:T2') >= 0, 'suggestion asks once and links the matching trip', X);
  await p.evaluate(async () => { bgTxClose(); await supa.rpc('trip_unlink_tourney', { p_trip: 'T2' }); await bgTxLoad(true); __ops = []; window.__lastConfirm = null; await bgTxSuggestLink(__db.tournaments[1]); });
  X = await p.evaluate(() => window.__lastConfirm);
  ok(X === null, 'suggestion never asks twice for the same tourney', X);
  X = await p.evaluate(async () => { window.__lastConfirm = null; _t2Current = __db.tournaments[2]; await bgTxSuggestLink(__db.tournaments[2]); return window.__lastConfirm; });
  ok(X === null, 'no suggestion on a tourney I don\u2019t run', X);


  // 8) New trip -> Create tourney: saves the trip, opens tourney setup with its name / dates / length, adds its people, links
  await p.evaluate(async () => { bgTxClose(); await bgTxEdit(null); }); await p.waitForTimeout(500);
  X = await p.evaluate(() => { const sh = document.querySelector('#bgtrip-ov .bgtrip-sheet'); const card = sh.querySelector('.bgtf-tcard'); const kids = [...sh.children];
    return { btns: Array.from(sh.querySelectorAll('.bdg-sheet-btns .bg-btn')).filter(b => !b.hidden).map(b => b.textContent).join(), mk: card && card.querySelector('.bgtrip-mktour') ? card.querySelector('.bgtrip-mktour').textContent : '', note: card ? (card.querySelector('.bgtf-tnote') || {}).textContent : '',
      last: !!(card && (card.compareDocumentPosition(sh.querySelector('.bdg-sheet-btns')) & 4) && (sh.querySelector('#bgtf-cost').compareDocumentPosition(card) & 4) && ![...sh.querySelectorAll('input,select')].some(i => (card.compareDocumentPosition(i) & 4) && !card.contains(i) && !i.hidden && i.type !== 'hidden' && i.offsetParent)), firstIsName: !!sh.querySelector('.bg-rd-title + .bgtrip-lbl[for="bgtf-name"]') }; });
  ok(X.btns === 'Create trip,Cancel' && /Create a tourney/.test(X.mk) && /add one any time from Edit trip/.test(X.note) && X.last, 'v2333 New trip: the tourney is the last, optional step (Create a tourney + "add one later" note), just above Create trip', X);
  await p.screenshot({ path: SHOT + '/v2318_new_trip_btns.png' });
  await p.evaluate(() => { const s = document.querySelector('#bgtf-tour'); s.value = 'TT2'; s.dispatchEvent(new Event('change')); }); await p.waitForTimeout(300);
  X = await p.evaluate(() => document.querySelector('.bgtrip-mktour').hidden);
  ok(X === true, 'picking an existing tourney hides Create tourney', X);
  await p.evaluate(() => { const s = document.querySelector('#bgtf-tour'); s.value = ''; s.dispatchEvent(new Event('change')); }); await p.waitForTimeout(300);
  await p.evaluate(() => { _bgTxF.people.push({ name: 'Kevin Wells', uid: 'K' }, { name: 'Uncle Bob', uid: '' });
    const v = (id, x) => { const el = document.querySelector(id); el.value = x; el.dispatchEvent(new Event('input', { bubbles: true })); };
    v('#bgtf-name', 'Myrtle Beach 2027'); v('#bgtf-start', '2027-05-06'); v('#bgtf-end', '2027-05-09');
    window.__added = []; window.__made = null;
    window.t2Create = async o => { window.__made = o; return { id: 'TN', name: o.name, settings: {} }; };
    window.t2Update = async () => true; window.t2SetDays = async () => null; window.getMeName = async () => 'Tyler OConnor';
    window.t2AddPlayer = async (tid, pl) => { __added.push(pl.displayName + (pl.userId ? '@' + pl.userId : '')); return {}; };
    __ops = []; });
  await p.click('.bgtrip-mktour'); await p.waitForTimeout(900);
  X = await p.evaluate(() => ({ qs: !!document.getElementById('t2qs-ov'), S: _bgQs && { name: _bgQs.name, days: _bgQs.days, date: _bgQs.date, trip: _bgQs.trip && _bgQs.trip.id, n: _bgQs.trip && _bgQs.trip.people.length },
    ins: __ops.filter(o => o[0] === 'insert' && o[1] === 'trips').length, tripOv: (document.getElementById('bgtrip-ov') || {}).style.display }));
  ok(X.ins === 1 && X.qs && X.S && X.S.name === 'Myrtle Beach 2027' && X.S.days === 4 && X.S.date === '2027-05-06' && X.S.n === 3, 'trip saved, then tourney setup opens with name, 4 days, first date', X);
  await p.screenshot({ path: SHOT + '/v2318_qs_from_trip.png' });
  X = await p.evaluate(async () => { const S = _bgQs; S.fmt = 'team'; S.play = true; const t = await _bgQsCreate(S); return { t: t && t.id, made: __made, added: __added, link: __ops.filter(o => o[0] === 'rpc' && o[1] === 'trip_link_tourney').map(o => o[2]) }; });
  ok(X.t === 'TN' && X.made.name === 'Myrtle Beach 2027' && X.made.numDays === 4, 'tourney made with the trip name and length', X);
  ok(X.added.indexOf('Kevin Wells@K') >= 0 && X.added.indexOf('Uncle Bob') >= 0 && X.added.filter(x => /^Tyler/.test(x)).length === 1, 'trip people added to the tourney (me once, by my seat)', X.added);
  ok(X.link.length === 1 && X.link[0].p_tourney === 'TN' && /^(N\d|[0-9a-f-]{36}$)/.test(X.link[0].p_trip) && await p.evaluate(id => __ops.some(o => o[0] === 'insert' && o[1] === 'trips' && (!o[2].id || o[2].id === id)), X.link[0].p_trip), 'new tourney linked to the new trip', X.link);   // v2477: a new trip brings its own id
  await p.evaluate(() => { try { _bgQsClose(); } catch (e) {} });
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + ' ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
