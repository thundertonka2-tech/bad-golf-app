require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa_v2261_event_page_scorecard_tiles.js -- v2261 (Tyler 12/12): the event page's Scorecard tab (the page the texted link
// opens) shows the tiled scorecards, with a Standard switch back to the table.
//   node qa_v2261_event_page_scorecard_tiles.js golf-app.html [shot.jpg]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '';
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const R = await p.evaluate(async () => {
      try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {}
      const nm = ['Tyler OConnor', 'Gregory Jackson', 'Kevin Wells', 'Larry Perkins', 'Josh Varnado'], hc = [5, 8, 14, 6, 13];
      const S0 = [[5,4,6,2,4,6,4,3,4,5,3,3,6,6,4,5,3,5],[4,6,5,5,5,6,4,5,5,5,3,4,5,5,5,7,3,6],[7,5,7,5,4,6,6,4,4,6,4,4,5,5,4,4,5,6],[5,4,6,3,4,6,3,4,4,6,5,4,5,6,5,7,3,6],[5,5,7,4,5,6,5,4,5,6,5,4,4,7,6,7,3,6]];
      const g = { code: 'DIVOT68', players: nm.map((x, i) => ({ id: 'p' + i, name: x, firstName: x.split(' ')[0], lastName: x.split(' ')[1], hcp: hc[i], rawHcp: hc[i], teeLabel: 'Blue' })),
        pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], tees: [{ label: 'Blue', rating: 71.2, slope: 128 }], scores: {}, games: {},
        hcpRules: { pct: 100, set: true, basis: 'full', hcp18: false, holes: 18 }, createdAt: 1, updatedAt: 2, finishedAt: 3, t2: { tournamentId: 'ev', day: 1, groupId: 'g1', group: 1, format: 'stroke' }, tourneyId: 'ev' };
      g.players.forEach((pl, i) => { g.scores[pl.id] = S0[i].slice(); });
      loadTourneyRawRounds = async () => [{ data: g }]; t2ComputeCombinedPayouts = async () => null; try { bgScBackfillTeeYards = async () => {}; } catch (e) {}
      const el = document.createElement('div'); el.id = 'bgevp'; el.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;background:var(--bg,#fff)'; document.body.appendChild(el);
      const S = { tid: 'ev', key: 'k', tab: 'card', el: el, timer: null, inApp: true, data: { name: 'Kerbo Group - 12/12/26', num_days: 1, days: [{ day: 1, date: '2026-12-12', course: 'Buffalo Creek Golf Club' }], rounds: [g], players: [], settings: {}, photos: [] } };
      try { _bgEvpCss(); } catch (e) {}
      _bgEvp = S;
      const wait = ms => new Promise(r => setTimeout(r, ms));
      await _bgEvpRender(false); await wait(400); if (!S.calc) await wait(800);
      const snap = () => { const host = el.querySelector('#rb-sc-tiles'), sc = el.querySelector('#rb-scorecard'), sw = el.querySelector('#rb-sc-view');
        return { tiles: !!(host && host.style.display !== 'none' && host.children.length), rows: host ? host.querySelectorAll('[data-ss-toggle]').length : 0, names: host ? host.innerText.replace(/\s+/g, ' ').slice(0, 200) : '',
          table: !!(sc && sc.style.display !== 'none' && sc.querySelector('table')), sw: sw ? sw.textContent : null, swH: sw ? Math.round(sw.getBoundingClientRect().height) : 0, over: document.scrollingElement.scrollWidth - innerWidth, elOver: el.scrollWidth - el.clientWidth }; };
      const out = { calc: !!S.calc }; out.first = snap();
      const tg = el.querySelector('#rb-sc-tiles [data-ss-toggle]'); if (tg) { tg.click(); await wait(60); } out.opened = { cells: el.querySelectorAll('#rb-sc-tiles table, #rb-sc-tiles .bg-ss-card, #rb-sc-tiles .bg-ss-holes').length, h: el.querySelector('#rb-sc-tiles').getBoundingClientRect().height };
      el.querySelector('#rb-sc-view').click(); await wait(60); out.std = snap();
      await _bgEvpRender(false); await wait(100); out.stdKept = snap();
      el.querySelector('#rb-sc-view').click(); await wait(60); out.back = snap();
      S.tab = 'board'; await _bgEvpRender(false); out.board = { rows: el.querySelectorAll('.evp-row.lb').length + el.querySelectorAll('.evp-lbt .bg-fs-row').length, tiles: !!el.querySelector('#rb-sc-tiles') };   // v2263: the Leaderboard's own tiles, or the table in Standard view
      S.tab = 'card'; await _bgEvpRender(false); await wait(100);
      return out;
    });
    const tag = W + (dark ? ' dark' : '');
    ok(R.calc && R.first.tiles && R.first.rows === 5 && !R.first.table && R.first.sw === 'Standard', tag + ' Scorecard tab opens in tiles: five player tiles, the table hidden, a Standard switch', R.first);
    ok(/Tyler/.test(R.first.names) && /Kevin/.test(R.first.names), tag + ' the tiles name the players', R.first.names);
    ok(R.std.table && !R.std.tiles && R.std.sw === 'Tiles', tag + ' Standard brings the table back', R.std);
    ok(R.stdKept.table && !R.stdKept.tiles, tag + ' the choice survives the page refreshing itself', R.stdKept);
    ok(R.back.tiles && !R.back.table, tag + ' Tiles switches back', R.back);
    ok(R.board.rows >= 5 && !R.board.tiles, tag + ' the Leaderboard tab is unchanged', R.board);
    ok(R.first.over <= 0, tag + ' the page does not drag sideways in tiles', R.first);
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) await p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2261_event_page_scorecard_tiles ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
