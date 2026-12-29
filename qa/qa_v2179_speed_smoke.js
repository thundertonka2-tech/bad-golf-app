require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2179_speed_smoke.js -- v2179 overnight QA (speed): a permanent performance smoke test.
// Phone-speed CPU (4x throttle via CDP), file://, network to Supabase aborted. Thresholds are GENEROUS on purpose
// (a busy CI box is slow) -- this catches regressions of the "10x slower" / "never stops repainting" kind, not 10%.
// Wall-time checks are backed by deterministic ones: how many times the heavy painters/engine run per action, that
// an idle screen does nothing, and that memory and DOM size stay flat over 100 score taps.
//   node qa/qa_v2179_speed_smoke.js golf-app.html          (QA_SPEED_X=2 doubles every time limit)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
const X = +(process.env.QA_SPEED_X || 1);
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0; const report = [];
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const WRAP = ['computeAllGameMoney', 'renderBoard', 'renderScorecard', 'bgGtPaint', 'renderScoreEntry', 'renderScoreTabScorecard', 'bgScStandPaint', 'bgMatchViewDecorate'];
  const newPage = async (throttle) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.addInitScript(FXSRC);
    const cdp = await ctx.newCDPSession(p); if (throttle) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
    return { ctx, p, errs, cdp };
  };
  // ---------- 1. boot ----------
  {
    const { ctx, p, errs } = await newPage(4);
    await p.addInitScript(() => { window.__lt0 = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt0.push(e.duration))).observe({ type: 'longtask', buffered: true }); } catch (e) {} });
    const t0 = Date.now(); await p.goto('file://' + FILE, { waitUntil: 'load' }); const load = Date.now() - t0; await p.waitForTimeout(3000);
    const B = await p.evaluate(() => { const fcp = (performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint') || {}).startTime || null; return { fcp: Math.round(fcp), longest: Math.round(Math.max(0, ...window.__lt0)), hasApp: typeof renderScoreEntry === 'function' && typeof computeAllGameMoney === 'function' }; });
    report.push(['boot', 'load ' + load + 'ms, FCP ' + B.fcp + 'ms, longest task ' + B.longest + 'ms']);
    ok(B.hasApp, 'boot: the app script loaded', B);
    ok(load < 20000 * X && B.fcp && B.fcp < 6000 * X, 'boot (4x CPU): page load < 20 s and first paint < 6 s', { load, ...B });
    ok(!errs.length, 'boot: no page errors', errs);
    await ctx.close();
  }
  // ---------- 2. the screens, three data sets ----------
  const SETUP = {
    round4: `(async () => { const g = __FX.round4(); __FX.stub('T'); state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); })()`,
    badwed: `(async () => { const X = __FX.loadFixture(window.__EV, 'PINE27', 'g1b'); window.__T = X.T; state.game = X.g; state.currentHole = 13; state.viewOnlyMode = false; X.g.players.forEach(p => { X.g.scores[p.id] = X.g.scores[p.id].map((v, i) => i < 12 ? v : null); }); switchTab('score'); renderScoreEntry(); bgFieldLive(X.g); })()`,
    big: `(async () => { const X = __FX.bigEvent(24, 6, 30); window.__T = X.T; state.game = X.g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); bgFieldLive(X.g); })()`
  };
  const TAP = `const pl = state.game.players[0]; const bs = [...document.querySelectorAll('.score-grid button[data-set][data-pid="' + pl.id + '"]')].filter(x => !x.classList.contains('is-on') && !x.disabled); bs[bs.length - 1].click();`;
  const ACTS = [
    ['score tap', TAP, 400, 8000, { computeAllGameMoney: 200, renderBoard: 3, renderScorecard: 4, bgGtPaint: 8 }],
    ['hole ›', `document.getElementById('next-hole').click();`, 600, 8000, { renderBoard: 3, renderScoreEntry: 2 }],
    ['hole ‹', `document.getElementById('prev-hole').click();`, 600, 8000, { renderBoard: 3, renderScoreEntry: 2 }],
    ['Board', `switchTab('board'); renderBoard();`, 2500, 8000, { renderBoard: 4 }],
    ['Board Standard/Tiles', `document.getElementById('bg-gt-switch').click();`, 600, 4000, { renderBoard: 1, bgGtPaint: 4 }],
    ['Board Tiles back', `document.getElementById('bg-gt-switch').click();`, 600, 4000, { renderBoard: 1, bgGtPaint: 4 }],
    ['Score', `switchTab('score'); renderScoreEntry();`, 2500, 8000, { renderScoreEntry: 3 }],
    ['game tile open', `const r = document.querySelector('#score-game-tiles .bg-gt-card:not(.bg-gt-open) [data-gt-toggle]') || document.querySelector('#score-game-tiles [data-gt-toggle]'); r.click();`, 600, 4000, { renderBoard: 1, bgGtPaint: 4 }],
    ['GPS card', `const pnl = document.getElementById('gps-scorecard-panel'); pnl.style.display = 'block'; pnl.classList.add('is-open'); try { bgGpsCardOpened(); } catch (e) {} bgPaintGpsScorecard();`, 2500, 8000, {}],
    ['Round complete', `const pnl = document.getElementById('gps-scorecard-panel'); pnl.style.display = 'none'; pnl.classList.remove('is-open'); const g = state.game; const el = document.getElementById('summary-content'), md = document.getElementById('summary-modal'); el.innerHTML = buildRoundSummary(g); bgSumTiles(g); bgSumGamesPaint(g); md.classList.add('show'); await fillSummaryPayoutBoard(g);`, 3000, 8000, {}],
    ['Event leaderboard', `document.getElementById('summary-modal').classList.remove('show'); if (window.__T) { await openEventLeaderboard(window.__T); }`, 5000, 9000, {}]
  ];
  for (const sc of ['round4', 'badwed', 'big']) {
    const { ctx, p, errs, cdp } = await newPage(0);
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(ev => { window.__EV = ev; __FX.initPerf(); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); try { sessionStorage.removeItem('bg_gt_view'); } catch (e) {} }, EV);
    await p.evaluate(W => __FX.wrap(W), WRAP);
    await p.evaluate(SETUP[sc]); await p.waitForTimeout(2500);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => __FX.counts(true));
    for (const [label, code, maxSync, maxSettle, budget] of ACTS) {
      const e0 = errs.length;
      const r = await p.evaluate(`__FX.measure(async () => { ${code} }, 400, ${maxSettle * X + 2000})`);
      const c = await p.evaluate(() => __FX.counts(true));
      report.push([sc + ' / ' + label, 'sync ' + r.sync + 'ms, settled ' + r.settle + 'ms, long tasks ' + r.lt + ' (max ' + r.ltMax + 'ms)']);
      ok(!r.err, sc + ' / ' + label + ': the action ran', r.err);
      ok(r.sync <= maxSync * X && !r.capped && r.settle <= maxSettle * X, sc + ' / ' + label + ': responds in ' + maxSync * X + ' ms and settles in ' + maxSettle * X + ' ms (4x CPU)', r);
      const over = Object.keys(budget).filter(k => ((c[k] || [0])[0]) > budget[k]);
      ok(!over.length, sc + ' / ' + label + ': no painter / engine runs more often than its budget', { over: over.map(k => k + ' ' + c[k][0] + ' > ' + budget[k]), calls: c });
      ok(errs.length === e0, sc + ' / ' + label + ': no page errors', errs.slice(e0));
      await p.waitForTimeout(150);
    }
    // an idle Score screen does nothing (no repaint loop, no runaway timer)
    await p.evaluate(() => { const x = document.getElementById('evlb-x'); x && x.click(); switchTab('score'); renderScoreEntry(); }); await p.waitForTimeout(2500);
    const idle = await p.evaluate(async () => { __FX.counts(true); const m0 = __P.muts, l0 = __P.lt.length; await new Promise(r => setTimeout(r, 10000)); return { muts: __P.muts - m0, lt: __P.lt.slice(l0).map(x => Math.round(x[1])), calls: __FX.counts(true) }; });
    report.push([sc + ' / idle 10 s', idle.muts + ' DOM changes, ' + idle.lt.length + ' long tasks']);
    ok(idle.muts < 40 && !idle.lt.some(d => d > 200) && !(idle.calls.renderBoard || idle.calls.computeAllGameMoney), sc + ': an idle Score screen does not repaint itself', idle);
    await ctx.close();
  }
  // ---------- 3. memory + DOM over 100 score taps (big event, no throttle to keep it quick) ----------
  {
    const { ctx, p, errs, cdp } = await newPage(0);
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(() => { __FX.initPerf(); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); });
    await p.evaluate(SETUP.big); await p.waitForTimeout(2500);
    await cdp.send('HeapProfiler.enable');
    const mem = async () => { await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); const d = await cdp.send('Memory.getDOMCounters'); return { mb: h.usedSize / 1e6, nodes: d.nodes, listeners: d.jsEventListeners }; };
    const tap50 = () => p.evaluate(async () => { for (let i = 0; i < 50; i++) { const g = state.game; const pl = g.players[i % g.players.length]; state.currentHole = 1 + (i % 17); if (i % 17 === 0) renderScoreEntry();
      const bs = [...document.querySelectorAll('.score-grid button[data-set][data-pid="' + pl.id + '"]')].filter(x => !x.classList.contains('is-on') && !x.disabled); if (bs.length) bs[i % bs.length].click();
      await new Promise(r => setTimeout(r, i % 5 === 4 ? 500 : 60)); } await new Promise(r => setTimeout(r, 1500)); });
    await tap50(); const m1 = await mem(); await tap50(); await tap50(); const m2 = await mem();
    report.push(['memory (big event)', 'after 50 taps ' + m1.mb.toFixed(1) + ' MB / ' + m1.nodes + ' nodes; after 150 taps ' + m2.mb.toFixed(1) + ' MB / ' + m2.nodes + ' nodes']);
    ok(m2.mb - m1.mb < 8 && m2.nodes < m1.nodes * 1.2 + 500 && m2.listeners < m1.listeners * 1.2 + 100, 'memory: 100 more score taps grow the heap < 8 MB and leave DOM nodes / listeners flat', { m1, m2 });
    ok(!errs.length, 'memory run: no page errors', errs);
    await ctx.close();
  }
  await b.close();
  report.forEach(r => console.log('  ' + r[0].padEnd(34) + r[1]));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_speed_smoke ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
