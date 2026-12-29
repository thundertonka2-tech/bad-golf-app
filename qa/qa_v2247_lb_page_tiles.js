require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2247_lb_page_tiles.js -- Tyler 12/06: "I texted Kevin Wright my summary ... everything looks good except the scorecard
// and the top. Lets make these the tiles like everything else." The public round page (?lb=) -> player tiles with the card's
// tabs and a Standard switch, the Awards as the app's Final standings cards, the units rows with each player's circle.
//   node qa/qa_v2247_lb_page_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const full = { B: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], C: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], K: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], X: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
      const players = [['B','Brewer','Money',6],['C','Colin','Cloud',4],['K','Kevin','Wright',8],['X','Christian','G',2]].map(a=>({id:a[0],name:a[1]+' '+a[2],firstName:a[1],lastName:a[2],hcp:a[3],rawHcp:a[3],baseHcp:a[3]}));
      const scores={}; players.forEach(pl=>{scores[pl.id]=full[pl.id].slice();});
      const g={code:'LB1',lbKey:'abcdefghijklmnop',players,scores,pars,sis,hcpRules:{pct:100,basis:'full',holes:18},course:'Buffalo Creek Golf Club',courseId:'qa',createdAt:Date.now()-2e7,finishedAt:Date.now()-1e7,games:{skins:{value:2,net:true,participants:['B','C','K','X']},teamMatch:{value:20,net:true,teamA:['B','C'],teamB:['K','X']},quota:{value:1,participants:['B','C','K','X']}}};
      window.__lbg = g; state.game = null; try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {}
      _bgLbLoad = async () => JSON.parse(JSON.stringify(window.__lbg));
      await bgLbOpen({ code: 'LB1', key: 'abcdefghijklmnop' }); await new Promise(r => setTimeout(r, 800));
    }, dark);
    const rd = () => p.evaluate(() => {
      const el = document.getElementById('bgevp'); const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
      const tl = el.querySelector('#bglb-sc #rb-sc-tiles'), grid = el.querySelector('#bglb-sc #rb-scorecard');
      const st = calculateSettlements(computeAllGameMoney(window.__lbg).combined, window.__lbg.players) || [];
      const bad = [...el.querySelectorAll('.bg-ss-row, .settle-row, .evp-urow')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length;
      return { tiles: vis(tl), cards: tl ? tl.querySelectorAll('.bg-ss-card').length : 0, open: tl ? tl.querySelectorAll('.bg-ss-card.bg-ss-open').length : 0, grid: vis(grid), sw: (el.querySelector('#rb-sc-view') || {}).textContent || '', tabs: tl ? [...tl.querySelectorAll('[data-ss-tab]')].map(x => x.textContent.trim()) : [],
        settle: el.querySelectorAll('.bglb-settle .settle-row').length, want: st.length, settleAv: el.querySelectorAll('.bglb-settle .settle-row .bg-gt-av').length, urows: el.querySelectorAll('.evp-urow-av').length, urowAv: el.querySelectorAll('.evp-urow-av .av .bg-gt-av').length,
        names: tl ? [...tl.querySelectorAll('.bg-ss-name')].map(x => x.textContent.trim()) : [], bad, over: document.documentElement.scrollWidth > innerWidth };
    });
    let R = await rd();
    ok(R.tiles && !R.grid && R.cards === 4, tag + ': the scorecard opens as 4 player tiles (the grid hidden)', R);
    ok(['Strokes', 'Team match play', 'Units', 'Quota'].every(t => R.tabs.indexOf(t) >= 0), tag + ': the card\'s own tabs ride on the tiles', R.tabs);
    ok(/Standard/.test(R.sw), tag + ': a Standard button by the heading', R.sw);
    ok(R.settle === R.want && R.want > 0 && R.settleAv === 2 * R.want, tag + ': Awards = the app\'s Final standings cards, a circle for each name', { settle: R.settle, want: R.want, av: R.settleAv });
    ok(R.urows === 4 && R.urowAv === 4, tag + ': each units row has the player\'s circle', { rows: R.urows, av: R.urowAv });
    ok(R.bad === 0 && !R.over, tag + ': nothing runs off the screen', { bad: R.bad, over: R.over });
    // open a player's tile
    await p.locator('#bglb-sc [data-ss-toggle]').first().tap(); await p.waitForTimeout(300);
    R = await rd(); ok(R.open === 1, tag + ': tapping a tile opens that player\'s holes', R.open);
    // a game tab on the tiles
    await p.locator('#bglb-sc [data-ss-tab]').filter({ hasText: 'Team match play' }).first().tap(); await p.waitForTimeout(300);
    R = await rd(); ok(R.tiles && R.cards >= 2, tag + ': the Team match play tab works on the tiles', { tiles: R.tiles, cards: R.cards });
    // Standard and back
    await p.locator('#rb-sc-view').tap(); await p.waitForTimeout(300);
    R = await rd(); ok(!R.tiles && R.grid && /Tiles/.test(R.sw), tag + ': Standard shows the classic grid', { tiles: R.tiles, grid: R.grid, sw: R.sw });
    await p.locator('#rb-sc-view').tap(); await p.waitForTimeout(300);
    R = await rd(); ok(R.tiles && !R.grid, tag + ': and Tiles brings the tiles back', { tiles: R.tiles, grid: R.grid });
    // the 30-second refresh repaints the page: the tiles come back with it
    await p.evaluate(async () => { window.__lbg.updatedAt = Date.now(); await _bgLbRender(true); await new Promise(r => setTimeout(r, 300)); });
    R = await rd(); ok(R.tiles && R.cards === 4, tag + ': after the page refreshes it is still tiles', { tiles: R.tiles, cards: R.cards });
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2247_lb_page_tiles on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2247_lb_page_tiles on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
