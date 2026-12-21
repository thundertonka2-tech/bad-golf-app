// qa/qa_v2170_pools_first.js -- Tyler 12/2 after Bad Golf Wednesday: field Quota pool tile (whole field + my line) first,
// Score screen Games above the Scorecard and the scorecard is the whole field, Board order, no Units standings.
// Real cards: qa/fixtures/badwed_1202_event.json.   node qa/qa_v2170_pools_first.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '') + (process.env.QA_DESK ? ' desk' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ({ EV, dark }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const TID = '521f7c21-5f55-45e4-8d8b-4005a9d54dcf';
      const T = { id: TID, name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      const g = rows.find(r => r.code === 'PINE27').data; delete g.finishedAt;
      saveGame = async () => true; t2Get = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      state.game = g; state.currentHole = 18; state.viewOnlyMode = false;
      switchTab('score'); renderScoreEntry(); bgFieldLive(g); await new Promise(r => setTimeout(r, 400)); bgFieldLiveRepaint(); renderScoreEntry(); await new Promise(r => setTimeout(r, 1400));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const gs = document.getElementById('score-games-section'), ss = document.getElementById('score-tab-scorecard-section');
      const tiles = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')];
      const qt = tiles.find(t => /Quota pool/.test(t.querySelector('.bg-gt-name').textContent));
      if (qt && !qt.classList.contains('bg-gt-open')) { qt.querySelector('[data-gt-toggle]').click(); await new Promise(r => setTimeout(r, 150)); }
      const qt2 = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(t => /Quota pool/.test(t.querySelector('.bg-gt-name').textContent));
      const out = {
        gamesAbove: !!(gs && ss && (gs.compareDocumentPosition(ss) & Node.DOCUMENT_POSITION_FOLLOWING)),
        first: tiles[0] ? N(tiles[0].querySelector('.bg-gt-name').textContent) : null,
        names: tiles.map(t => N(t.querySelector('.bg-gt-name').textContent) + '|' + N((t.querySelector('.bg-gt-terms') || {}).textContent)),
        now: qt2 ? N((qt2.querySelector('.bg-gt-now') || {}).textContent) : null,
        fq: qt2 ? [...qt2.querySelectorAll('.bg-gt-fq')].map(x => N(x.textContent)) : [],
        me: qt2 ? N((qt2.querySelector('.bg-gt-fq.is-me') || {}).textContent) : null,
        groupQuota: tiles.some(t => /^Quota$/.test(N(t.querySelector('.bg-gt-name').textContent))),
        sc: document.querySelectorAll('#bg-sc-stand .bg-ss-card').length,
        scNames: [...document.querySelectorAll('#bg-sc-stand .bg-ss-name')].map(x => N(x.textContent)),
        xq: bgGtCrossQuotaRows(g, ['Kevin Wells', 'Rolo Castillo']).map(r => r.p.name + ' ' + r.res + ' ' + r.sub)
      };
      window.scrollTo(0, gs.getBoundingClientRect().top + window.scrollY - 10);
      return out;
    }, { EV, dark });
    ok(R.gamesAbove, tag + ' Score: Games section is above the Scorecard', R);
    ok(R.first === 'Quota pool' && R.names.some(x => /^Quota: Tyler vs Kevin\|group (?:bet|game)/.test(x)), tag + ' Score: Quota pool tile first; the Tyler vs Kevin group Quota stays as its own bet (v2176)', R.names);
    ok(/^You: 24 pts · quota 30 · −6 · T6th$/.test(R.now || ''), tag + ' Score: my line pinned in the header', R.now);
    ok(R.fq.length === 9 && /Robert Homan/.test(R.fq.join('|')) && /Paul Husebo/.test(R.fq.join('|')), tag + ' Score: the whole field (9) in the pool tile', R.fq);
    ok(/Tyler OConnor/.test(R.me || ''), tag + ' Score: my row marked', R.me);
    ok(R.sc === 9 && R.scNames.includes('Robert') || R.sc === 9, tag + ' Score: scorecard tiles are the whole field (9)', [R.sc, R.scNames]);
    ok(R.xq.length === 2 && /Kevin Wells 0 /.test(R.xq.join('|')) && /Rolo Castillo -1 /.test(R.xq.join('|')), tag + ' cross quota bet carries each player\'s line', R.xq);
    await p.screenshot({ path: SHOT + '/v2170_score_' + W + (dark ? '_dark' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png' });
    const B = await p.evaluate(async () => {
      switchTab('board'); try { renderBoard(); } catch (e) {} await new Promise(r => setTimeout(r, 1200)); try { bgGtPaint(true); } catch (e) {}
      const vis = id => { const e = document.getElementById(id); return !!(e && e.offsetParent !== null && getComputedStyle(e).display !== 'none'); };
      const pc = document.getElementById('board-pools-card'), sc = document.getElementById('board-sc-tiles'), gr = document.getElementById('game-results-card'), su = document.getElementById('settle-up-card'), bd = document.getElementById('money-breakdown');
      const before = (a, c) => !!(a && c && (a.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING));
      return { pools: vis('board-pools-card'), poolTiles: [...document.querySelectorAll('#board-pool-tiles .bg-gt-name')].map(x => x.textContent.trim()),
        unitsStd: vis('board-units-standings-card'), order: before(pc, sc) && before(sc, gr) && before(gr, su) && before(su, bd),
        rest: [...document.querySelectorAll('#game-tiles-list .bg-gt-name')].map(x => x.textContent.trim()),
        suH: su && su.querySelector('h2') ? su.querySelector('h2').childNodes[0].textContent.trim() : null };   // v2182 Q27
    });
    ok(B.pools && B.poolTiles[0] === 'Quota pool', tag + ' Board: Pools card on top with the Quota pool', B);
    ok(!B.unitsStd, tag + ' Board: Units standings is gone', B);
    ok(B.order, tag + ' Board: Pools → Scorecard → Games → Unit totals → Per-game breakdown', B);
    ok(B.suH === 'Unit totals', tag + ' Board: the heading reads "Unit totals" (v2182 Tyler decision Q27: sentence case)', B.suH);
    ok(!B.rest.includes('Quota pool'), tag + ' Board: pool not repeated in the game tiles', B.rest);
    await p.evaluate(() => { const e = document.getElementById('board-pools-card'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 10); });
    await p.screenshot({ path: SHOT + '/v2170_board_' + W + (dark ? '_dark' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png' });
    const BD = await p.evaluate(() => { const bd = document.getElementById('money-breakdown'); return { cards: bd.querySelectorAll('.bg-bd-card').length, pills: bd.querySelectorAll('.bg-bd-pill').length, av: bd.querySelectorAll('.bg-bd-card .bg-gt-av').length, txt: (bd.querySelector('.bg-bd-card') || {}).innerText || '' }; });
    if (BD.cards) { ok(BD.av === BD.cards && BD.pills > 0 && !/Quota \(field\)/.test(BD.txt), tag + ' Per-game breakdown: bubble on every card, a pill per game, "Quota pool"', BD);
      try { await p.locator('#money-breakdown').screenshot({ path: SHOT + '/v2172_bd_' + W + (dark ? '_dark' : '') + '.png' }); } catch (e) {} }
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2170 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
