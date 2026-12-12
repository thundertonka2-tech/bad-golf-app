// qa/qa_v2149_diff_chart_hcp_rounds.js -- Tyler 12/02: the Score Differential Chart "more modern and more colorful",
// and Handicap Rounds "with the new tiles and modern look". 390 light / 320 dark (+ QA_DESK=1).
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const SUF = process.env.QA_DESK ? '_desk' : '';
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal,.modal,.bottom-nav,#bottom-nav,nav{display:none!important}' });
    const R = await p.evaluate((dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const IT = e => String(e ? e.innerText : '').replace(/\s+/g, ' ').trim();
      const diffs = [6.1, 3.4, 15.3, 11.6, 8.7, 3.1, 4.6, -0.2, 7.7, 3.8, 7.8, 6.1, 10.2, 12.0, 6.9, 11.1, 11.4, 10.4, 6.1, 4.4];
      const pars = new Array(18).fill(4);
      const hist = diffs.map((d, i) => ({ date: Date.UTC(2026, 9, 13 + i * 2, 15), differential: d, gross: Math.round(72 + d), course: 'Buffalo Creek Golf Club', rating: 71, slope: 125, pars, complete: true }));
      const host = document.createElement('div'); host.className = 'panel'; host.id = 'qa-host'; host.style.cssText = 'display:block;padding:12px';
      document.body.prepend(host); document.querySelectorAll('.panel:not(#qa-host)').forEach(x => x.style.display = 'none');
      host.innerHTML = '<details class="card" open><summary>Score Differential Chart</summary><div id="qa-sp"></div></details><div id="qa-ins"></div>';
      document.querySelectorAll('#stats-sparkline').forEach(x => x.id = 'x-sp'); document.getElementById('qa-sp').id = 'stats-sparkline';
      const calc = calcHandicapIndex(hist);
      renderHandicapChart(hist, calc, null, null);
      const sp = document.getElementById('stats-sparkline');
      const bars = [...sp.querySelectorAll('svg rect[fill^="url"]')];
      const ins = document.getElementById('qa-ins'); ins.innerHTML = buildStatsInsights(hist);
      const card = [...ins.querySelectorAll('details.bg-hr')][0]; if (card) card.open = true;
      const rows = card ? [...card.querySelectorAll('.bg-hr-row')] : [];
      const hr = host.getBoundingClientRect();
      return { idx: calc.index, nBars: bars.length, green: bars.filter(x => x.getAttribute('fill') === 'url(#bgdcG)').length, rx: bars.length ? parseFloat(bars[0].getAttribute('rx')) : 0,
        gradOk: !!sp.querySelector('linearGradient#bgdcG') && getComputedStyle(sp.querySelector('#bgdcG stop')).stopColor !== 'rgb(0, 0, 0)',
        area: !!sp.querySelector('polygon[fill="url(#bgdcA)"]'), line: !!sp.querySelector('polyline[stroke="url(#bgdcL)"]'), pill: String(sp.querySelector('svg').textContent).includes(String(calc.index)),
        key: IT(sp.querySelector('.bg-dc-key')), legacyLegend: /Counting rounds/.test(String(sp.querySelector('svg').textContent)),
        hrTitle: card ? IT(card.querySelector('summary')) : '', kpis: card ? [...card.querySelectorAll('.bg-hbh-st')].map(IT) : [], nRows: rows.length,
        nC: rows.filter(r => r.classList.contains('is-c')).length, first: rows[0] ? IT(rows[0]) : '', last: rows.length ? IT(rows[rows.length - 1]) : '',
        rowR: rows[0] ? parseFloat(getComputedStyle(rows[0]).borderTopLeftRadius) : 0, emoji: card ? /[\u{1F300}-\u{1FAFF}✓]/u.test(card.innerText) : true,
        clip: [...host.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > hr.right + 1 || q.left < hr.left - 1); }).map(e => e.tagName + '.' + e.className).slice(0, 5) };
    }, dark);
    ok(R.nBars === 20 && R.green === 8 && R.rx >= 3 && R.gradOk, 'C1 ' + tag + ' rounded gradient bars, 8 green counting', R);
    ok(R.area && R.line && R.pill, 'C2 ' + tag + ' shaded handicap line with the index pill', R);
    ok(R.key === 'Counting rounds Other rounds Handicap' && !R.legacyLegend, 'C3 ' + tag + ' HTML key under the chart', R.key);
    ok(R.hrTitle === 'Handicap rounds' && R.kpis.length === 3 && /Index/.test(R.kpis[0]) && /^8 of 20 Counting/.test(R.kpis[1]), 'H1 ' + tag + ' Handicap Rounds: summary tiles', R.kpis);
    ok(R.nRows === 20 && R.nC === 8 && R.rowR >= 12 && !R.emoji, 'H2 ' + tag + ' a tile per round, 8 green counting, no emoji/check marks', R);
    ok(/Buffalo Creek/.test(R.first) && /Gross \d+ · Net \d+/.test(R.first) && /Diff/.test(R.first) && /Rolls off next/.test(R.last), 'H3 ' + tag + ' date block, course, Gross / Net, Diff big, rolls-off chip', [R.first, R.last]);
    ok(R.clip.length === 0, 'Z1 ' + tag + ' nothing runs off the screen', R.clip);
    await p.locator('#qa-host > details').screenshot({ path: '/tmp/v2149_' + W + SUF + '.png' }); await p.locator('#qa-host details.bg-hr').screenshot({ path: '/tmp/v2149_hr_' + W + SUF + '.png' }).catch(() => {});
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
