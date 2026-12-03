// qa/qa_v2179_code_settle_fuzz.js -- v2179 overnight code review: the settle-up money path under random load.
// 4000 random zero-sum (and 400 non-zero-sum "one cart of an event") balance maps, 2-40 players, thirds / quarters /
// halves / cents. Checks bgSettleNets (whole units, zero-sum, each within 1 of the raw balance), calculateSettlements
// (payments reproduce the whole-unit nets exactly, at most N-1 payments, nobody pays themselves), bgNetsWhole agrees with
// bgSettleNets when zero-sum and falls back to bgWhole per player when not, and fmt/signed never print "-0".
//   node qa/qa_v2179_code_settle_fuzz.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const ctx = await b.newContext(); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const R = await p.evaluate(() => {
    let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const bad = []; const toastHits = []; const _st = showToast; showToast = m => toastHits.push(String(m)); const _cw = console.warn; console.warn = () => {};
    const steps = [1 / 3, 0.25, 0.5, 0.01, 1, 2.5, 5 / 3];
    for (let t = 0; t < 4400; t++) {
      const N = 2 + Math.floor(rnd() * (t % 10 === 0 ? 39 : 9)); const step = steps[t % steps.length];
      const players = Array.from({ length: N }, (_, i) => ({ id: 'p' + i, name: 'P' + i, firstName: 'P' + i, lastName: 'L' + i }));
      const money = {}; let sum = 0;
      players.forEach((pl, i) => { if (i === N - 1) return; const v = Math.round((rnd() - 0.5) * 60 / step) * step; money[pl.id] = v; sum += v; });
      const zs = t < 4000; money['p' + (N - 1)] = zs ? -sum : (rnd() - 0.5) * 20;
      if (zs) Object.keys(money).forEach(k => { money[k] = Math.round(money[k] * 1e6) / 1e6; });
      let nets; try { nets = bgSettleNets(money, players); } catch (e) { bad.push(['throw nets', String(e)]); continue; }
      const nsum = Object.values(nets).reduce((a, v) => a + v, 0);
      if (zs) {
        if (nsum !== 0) bad.push(['nets not zero-sum', N, money, nets]);
        players.forEach(pl => { if (!Number.isInteger(nets[pl.id]) || Math.abs(nets[pl.id] - money[pl.id]) >= 1.0 + 1e-9) bad.push(['net off by >=1', pl.id, money[pl.id], nets[pl.id]]); });
        let pays; try { pays = calculateSettlements(money, players); } catch (e) { bad.push(['throw settle', String(e)]); continue; }
        const got = {}; pays.forEach(x => { got[x.fromId] = (got[x.fromId] || 0) - x.amount; got[x.toId] = (got[x.toId] || 0) + x.amount; if (x.fromId === x.toId || !(x.amount >= 1) || !Number.isInteger(x.amount)) bad.push(['bad payment', x]); });
        players.forEach(pl => { if ((got[pl.id] || 0) !== (nets[pl.id] || 0)) bad.push(['payments != nets', pl.id, got[pl.id], nets[pl.id]]); });
        if (pays.length > N - 1) bad.push(['too many payments', N, pays.length]);
        const w = bgNetsWhole(money, players); players.forEach(pl => { if (w[pl.id] !== nets[pl.id]) bad.push(['bgNetsWhole != bgSettleNets', pl.id, w[pl.id], nets[pl.id]]); });
      } else {
        const w = bgNetsWhole(money, players); players.forEach(pl => { if (w[pl.id] !== bgWhole(money[pl.id])) bad.push(['non-zero-sum map forced', pl.id, w[pl.id], money[pl.id]]); });
      }
      if (bad.length > 20) break;
    }
    const fm = [-0.4, -0.5, -0.0001, 0.5, 0.51, -0.51, 2.5, -2.5, 1e-12].map(v => [v, fmt(v), signed(v), bgWhole(v)]);
    fm.forEach(([v, f, s]) => { if (/^-0$|^\+0$|NaN/.test(f) || /^-0$|^\+0$|NaN/.test(s)) bad.push(['fmt/signed -0', v, f, s]); });
    showToast = _st; console.warn = _cw;
    return { bad: bad.slice(0, 20), toasts: toastHits.slice(0, 5), fm };
  });
  const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1500) : '')); };
  ok(!R.bad.length, 'settle-up invariants hold over 4400 random maps', R.bad);
  ok(!R.toasts.length, 'calculateSettlements never reports an incomplete settle-up', R.toasts);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_code_settle_fuzz ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
