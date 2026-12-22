// qa_v2342_handicap_round_cards.js -- Stats > Handicap rounds: a tile opens that round's scorecard. node qa/qa_v2342_handicap_round_cards.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3]; const b = await chromium.launch(); const bad = []; let n = 0;
  const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
  for (const [W, dark] of [[390, true], [320, false], [1100, true]]) {
    const c = await b.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: SHOT ? 2 : 1, isMobile: W < 600, hasTouch: W < 600 }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + FILE); await p.waitForTimeout(2200);
    await p.evaluate(dark => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark'); document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
      const pars = [4,4,3,5,4,4,3,4,5,4,3,4,5,4,4,3,4,4], sis = [7,3,17,1,11,5,15,13,9,8,16,4,2,12,6,18,14,10];
      const H = Array.from({ length: 20 }, (_, i) => { const hs = pars.map((x, h) => x + ((h * 7 + i * 5) % 3 === 0 ? 1 : 0) + (h === i % 18 ? 2 : 0) - (h === (i + 4) % 18 ? 1 : 0)); const g = hs.reduce((a, v) => a + v, 0); return { date: Date.UTC(2026, 11, 20 - i, 15), course: 'Cedar Ridge Golf Club', gross: g, rating: 72.2, slope: 127, teeLabel: 'Blue', differential: Math.round((g - 72.2) * 113 / 127 * 10) / 10, pars, sisPlayed: sis, holeScores: hs, complete: true, gameCode: 'CARD' + i }; });
      H[1].holeScores = null; H[1].manual = true; H[1].gameCode = 'manual-1';                                         // typed in: no card
      H[2].holeScores = H[2].holeScores.slice(0, 9).concat(Array(9).fill(null)); H[2].gross = H[2].holeScores.reduce((a, v) => a + (v || 0), 0);   // nine holes
      window.__o = []; openRoundBetsSheet = (a, z) => __o.push(a); window.__H = H;
      const h = document.createElement('div'); h.className = 'panel'; h.id = 'qh'; h.style.cssText = 'display:block;padding:12px;position:relative;z-index:1'; document.querySelectorAll('.panel').forEach(x => x.style.display = 'none'); document.body.prepend(h); h.innerHTML = buildStatsInsights(H); h.querySelector('.bg-hr').open = true;
    }, dark);
    const L = await p.evaluate(() => { const r = [...document.querySelectorAll('.bg-hr-row')]; return { n: r.length, c: r.filter(x => x.classList.contains('is-c')).length, chips: document.querySelectorAll('#qh .bg-hr-chip.c').length, t: r[0].innerText.replace(/\s+/g, ' '), off: r[19].innerText.includes('Rolls off next'), over: r.some(x => x.scrollWidth > x.clientWidth + 1) }; });
    ok(L.n === 20 && L.c === 8 && L.chips === 8 && L.off && /Cedar Ridge.*Gross \d+ · Net \d+.*Diff/.test(L.t) && !L.over, W + ' tiles keep highlights and figures', L);
    if (SHOT) await p.screenshot({ path: SHOT + '/hr_list_' + W + '.png' });
    for (const i of [0, 2, 5, 19]) {
      await p.evaluate(i => document.querySelector('.bg-hr-row[data-hr="' + i + '"] .bg-hr-cn').click(), i); await p.waitForTimeout(250);
      const X = await p.evaluate(i => { const o = document.getElementById('bghrc-ov'); if (!o) return null; const s = __H[i], row = document.querySelector('.bg-hr-row[data-hr="' + i + '"]').innerText.replace(/\s+/g, ' '), sc = [...o.querySelectorAll('.bgpc-s span')].map(x => +x.textContent), T = [...o.querySelectorAll('.bg-hbh-st')].map(x => x.innerText.replace(/\s+/g, ' ')), sh = o.querySelector('.bdg-sheet'), sc2 = o.querySelector('.bgpc-scroll');
        return { row, T, sum: sc.reduce((a, v) => a + v, 0), g: s.gross, n: sc.length, dots: o.querySelectorAll('.bgpc-dot').length, tb: o.querySelectorAll('.bgpc-t').length, counts: !!o.querySelector('.bg-hr-chip.c'), over: sh.scrollWidth > sh.clientWidth + 1 || sc2.scrollWidth > sc2.clientWidth + 1 }; }, i);
      ok(X && X.sum === X.g && X.n === (i === 2 ? 9 : 18) && X.tb === (i === 2 ? 1 : 2), W + ' card ' + i + ' adds up to the gross', X); if (!X) continue;
      const m = X.row.match(/Gross (\d+)(?: · Net (\d+))?/); ok(X.T[0] === m[1] + ' Gross' && X.T[1] === m[2] + ' Net' && X.row.includes(X.T[2].split(' ')[0]), W + ' card ' + i + ' same figures as the tile', X);
      ok(X.counts === /Counts/.test(X.row) && !X.over, W + ' card ' + i + ' highlight, nothing cut', X);
      if (i !== 2) ok(X.dots === m[1] - m[2], W + ' card ' + i + ' dots = gross minus net', X);
      if (SHOT && i === 0 || SHOT && i === 5) await p.screenshot({ path: SHOT + '/hr_card_' + W + '_' + i + '.png' });
      await p.evaluate(() => document.querySelector('.bghrc-x').click());
    }
    const Z = await p.evaluate(async () => { const o = {}; const r = document.querySelector('.bg-hr-row[data-hr="0"]'); r.focus(); r.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); o.key = !!document.getElementById('bghrc-ov'); document.querySelector('.bghrc-g').click(); o.g = __o.join(); o.gone = !document.getElementById('bghrc-ov');
      document.querySelector('.bg-hr-row[data-hr="1"]').click(); await new Promise(r => setTimeout(r, 100)); o.man = !!document.getElementById('round-card-ov') && !document.getElementById('bghrc-ov'); return o; });
    ok(Z.key && Z.g === 'CARD0' && Z.gone, W + ' Enter opens it; Games and stats opens the round', Z); ok(Z.man, W + ' typed-in round opens its small card', Z); ok(!errs.length, W + ' no page errors', errs); await c.close();
  }
  await b.close(); bad.forEach(x => console.log('  x', x)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
