// qa_v2260_breakdown_adds_up.js -- v2260 QA (tourney): Per-game breakdown lines add up to the Unit totals figure, and a
// pool that is still live is marked (grey, "still live") instead of reading like units already in the total.
//   node qa_v2260_breakdown_adds_up.js golf-app.html
const L = require('./qa_v2260_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const { ctx, p, errs } = await L.openPage(b, 390, false, FILE);
  // 1. the table builder: a 5 split two ways (2.5 each) next to whole figures
  const r1 = await p.evaluate(() => {
    const rows = [{ id: 'a', name: 'Ann Able', first: 'Ann', net: 89.5 }, { id: 'b', name: 'Bob Baker', first: 'Bob', net: -31.5 }, { id: 'c', name: 'Cal Cole', first: 'Cal', net: -58 }];
    const byGame = [{ key: 'Skins', money: { a: 12, b: -9, c: -3 } }, { key: 'Closest to Pin', money: { a: 2.5, b: 2.5, c: -5 } }, { key: 'Low Net', money: { a: 75, b: -25, c: -50 } },
      { key: 'Birdie Bump', pending: true, money: {}, live: { a: 8, b: -4, c: -4 }, counts: { a: 2 } }];
    const before = JSON.stringify([rows, byGame]);
    const d = document.createElement('div'); d.innerHTML = _t2BreakdownTableHtml(byGame, rows);
    const num = s => { const t = String(s || '').replace(/−/g, '-').replace(/\(.*?\)/g, '').replace(/[^\d.\-+]/g, ''); const v = parseFloat(t); return isNaN(v) ? 0 : v; };
    const heads = [...d.querySelectorAll('thead th')].map(th => th.textContent);
    const out = { same: before === JSON.stringify([rows, byGame]), rows: {} };
    const whole = bgNetsWhole({ a: 89.5, b: -31.5, c: -58 }, rows);
    [...d.querySelectorAll('tbody tr')].forEach((tr, i) => { const c = [...tr.cells].map(x => x.textContent.trim()); let sum = 0; c.slice(1, -1).forEach((x, j) => { if (/still live/.test(heads[j + 1])) return; sum += num(x); }); out.rows[c[0]] = { cells: c.slice(1, -1), sum: sum, total: num(c[c.length - 1]), unit: whole[rows[i].id] }; });
    out.helper = typeof bgBdRowWhole === 'function' ? [bgBdRowWhole([12, 2.5, 35, 40], 89), bgBdRowWhole([-9, 2.5, -15, -10], -31), bgBdRowWhole([5, -5], 0), bgBdRowWhole([3, 4], 9), bgBdRowWhole([0.33], 1), bgBdRowWhole([-2.5, -2.5], -5)] : null;
    return out;
  });
  ok(r1.same, 'the table builder does not touch the payout data (rows / byGame identical before and after)');
  for (const k of Object.keys(r1.rows)) { const x = r1.rows[k]; ok(x.total === x.unit, 'table: ' + k + ' Total is the Unit totals figure', x); ok(x.sum === x.total, 'table: ' + k + ' -- the settled lines add up to the Total', x); }
  ok(r1.helper && JSON.stringify(r1.helper) === JSON.stringify([[12, 2, 35, 40], [-9, 3, -15, -10], [5, -5], [3, 4], [1], [-3, -2]]), 'helper: whole figures never move, a split figure moves only to its own floor / ceiling, an unreconcilable row is left alone', r1.helper);
  // 2. the real screens, event B played today: one cart is still out, so every pool is live
  const spec = L.withGross(L.S.evB(), 1);
  const r2 = await p.evaluate(async (spec) => {
    const E = __qaToday(__qaBuild(spec)); __qaInstall(E, spec.me); const T = E.T; const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\s+/g, ' ').trim();
    const num = s => { const t = String(s || '').replace(/−/g, '-').replace(/\(.*?\)/g, '').replace(/[^\d.\-+]/g, ''); const v = parseFloat(t); return isNaN(v) ? 0 : v; };
    const pay0 = await t2ComputeCombinedPayouts(T); const snap = JSON.stringify(pay0.rows);
    state.game = E.rows[0].data; const g = state.game; state.viewOnlyMode = false; _t2BoardFilterScope[g.code] = 'total'; switchTab('board'); try { renderBoard(); } catch (e) {} await wait(2600);
    const cards = (root) => [...root.querySelectorAll('.bg-bd-card')].map(c => ({ nm: N(c.querySelector('.bg-bd-nm').textContent), tot: num(c.querySelector('.bg-bd-tot b').textContent),
      lines: [...c.querySelectorAll('.bg-bd-ln')].map(l => ({ label: N([...l.querySelector('span').childNodes].filter(x => !(x.classList && (x.classList.contains('bg-bd-gi') || x.classList.contains('bg-bd-live')))).map(x => x.textContent).slice(0, 1).join('')), live: !!l.querySelector('.bg-bd-live'), raw: N(l.querySelector('span').textContent), pill: N(l.querySelector('b').textContent), cls: l.querySelector('b').className })) }));
    const out = { board: cards(document.getElementById('money-breakdown')) };
    const el = document.getElementById('summary-content'), md = document.getElementById('summary-modal'); el.innerHTML = buildRoundSummary(g); bgSumTiles(g); bgSumGamesPaint(g); md.classList.add('show'); await fillSummaryPayoutBoard(g); await wait(1500);
    out.summary = cards(md); md.classList.remove('show');
    const pay1 = await t2ComputeCombinedPayouts(T); out.same = snap === JSON.stringify(pay1.rows); out.pending = pay1.byGame.filter(x => x.pending).map(x => x.key);
    return out;
  }, spec);
  ok(r2.pending.includes('Birdie Bump') && r2.pending.includes('Quota (field)'), 'event B today: the pools are live while group 3 is out', r2.pending);
  ok(r2.same, 'painting the screens changes no payout row');
  for (const where of ['board', 'summary']) {
    const C = r2[where]; ok(C.length === 8, where + ': a breakdown tile per player', C.length);
    const all = C.flatMap(c => c.lines.map(l => Object.assign({ who: c.nm }, l)));
    ok(!all.some(l => /\S(still live)/.test(l.raw.replace(/ still live$/, '')) || /[a-z)]still live/.test(l.raw)), where + ': no label runs into "still live"', all.filter(l => /[a-z)]still live/.test(l.raw)).slice(0, 3));
    const bb = all.filter(l => /^Birdie Bump/.test(l.label));
    ok(bb.length === 8 && bb.every(l => l.live && l.label === 'Birdie Bump' && /\bzero\b/.test(l.cls) && !/\b(pos|neg)\b/.test(l.cls)), where + ': the live Birdie Bump line is tagged "still live" and grey (not a green/red pill)', bb.slice(0, 3));
    ok(all.some(l => l.label === 'Quota pool' && l.live) && !all.some(l => /Quota \(field\)/.test(l.raw)), where + ': the live Quota pool is called "Quota pool"', all.filter(l => /Quota/.test(l.raw)).slice(0, 2));
    C.forEach(c => { const sum = c.lines.filter(l => !l.live && /^[+\-−]?\d/.test(l.pill)).reduce((a, l) => a + Number(l.pill.replace('−', '-').replace(/\(.*?\)/g, '').replace(/[^\d.\-]/g, '')), 0); ok(sum === c.tot, where + ': ' + c.nm + ' -- settled lines add up to the tile total', { sum, tot: c.tot, lines: c.lines.map(l => l.raw + ' ' + l.pill) }); });
  }
  ok(!errs.length, 'no page errors', errs);
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_breakdown_adds_up ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
