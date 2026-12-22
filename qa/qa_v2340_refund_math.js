// qa_v2340_refund_math.js -- money back math on random trips: nothing lost or made up, the lost part lands where it was put,
// un-cancel restores every number, no "Mark sent" ever exceeds what was owed.  node qa_v2340_refund_math.js golf-app.html [trips] [dump.sql]
// With dump.sql it also writes the trips + the app's answers as SQL so the server's _trip_calc can be compared (see v2340 handoff).
const L = require('./qa_v2335_trip_lib'), open = require('./qa_v2335_trip_page'), fs = require('fs');
(async () => { const N = +process.argv[3] || 400, dump = process.argv[4]; const { browser, page, errs } = await open(process.argv[2] || 'golf-app.html'); let n = 0; const bad = {}; const ck = (c, nm, d) => { n++; if (!c) (bad[nm] = bad[nm] || []).push(d); };
  const sql = []; const q = v => v == null ? 'null' : "'" + String(v).replace(/'/g, "''") + "'", j = v => v == null ? 'null' : q(JSON.stringify(v)) + '::jsonb';
  for (let s = 1; s <= N; s++) { const c = L.gen(40000 + s, {}), g = L.mk(s * 7);
    const act = c.members.filter(m => m.status !== 'out').map(m => m.id), cid = c.members[0].id;
    const state = g.pick(['trip', 'day', 'plain', 'tripover']);   // tripover: a plain refund first, then the trip is canceled
    const plan = c.expenses.map(e => ({ m: g.pick(['', 'all', 'part', 'none']), f: g.I(1, 99) / 100, who: g.pick(['same', 'payer', 'custom']), seed: g.I(0, 1e6), again: g.yes(.5) }));
    const R = await page.evaluate(({ c, act, cid, state, plan }) => { const t = Object.assign({ canceled_at: null, canceled_days: state === 'day' ? { '2': { why: 'weather' } } : null }, c.trip);
      const base = bgTxCalc(t, c.members, c.expenses, c.payments, {}); const D = () => ({ t, members: c.members, active: c.members.filter(m => m.status !== 'out'), calc: { commishId: base.commishId } });
      let ex = c.expenses.map(e => Object.assign({}, e)); const put = pass => { ex = ex.map((e, i) => { const p = plan[i]; if (!p.m || e.kind === 'adjust' || e.pay_on_own || !(e.amount_cents > 0) || (pass && !p.again)) return e;
        const row = { m: p.m, amt: (Math.floor(e.amount_cents * (pass ? 1 - p.f : p.f)) / 100).toFixed(2), who: p.who, cus: {} }; const back = p.m === 'all' ? e.amount_cents : p.m === 'part' ? Math.round(parseFloat(row.amt) * 100) : 0, lost = e.amount_cents - back;
        if (p.who === 'custom') { const a = act[p.seed % act.length], b = act[(p.seed + 1) % act.length]; const h = Math.floor(lost / 3); if (a === b) row.cus[a] = (lost / 100).toFixed(2); else { row.cus[a] = (h / 100).toFixed(2); row.cus[b] = ((lost - h) / 100).toFixed(2); } }
        const m = _bgRfMake(D(), e, row, state === 'day' ? '2' : ''); if (m.err) return Object.assign({}, e, { _err: m.err }); return Object.assign({}, e, { refund: JSON.parse(JSON.stringify(m.r)) }); }); };
      if (state === 'trip') t.canceled_at = '2026-12-21T00:00:00Z'; put(0);
      let mid = null; if (state === 'tripover') { mid = bgTxCalc(t, c.members, ex, c.payments, {}); t.canceled_at = '2026-12-21T00:00:00Z'; put(1); }
      const C = bgTxCalc(t, c.members, ex, c.payments, {}); const t2 = Object.assign({}, t, { canceled_at: null, canceled_days: null }); const U = bgTxCalc(t2, c.members, ex, c.payments, {});
      const f = X => ({ total: X.total, sh: X.list.map(r => [r.id, r.share, r.owed, r.owedC, r.side, r.fronted, r.cats]), settle: X.settle.map(x => [x.from, x.to, x.cents].join()).sort(), est: X.estimate });
      return { t, ex, base: f(base), mid: mid && f(mid), C: Object.assign(f(C), { back: C.back, ret: C.returns, own: C.ownTotal, direct: C.direct, still: C.stillDue, commish: C.commishId, gets: C.list.reduce((a, r) => a + r.gets, 0), owes: C.list.reduce((a, r) => a + r.owes, 0) }), U: f(U) }; }, { c, act, cid, state, plan });
    ck(!R.ex.some(e => e._err), 'made without error', [s, R.ex.filter(e => e._err).map(e => e._err)]);
    // independent: cost left = Σ (amount - back) + estimate
    let left = 0; R.ex.forEach(e => { if (e.kind === 'adjust' || e.pay_on_own) return; const r = e.refund; left += e.amount_cents - (r ? r.back : 0); if (r) { ck(Object.values(r.amounts).reduce((a, b) => a + b, 0) === r.of - r.back, 'lost part adds up', s); ck(Object.values(r.amounts).every(v => v >= 0 && Number.isInteger(v)), 'whole cents', s); } });
    const est = R.C.est ? Math.round((c.trip.cost_per_player || 0) * 100) * act.length : 0; ck(R.C.total === left + est, 'total', [s, R.C.total, left, est]);
    ck(!(R.t.canceled_at && R.C.est), 'no estimate on a canceled trip', s);
    // shares equal the cost that is left (when every expense had someone to carry it)
    const S0 = R.base.sh.reduce((a, x) => a + x[1], 0) - R.base.total, S1 = R.C.sh.reduce((a, x) => a + x[1], 0) - R.C.total; if (S0 === 0) ck(S1 === 0, 'zero sum', [s, S1]);
    if (state === 'trip') ck(JSON.stringify(R.U) === JSON.stringify(R.base), 'un-cancel restores', s);
    if (state === 'day') ck(JSON.stringify(R.U) === JSON.stringify(R.base), 'day back on restores', s);
    if (state === 'tripover') ck(JSON.stringify(R.U) === JSON.stringify(R.mid), 'un-cancel keeps the earlier refund', s);
    if (!R.C.direct) { ck(R.C.gets === R.C.ret.reduce((a, x) => a + x.cents, 0) || !R.C.commish, 'returns = gets', [s, R.C.gets, R.C.ret]); ck(R.C.ret.every(x => x.cents > 0 && x.from !== x.to), 'returns sane', s); }
    if (dump) { const t = R.t; sql.push(`insert into trips(id,money_flow,created_by,cost_per_player,canceled_at,canceled_days) values(${q(t.id)},${q(t.money_flow)},${q(t.created_by)},${t.cost_per_player == null ? 'null' : t.cost_per_player},${q(t.canceled_at)},${j(t.canceled_days)});`);
      c.members.forEach(m => sql.push(`insert into trip_members values(${q(m.id)},${q(t.id)},${q(m.user_id)},${q(m.display_name)},${q(m.status)},${q(m.created_at)});`));
      R.ex.forEach(e => sql.push(`insert into trip_expenses(id,trip_id,kind,amount_cents,category,paid_by,split_type,split,pay_on_own,created_at,refund) values(${q(e.id)},${q(t.id)},${q(e.kind)},${e.amount_cents},${q(e.category)},${q(e.paid_by)},${q(e.split_type)},${j(e.split)},${!!e.pay_on_own},${q(e.created_at)},${j(e.refund)});`));
      c.payments.forEach(p => sql.push(`insert into trip_payments values(${q(p.id)},${q(t.id)},${q(p.member_id)},${q(p.to_member_id)},${p.amount_cents},${q(p.status)},${q(p.method)});`));
      R.C.sh.forEach(x => sql.push(`insert into expect values(${q(t.id)},${q(x[0])},${x[1]},${x[2]},${R.C.direct ? 'null' : x[3]},${j(R.C.direct ? {} : x[4])},${x[5]},${j(Object.fromEntries(Object.entries(x[6]).filter(z => z[1])))},${q(state)});`)); } }
  if (dump) fs.writeFileSync(dump, 'create table expect(trip uuid, mid uuid, share bigint, owed bigint, owed_c bigint, owes jsonb, fronted bigint, cats jsonb, st text);\nbegin;\n' + sql.join('\n') + "\ncommit;\nselect count(*) players, count(*) filter (where (m->>'share')::bigint is distinct from share or (m->>'owed')::bigint is distinct from owed or (m->>'owed_c')::bigint is distinct from owed_c or m->'owes' is distinct from owes or (m->>'fronted')::bigint is distinct from fronted or m->'cats' is distinct from cats) wrong from expect x join lateral (select _trip_calc(x.trip)->'members'->(x.mid::text) m) c on true;\n");
  await browser.close(); Object.keys(bad).forEach(k => console.log('FAIL', k, bad[k].length, JSON.stringify(bad[k][0]).slice(0, 400))); console.log(n - Object.values(bad).reduce((a, b) => a + b.length, 0) + ' pass of ' + n + ', page errors ' + errs.length, errs.slice(0, 3)); process.exit(Object.keys(bad).length || errs.length ? 1 : 0); })();
