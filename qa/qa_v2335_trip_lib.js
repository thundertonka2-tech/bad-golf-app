const crypto = require('crypto');
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mk(seed) { const r = rng(seed); const I = (a, b) => a + Math.floor(r() * (b - a + 1)); const pick = a => a[I(0, a.length - 1)]; const uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => '0123456789abcdef'[I(0, 15)]); const some = (a, k) => { const c = a.slice(), o = []; while (k-- > 0 && c.length) o.push(c.splice(I(0, c.length - 1), 1)[0]); return o; }; return { r, I, pick, uuid, some, yes: p => r() < p }; }
const CATS = ['Housing', 'Course fee', 'Carts', 'Food', 'Drinks', 'Fuel', 'Misc'];
const iso = n => new Date(Date.UTC(2026, 10, 1) + n * 1000).toISOString();
// ---- independent rule book ----
function evenParts(amt, ids, commish) { const n = ids.length; const o = {}; const sg = amt < 0 ? -1 : 1, T = Math.abs(amt), q = (T - T % n) / n; ids.forEach(i => { o[i] = sg * q; }); o[ids.includes(commish) ? commish : ids[0]] += sg * (T % n); return o; }
function weightParts(amt, w, commish) { const ids = Object.keys(w).filter(k => w[k] > 0); const W = ids.reduce((s, k) => s + w[k], 0); const o = {}; let u = 0; ids.forEach(k => { o[k] = Number(BigInt(amt) * BigInt(w[k]) / BigInt(W)); u += o[k]; }); if (ids.length) o[ids.includes(commish) ? commish : ids[0]] += amt - u; return o; }
// pair ledger: owe[from][to]
function oracle(T) {
  const { trip, members, expenses, payments } = T; const c = members.find(m => m.user_id === trip.created_by); const cid = c ? c.id : null;
  const act = members.filter(m => m.status !== 'out').map(m => m.id), share = {}, owe = {}; members.forEach(m => { share[m.id] = 0; owe[m.id] = {}; });
  let total = 0, own = 0, real = 0; const C = '#c'; const front = {}, sent = {}, got = {}, wait = {};
  const add = (f, t, v) => { if (f === t) return; owe[f][t] = (owe[f][t] || 0) + v; };
  const direct = trip.money_flow === 'direct';
  for (const e of expenses) {
    if (e.kind !== 'adjust' && e.pay_on_own) { own += e.amount_cents; continue; }
    const auto = e.split.auto; if (e.kind !== 'adjust') { total += e.amount_cents; if (!auto) real++; if (e.paid_by) front[e.paid_by] = (front[e.paid_by] || 0) + e.amount_cents; }
    const p = e.split.amounts || evenParts(e.amount_cents, e.split.members && e.split.members.length ? e.split.members : act, cid);
    const to = (e.kind !== 'adjust' && e.paid_by && e.paid_by !== cid && !auto) ? e.paid_by : C;
    for (const k in p) { share[k] += p[k]; add(k, to, p[k]); }
  }
  const cost = Math.round((trip.cost_per_player || 0) * 100), est = !real && cost > 0;
  if (est) act.forEach(k => { share[k] += cost; add(k, C, cost); total += cost; });
  for (const p of payments) { if (p.status === 'waiting') { wait[p.member_id] = (wait[p.member_id] || 0) + p.amount_cents; continue; }
    sent[p.member_id] = (sent[p.member_id] || 0) + p.amount_cents; if (p.to_member_id) got[p.to_member_id] = (got[p.to_member_id] || 0) + p.amount_cents;
    add(p.member_id, (!p.to_member_id || p.to_member_id === cid || p.to_member_id === p.member_id) ? C : p.to_member_id, -p.amount_cents); }
  const owed = {}; members.forEach(m => { const k = m.id; owed[k] = direct ? share[k] - (front[k] || 0) - (sent[k] || 0) + (got[k] || 0) : Object.values(owe[k]).reduce((s, v) => s + v, 0); });
  return { cid, share, owe, owed, total, own, est, sent, got, wait, front, direct, C };
}
function gen(seed, o) {
  o = o || {}; const g = mk(seed), { I, pick, some, yes, uuid } = g; const n = o.n || I(2, 24); const direct = o.direct != null ? o.direct : yes(.2);
  const trip = { id: uuid(), name: 'Trip ' + seed, created_by: uuid(), tournament_id: null, admins: [], deleted: false, money_flow: direct ? 'direct' : 'commissioner', start_date: '2027-03-04', end_date: '2027-03-08', cost_per_player: yes(.4) ? I(1, 300000) / 100 : null, deposit_amount: yes(.5) ? I(1, 60000) / 100 : null, deposit_due: yes(.5) ? '2027-01-10' : null, balance_due: yes(.5) ? '2027-02-10' : null };
  const members = []; const FN = ['Al', 'Bo', 'Cy', 'Dee', 'Ed', 'Flo', 'Gus', 'Hal'];
  for (let i = 0; i < n; i++) members.push({ id: uuid(), trip_id: trip.id, user_id: i === 0 ? trip.created_by : (yes(.7) ? uuid() : null), display_name: FN[i % 8] + ' ' + String.fromCharCode(65 + (i * 7) % 26) + 'son' + i, status: 'in', trip_only: false, created_at: iso(yes(.3) && i ? 5 : 10 + i) });
  const ids = members.map(m => m.id), cid = ids[0]; if (n > 3 && yes(o.outs != null ? o.outs : .3)) some(members.slice(1), I(1, 2)).forEach(m => { m.status = 'out'; });
  const E = [], add = x => E.push(Object.assign({ id: uuid(), trip_id: trip.id, kind: 'expense', category: pick(CATS), title: 'X' + E.length, day: 'before', paid_by: yes(.55) ? cid : (yes(.1) ? null : pick(ids)), split: {}, split_type: 'equal', is_estimate: false, pay_on_own: false, created_by: trip.created_by, created_at: iso(100 + E.length) }, x));
  const k = o.noreal ? 0 : pick([0, 1, 2, 3, 5, 8]);
  for (let i = 0; i < k; i++) { const amt = pick([I(1, 50), I(100, 99999), I(100000, 900000)]), ty = pick(['equal', 'pick', 'custom', 'nights', 'own']); const who = ty === 'equal' ? ids.slice() : some(ids, I(1, n));
    if (ty === 'equal' || ty === 'pick') add({ amount_cents: amt, split_type: ty, split: { members: who } });
    else if (ty === 'own') add({ amount_cents: amt, pay_on_own: true, paid_by: null, split: { members: who } });
    else if (ty === 'custom') { let left = amt; const a = {}; who.forEach((m, j) => { const v = j === who.length - 1 ? left : I(0, left); if (v) a[m] = v; left -= v; }); add({ amount_cents: amt, split_type: 'custom', split: { amounts: a } }); }
    else { const w = {}; who.forEach(m => { w[m] = I(1, 5); }); add({ amount_cents: amt, split_type: 'nights', split: { amounts: weightParts(amt, w, cid), nights: w } }); } }
  if (yes(.3)) { const who = some(ids, I(1, n)), per = I(100, 20000); add({ amount_cents: per * who.length, category: 'Tourney fee', paid_by: null, split_type: 'pick', split: { members: who, auto: 'entry', per } }); }
  if (yes(.2) && n > 2) { const v = I(1, 40000), m = pick(ids.slice(1)), a = evenParts(v, ids.filter(x => x !== m), cid); a[m] = -v; add({ kind: 'adjust', category: 'Adjustment', paid_by: null, amount_cents: v, split_type: 'custom', split: { amounts: a, dropout: m, refund: 0 } }); }
  const P = []; for (let i = I(0, n); i > 0; i--) { const m = pick(ids); let to = direct ? pick(ids.filter(x => x !== m)) : pick([null, null, cid, pick(ids), pick(ids)]); if (!o.self && to === m) to = null; P.push({ id: uuid(), trip_id: trip.id, member_id: m, to_member_id: to, amount_cents: yes(.1) && !to ? -I(1, 9000) : I(1, 90000), method: 'cash', status: yes(.15) ? 'waiting' : 'confirmed', paid_on: '2026-12-10', logged_by: trip.created_by, created_at: iso(500 + i) }); }
  return { trip, members, expenses: E, payments: P };
}
module.exports = { rng, mk, gen, oracle, evenParts, weightParts, CATS, iso };
