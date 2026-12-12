// qa_v2260_split_pot_whole_units.js -- v2260 QA (tourney2), Tyler decision 3 (accepted, no code change): units are always
// shown as WHOLE units. When a pot splits unevenly (5 between two players, 44 between three...) the players who share it
// may show one unit apart on that line -- exactly as their Unit totals already do -- and halves ("+2.5") never appear.
// This test pins that: whole figures only, every player's lines add up to his Unit totals figure, everything is zero-sum,
// two players sharing a pot are never more than one unit apart, and the payout rows themselves are not touched.
//   node qa_v2260_split_pot_whole_units.js golf-app.html
const L = require('./qa_v2260_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const { ctx, p, errs } = await L.openPage(b, 390, false, FILE);
  // 1. the rule itself, on the smallest case: a 5-unit pot split by two, paid by a third
  const r1 = await p.evaluate(() => {
    const rows = [{ id: 'a', name: 'Ann Able', first: 'Ann', net: 2.5 }, { id: 'b', name: 'Bob Baker', first: 'Bob', net: 2.5 }, { id: 'c', name: 'Cal Cole', first: 'Cal', net: -5 }];
    const byGame = [{ key: 'Closest to Pin', money: { a: 2.5, b: 2.5, c: -5 } }];
    const whole = bgNetsWhole({ a: 2.5, b: 2.5, c: -5 }, rows);
    const d = document.createElement('div'); d.innerHTML = _t2BreakdownTableHtml(byGame, rows);
    const cells = [...d.querySelectorAll('tbody tr')].map(tr => [...tr.cells].map(x => x.textContent.trim()));
    return { whole, cells, helper: typeof bgBdRowWhole === 'function' ? [bgBdRowWhole([2.5], whole.a), bgBdRowWhole([2.5], whole.b), bgBdRowWhole([-2.5, -2.5], -5)] : null };
  });
  const w = r1.whole;
  ok(Number.isInteger(w.a) && Number.isInteger(w.b) && w.c === -5 && w.a + w.b + w.c === 0, 'a 5 split two ways: Unit totals are whole and zero-sum', w);
  ok(Math.abs(w.a - w.b) === 1 && Math.min(w.a, w.b) === 2 && Math.max(w.a, w.b) === 3, 'the two who split it read +2 and +3 (one unit apart) -- accepted', w);
  ok(r1.cells.length === 3 && r1.cells.every(c => !/\.\d/.test(c.slice(1).join(' '))), 'no halves anywhere on the breakdown ("+2.5" never shows)', r1.cells);
  ok(JSON.stringify(r1.helper) === JSON.stringify([[w.a], [w.b], [-3, -2]]), 'each line follows the player\'s whole total', r1.helper);
  // 2. real events: B on a past day (Low Net 25 split three ways = 8.33 each), A (field Skins pool in ninths), G (ties, whole)
  for (const [k, seed] of [['evG', 1], ['evB', 1], ['evA', 1], ['evA', 2]]) {
    const spec = L.withGross(L.S[k](), seed); spec.id = 'T-w-' + k + seed;
    const r = await p.evaluate(async (spec) => {
      const E = __qaBuild(spec); __qaInstall(E, spec.me); const T = E.T;
      const pay = await t2ComputeCombinedPayouts(T); const snap = JSON.stringify(pay.rows);
      const num = s => { const t = String(s || '').replace(/−/g, '-').replace(/\(.*?\)/g, '').replace(/[^\d.\-+]/g, ''); const v = parseFloat(t); return isNaN(v) ? 0 : v; };
      const netMap = {}; pay.rows.forEach(r => { netMap[r.id] = r.net; }); const whole = bgNetsWhole(netMap, pay.rows);
      const d = document.createElement('div'); d.innerHTML = _t2BreakdownTableHtml(pay.byGame, pay.rows);
      const heads = [...d.querySelectorAll('thead th')].map(th => th.textContent);
      const out = { same: true, players: [], frac: [], heads: heads.length };
      [...d.querySelectorAll('tbody tr')].forEach((tr, i) => { const c = [...tr.cells].map(x => x.textContent.trim()); const row = pay.rows[i]; let sum = 0; const vals = [];
        c.slice(1, -1).forEach((x, j) => { if (/still live/.test(heads[j + 1])) return; const v = num(x); sum += v; vals.push(v); });
        out.players.push({ name: row.name, raw: row.net, unit: whole[row.id], total: num(c[c.length - 1]), sum: sum, dotted: /\d\.\d/.test(c.slice(1).join(' ').replace(/\(.*?\)/g, '')), cells: c.slice(1) }); });
      // every settled pot figure that is not whole, and what each sharer of the same figure was shown
      const settled = pay.byGame.filter(gm => !gm.pending);
      const shownBy = {}; pay.rows.forEach(r => { shownBy[r.id] = bgBdRowWhole(settled.map(gm => (gm.money && gm.money[r.id]) || 0), whole[r.id]); });   // what the table prints for him
      settled.forEach((gm, j) => { const by = {}; pay.rows.forEach(r => { const v = (gm.money && gm.money[r.id]) || 0; if (Math.abs(v - Math.round(v)) < 0.005) return; (by[v.toFixed(4)] = by[v.toFixed(4)] || []).push(shownBy[r.id][j]); });
        Object.keys(by).forEach(v => out.frac.push({ game: gm.key, raw: Number(v), shown: by[v] })); });
      out.wholeMoved = pay.rows.some(r => settled.some((gm, j) => { const v = (gm.money && gm.money[r.id]) || 0; return Math.abs(v - Math.round(v)) < 0.005 && shownBy[r.id][j] !== Math.round(v); }));
      out.same = snap === JSON.stringify((await t2ComputeCombinedPayouts(T)).rows) && snap === JSON.stringify(pay.rows);
      return out;
    }, spec);
    const tag = k + ' seed ' + seed + ': ';
    ok(r.players.length >= 6 && r.same, tag + 'drawing the breakdown changes no payout row', r.players.length);
    ok(r.players.every(x => Number.isInteger(x.unit) && Number.isInteger(x.total) && !x.dotted), tag + 'every figure shown is a whole unit', r.players.filter(x => x.dotted || !Number.isInteger(x.total)).slice(0, 2));
    ok(r.players.reduce((a, x) => a + x.unit, 0) === 0, tag + 'Unit totals are zero-sum', r.players.map(x => x.unit));
    ok(r.players.every(x => x.total === x.unit && x.sum === x.total), tag + 'every player\'s lines add up to his Unit totals figure', r.players.filter(x => x.total !== x.unit || x.sum !== x.total).slice(0, 2));
    ok(r.players.every(x => Math.abs(x.unit - x.raw) < 1), tag + 'nobody\'s Unit total is a full unit away from the exact figure', r.players.filter(x => Math.abs(x.unit - x.raw) >= 1));
    ok(r.frac.every(f => f.shown.every(s => s === Math.floor(f.raw) || s === Math.ceil(f.raw)) && Math.max.apply(null, f.shown) - Math.min.apply(null, f.shown) <= 1), tag + 'players sharing an uneven split are shown its floor or ceiling -- never more than one unit apart', r.frac);
    ok(!r.wholeMoved, tag + 'a figure that is already whole is never moved', r.wholeMoved);
    if (k !== 'evG') ok(r.frac.length >= 1, tag + 'the event really has an uneven split to round', r.frac.length);
  }
  ok(!errs.length, 'no page errors', errs);
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_split_pot_whole_units ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
