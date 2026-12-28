// qa_v2443_events_trip_deadbeats.js -- the Deadbeats Text (v2382) against the rest of the trip, on random trips: every player who still owes is on it once, with the
// amount the Who's paid screen shows; the footer adds up to the cent; nobody who left, no open seat, no commissioner; the chips count the same people; a player never sees the button.
//   node qa/qa_v2443_events_trip_deadbeats.js golf-app.html [trips]
const L = require('./qa_v2335_trip_lib'), open = require('./qa_v2335_trip_page');
(async () => { const N = +process.argv[3] || 80; const { browser, page, errs } = await open(process.argv[2] || 'golf-app.html'); let n = 0; const bad = {}; const ck = (nm, a, b, s) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) (bad[nm] = bad[nm] || []).push([s, a, b]); };
  const cents = t => { const m = /\$([\d,]+(?:\.\d\d)?)/.exec(t); return m ? Math.round(Number(m[1].replace(/,/g, '')) * 100) : null; };
  for (let s = 1; s <= N; s++) { const c = L.gen(44300 + s, { direct: s % 4 === 0, outs: s % 3 ? .6 : 0, noreal: s % 7 === 0 }); c.expenses = c.expenses.filter(e => e.kind !== 'adjust'); c.payments = c.payments.filter(p => p.amount_cents > 0);
    if (s % 5 === 0) c.members[c.members.length - 1].display_name = 'Open 1';
    const O = L.oracle(c), plain = c.members.find(m => m.user_id && m.user_id !== c.trip.created_by && m.status !== 'out');
    const R = await page.evaluate(async ({ c, plain }) => { __db = { trips: [c.trip], trip_members: c.members, trip_expenses: c.expenses, trip_payments: c.payments, trip_stays: [], trip_plan_items: [] }; await __as(c.trip.created_by);
      const id = c.trip.id, D = _bgTxData(id), M = _bgTxDeadbeatMsg(D), C = D.calc, o = { body: M.body, ids: M.ids, direct: C.direct, counts: C.counts, canceled: !!C.canceled };
      o.rows = C.list.map(r => ({ id: r.id, owed: r.owed, out: !!r.out, st: r.status, nm: _bgTxMemName(D, r.id), open: !!_bgOpenName(r.name) }));
      let shared = null, copied = null; const sh = navigator.share; try { Object.defineProperty(navigator, 'share', { configurable: true, value: async d => { shared = d.text; } }); } catch (e) {} try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { copied = t; } } }); } catch (e) {}
      __ops.length = 0; await bgTxDeadbeats(id); o.sent = shared || copied; o.marked = __ops.filter(x => x[0] === 'rpc' && x[1] === 'trip_mark_reminded').map(x => x[2].p_members);
      await bgTxByStatus(id, 'not'); const ov = document.querySelector('#bgtrip-ov') || document.body; o.btnNot = !!ov.querySelector('.bgtx-dbt'); o.notRows = ov.querySelectorAll('[data-m]').length;
      if (plain) { await __as(plain.user_id); const D2 = _bgTxData(id); o.playerAdmin = !!(D2 && D2.admin); __ops.length = 0; shared = copied = null; await bgTxDeadbeats(id); o.playerSent = shared || copied; }
      return o; }, { c, plain });
    const T = 'trip ' + s, lines = R.body.split('\n'), owe = R.rows.filter(r => !r.out && r.owed > 0 && r.st !== 'commish' && !r.open);
    ck('who is on it', R.ids.slice().sort(), owe.map(r => r.id).sort(), T);
    const body = lines.slice(2, 2 + R.ids.length); ck('one line each', body.length, owe.length, T);
    owe.forEach(r => { const ln = body.filter(x => x.startsWith(r.nm + ' $')); ck('his line shows what he owes', ln.length === 1 ? cents(ln[0].slice(r.nm.length)) : ln.length, r.owed, T + ' ' + r.nm); });
    if (!R.direct && !R.canceled) owe.forEach(r => ck('same as the rule book', r.owed, O.owed[r.id], T));
    const foot = lines.find(x => / players? owes? \$/.test(x)); if (owe.length) { ck('footer total', cents(foot || ''), owe.reduce((a, r) => a + r.owed, 0), T); ck('footer count', parseInt(foot, 10), owe.length, T); ck('sorted biggest first', body.map(x => cents(x)).every((v, i, a) => !i || a[i - 1] >= v), true, T);
      ck('what is sent is what was built', R.sent, R.body, T); ck('they are marked reminded once', R.marked, [R.ids], T); }
    else { ck('nobody owes: nothing is sent', [R.sent, R.marked.length], [null, 0], T); }
    ck('nobody who left or an open seat', R.ids.filter(i => { const r = R.rows.find(x => x.id === i); return r.out || r.open; }), [], T);
    if (!R.canceled) ck('button under Not paid only when someone owes', R.btnNot, owe.length > 0, T);
    if (plain) ck('a player cannot send it', [R.playerAdmin, R.playerSent], [false, null], T);
    if (!R.canceled && !R.direct) ck('chips count the players who owe', R.counts.part + R.counts.not >= owe.filter(r => !r.open).length, true, T + ' ' + JSON.stringify(R.counts)); }
  const k = Object.keys(bad); console.log(k.length ? 'FAIL ' : 'PASS ', n - k.reduce((a, x) => a + bad[x].length, 0) + '/' + n, 'pageerrors', errs.length, errs.slice(0, 3)); k.forEach(x => console.log('  x ' + x + ' (' + bad[x].length + ')', JSON.stringify(bad[x].slice(0, 3)).slice(0, 700)));
  await browser.close(); process.exit(k.length || errs.length ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
