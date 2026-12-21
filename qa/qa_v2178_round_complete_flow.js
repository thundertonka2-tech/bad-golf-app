// qa/qa_v2178_round_complete_flow.js -- Tyler 12/02: the tournament Round complete screen runs the leaderboard's flow:
// Pools, Scorecard (whole field), Games (Tyler vs Kevin), Unit totals, Who pays who, Per-game breakdown -- no Final standings
// for the group, no old pot tables, no title emoji.   node qa/qa_v2178_round_complete_flow.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ({ EV, dark }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      const g = rows.find(r => r.code === 'PINE27').data; g.finishedAt = g.finishedAt || Date.now();
      saveGame = async () => true; t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2FetchFieldSkinMap = async () => ({}); _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      state.game = g; state.viewOnlyMode = false; switchTab('board'); try { renderBoard(); } catch (e) {}
      bgFieldLive(g); await new Promise(r => setTimeout(r, 500));
      const el = document.getElementById('summary-content'), md = document.getElementById('summary-modal');
      document.getElementById('summary-subtitle').textContent = 'Buffalo Creek Golf Club'; el.innerHTML = buildRoundSummary(g); bgSumTiles(g); bgSumGamesPaint(g); md.classList.add('show');
      await fillSummaryPayoutBoard(g); await new Promise(r => setTimeout(r, 900)); bgFieldLiveRepaint();
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const heads = [...el.querySelectorAll('h3')].filter(h => h.offsetParent).map(h => N(h.textContent));
      const pools = document.getElementById('summary-pools'), games = document.getElementById('summary-gtiles');
      return { heads, emoji: heads.filter(h => /[\u{1F300}-\u{1FAFF}☀-➿]/u.test(h)),
        pools: pools && !pools.hidden ? [...pools.querySelectorAll('.bg-gt-name')].map(x => N(x.textContent)) : [],
        games: games && !games.hidden ? [...games.querySelectorAll('.bg-gt-card')].map(x => N(x.querySelector('.bg-gt-name').textContent) + '|' + N(x.querySelector('.bg-gt-row').textContent)) : [],
        gamesText: games ? N(games.textContent).slice(0, 300) : '',
        scTiles: document.querySelectorAll('#summary-sc-tiles [data-ss-toggle]').length,
        units: document.querySelectorAll('#summary-payout-board .bg-et-row').length,
        bdTiles: document.querySelectorAll('#summary-breakdown .bg-bd-card').length,
        oldFs: !!el.querySelector('.bg-fs-list'), oldPots: /who won what/i.test(el.textContent) || !!el.querySelector(".bg-pot-table,.pot-table"),
        sub: N(document.getElementById('summary-subtitle').textContent), subEmoji: /[\u{1F300}-\u{1FAFF}]/u.test(document.getElementById('summary-subtitle').textContent),
        btns: [...document.querySelectorAll('#summary-modal button:not([data-gt-toggle]):not([data-ss-toggle])')].filter(x => x.offsetParent).map(x => N(x.textContent)).filter(t => /[\u{1F300}-\u{1FAFF}]/u.test(t)) };
    }, { EV, dark });
    const order = ['Pools', 'Scorecard', 'Games', 'Unit totals', 'Final units', 'Per-game breakdown'].map(h => R.heads.findIndex(x => x.indexOf(h) === 0));
    ok(order.every(i => i >= 0) && order.every((v, i) => !i || v > order[i - 1]), tag + ' order: Pools, Scorecard, Games, Unit totals, Final units, Per-game breakdown', R.heads);
    ok(R.pools[0] === 'Quota pool', tag + ' Quota pool first', R.pools);
    ok(R.games.some(x => /^Quota: Tyler vs Kevin\|.*group game · no units.*Kevin won \(by 6 pts\)/.test(x)   /* v2228: points */), tag + ' the Tyler vs Kevin quota tile is in Games', R.games);
    ok(R.scTiles === 9, tag + ' scorecard tiles: whole field (9)', R.scTiles);
    ok(R.units === 9 && R.bdTiles >= 8, tag + ' unit totals tiles + breakdown tiles', [R.units, R.bdTiles]);
    ok(!R.oldFs && !R.oldPots, tag + ' no group Final standings, no old pot tables', [R.oldFs, R.oldPots]);
    ok(!R.emoji.length && !R.subEmoji && !R.btns.length, tag + ' no emoji on titles, subtitle or buttons', [R.emoji, R.sub, R.btns]);
    ok(/Buffalo Creek Golf Club/.test(R.sub), tag + ' subtitle course', R.sub);
    ok(!errs.length, tag + ' no page errors', errs);
    await p.evaluate(() => { const m = document.querySelector('#summary-modal .modal') || document.getElementById('summary-modal'); m.scrollTop = 0; });
    await p.screenshot({ path: SHOT + '/v2178_sum_' + W + (dark ? '_dark' : '') + '.png', fullPage: false });
    console.log(tag, JSON.stringify(R).slice(0, 900));
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2178 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
