// qa/qa_v2152_stats_palette_tools.js -- Tyler 12/02: one bright Stats palette (green good / app blue steady / coral bad /
// violet->pink trend lines), no emoji on the Stats cards, and the Handicap tools screen as tile rows.
// Real Chromium, full renderStats with a 20-round history. 390 light / 320 dark (+ QA_DESK=1).
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal,.modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const diffs = [6.1, 3.4, 15.3, 11.6, 8.7, 3.1, 4.6, -0.2, 7.7, 3.8, 7.8, 6.1, 10.2, 12.0, 6.9, 11.1, 11.4, 10.4, 6.1, 4.4];
      const pars = [4,4,3,5,4,4,3,5,4,4,4,3,5,4,4,3,5,4];
      const hist = diffs.map((d, i) => { const hs = pars.map((pp, h) => pp + ((h * 7 + i) % 5 === 0 ? 1 : ((h + i) % 9 === 0 ? -1 : (h % 4 === 0 ? 1 : 0)))); return { date: Date.UTC(2026, 9, 13 + i * 2, 15), differential: d, gross: hs.reduce((a, x) => a + x, 0), course: 'Buffalo Creek Golf Club', courseId: 'c1', rating: 71, slope: 125, pars, holeScores: hs, complete: true, gameCode: 'G' + i,
        fairways: 7 + (i % 5), fairwayHoles: 14, girs: 6 + (i % 6), girHoles: 18, putts: 30 + (i % 5), puttHoles: 18, sandSaves: i % 3, sandHoles: 3, scoreMix: { eagle: 0, birdie: 1 + (i % 3), par: 8, bogey: 6, dbl: 2, holes: 18 } }; });
      const me = { name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', scoreHistory: hist };
      getMeName = async () => 'Tyler OConnor'; getPlayerRoster = async () => [me]; visiblePlayersForStats = async (s) => s; isSignedIn = () => true; _authUser = { id: 'me' };
      try { switchTab('stats'); } catch (e) {} await new Promise(r => setTimeout(r, 2500));
      try { await renderStats(true); } catch (e) {} await new Promise(r => setTimeout(r, 2500));
      const panel = document.getElementById('panel-stats'); panel.querySelectorAll('details').forEach(d => d.open = true);
      await new Promise(r => setTimeout(r, 600));
      const RX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
      const cards = [...panel.querySelectorAll('.card')].filter(c => c.offsetParent && !c.closest('#stats-rounds-card') && !c.closest('#stats-my-hcp'));
      const emoji = cards.map(c => [...c.querySelectorAll('h3,summary,button,.bg-acc-lbl,.bg-su-next div')].map(e => e.textContent).join(' ')).filter(t => RX.test(t));
      const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
      const rgb = el => el ? getComputedStyle(el).color : '';
      const hh = document.querySelector('#hcphist-svg polyline');
      const acc = [...panel.querySelectorAll('.bg-acc-row')];
      const su = panel.querySelector('.bg-su-you'); const sut = panel.querySelector('.bg-su-track');
      const mixC = [...panel.querySelectorAll('.bg-mix-bar span')].map(x => getComputedStyle(x).backgroundColor);
      // tools screen
      document.getElementById('btn-hcp-tools').click(); await new Promise(r => setTimeout(r, 400));
      const rows = [...document.querySelectorAll('#stats-top-actions > button')].filter(x => x.offsetParent);
      const toolsBtn = document.getElementById('btn-hcp-tools');
      const out = { emoji, v1: css('--st-v1'), g1: css('--st-g1'), hhStroke: hh && hh.getAttribute('stroke'), nAcc: acc.length, accLine: acc.map(a => a.querySelector('path').getAttribute('stroke')),
        accWord: acc.map(a => a.querySelector('.bg-acc-v small').textContent), suBg: su && getComputedStyle(su).backgroundImage, suTrack: sut && getComputedStyle(sut).backgroundImage,
        mixC, rows: rows.map(x => ({ id: x.id, tile: x.classList.contains('bg-t2x-row'), t: x.innerText.replace(/\s+/g, ' ').trim(), h: Math.round(x.getBoundingClientRect().height), svg: x.querySelectorAll('svg').length })),
        toolsTile: toolsBtn.classList.contains('bg-t2x-row'), red: [...panel.querySelectorAll('.bg-dk-red')].filter(e => e.offsetParent && !e.closest('#stats-rounds-card')).map(e => e.textContent.slice(0, 30)),
        over: document.documentElement.scrollWidth > innerWidth + 1 };
      document.getElementById('btn-hcp-tools-back').click();
      return out;
    }, dark);
    ok(R.emoji.length === 0, 'E1 ' + tag + ' no emoji on the Stats cards', R.emoji);
    ok(R.v1 && R.g1 && R.hhStroke === 'url(#bghhL)', 'P1 ' + tag + ' palette tokens set; Handicap history line is the violet gradient', R);
    ok(R.nAcc === 4 && R.accLine.every(s => s === 'url(#bgacL)') && R.accWord.every(w => /Better|Worse|Steady/.test(w)), 'P2 ' + tag + ' accuracy trends: tiles, violet lines, Better / Worse / Steady', R);
    ok(/gradient/.test(R.suBg) && /gradient/.test(R.suTrack), 'P3 ' + tag + ' stack-up: blue you-dot, coral->blue->green track', [R.suBg, R.suTrack]);
    ok(R.mixC.length >= 4 && new Set(R.mixC).size === R.mixC.length, 'P4 ' + tag + ' scoring mix: five palette colours', R.mixC);
    ok(R.red.length === 0, 'P5 ' + tag + ' nothing on Stats falls back to the dark-mode orange', R.red);
    ok(R.toolsTile && R.rows.length >= 3 && R.rows.every(r => r.tile && r.svg === 2 && r.h >= 50) && /Share handicap/.test(R.rows[0].t) && /Send your index/.test(R.rows[0].t), 'T1 ' + tag + ' Handicap tools: tile rows with icon, name, line, chevron', R.rows);
    ok(!R.over, 'Z1 ' + tag + ' nothing runs off the screen', R.over);
    if (W === 390) { await p.click('#btn-hcp-tools').catch(() => {}); await p.waitForTimeout(300); await p.locator('#stats-hcp-tools-screen').screenshot({ path: '/tmp/v2152_tools.png' }).catch(() => {}); }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
