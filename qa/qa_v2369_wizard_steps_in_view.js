// qa/qa_v2369_wizard_steps_in_view.js -- tourney setup on a phone: every day box fits, and the step you are on is in view on every step you can open.
const path = require('path'), L = require('./lib_mobile.js');
(async () => { const { srv, base } = await L.startServer(path.resolve(process.argv[2] || 'golf-app.html')); const b = await L.launch(); let n = 0; const bad = []; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d)); };
  for (const v of ['small', 'main']) { const vp = L.VIEWPORTS[v], p = await L.newPage(b, base, vp, {}); await L.boot(p, base);
    const R = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)); switchTab('tourneys'); await openT2Home('aaaaaaaa-0000-4000-8000-000000000001', { edit: true }); await W(2000); const out = [], seen = new Set();
      for (let k = 0; k < 40; k++) { const x = document.querySelector('.t2wz'); const s = x.querySelector('.t2wz-secs'), t = x.querySelector('.t2wz-steps'), c = t && t.querySelector('.cur'); const tr = t && t.getBoundingClientRect(), cr = c && c.getBoundingClientRect();
        out.push({ step: c ? c.textContent : '-', secs: s.scrollWidth - s.clientWidth, view: !c || (cr.left >= tr.left - 1 && cr.right <= tr.right + 1) });
        const nx = [...x.querySelectorAll('.t2-wiz-jump:not([disabled])')].find(z => !seen.has(z.dataset.wi)); if (!nx) break; seen.add(nx.dataset.wi); nx.click(); await W(500); } return out; });
    ok(R.length > 4, v + ' steps opened', R.length); ok(R.every(x => x.secs <= 0), v + ' every day box fits', R.filter(x => x.secs > 0)); ok(R.every(x => x.view), v + ' the current step is in view', R.filter(x => !x.view)); console.log(v, R.map(x => x.step).join(' | ')); await p.context().close(); }
  await b.close(); srv.close(); bad.forEach(x => console.log('  x ' + x)); console.log((bad.length ? 'FAIL ' : 'PASS ') + (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0); })();
