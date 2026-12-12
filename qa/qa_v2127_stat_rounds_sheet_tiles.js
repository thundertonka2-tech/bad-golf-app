// qa/qa_v2127_stat_rounds_sheet_tiles.js -- Tyler 12/1: the Avg Score (and every stat) "rounds counted" sheet as round tiles.
//   node qa/qa_v2127_stat_rounds_sheet_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const D = (m, d) => new Date(2026, m, d, 12).getTime();
      const full = { complete: true, trackedPutts: true, trackedGirs: true, puttHoles: 18, girHoles: 18, fairwayHoles: 14 };
      const hist = [
        Object.assign({ gameCode: 'G1', date: D(10, 28), course: 'Buffalo Creek Golf Club', courseId: 'bc', gross: 80, differential: 4.4, t2Id: 'T1', putts: 31, girs: 8, fairways: 9 }, full),
        Object.assign({ gameCode: 'G2', date: D(10, 27), course: 'The Shores Country Club', courseId: 'sh', gross: 87, differential: 10.4, putts: 34, girs: 5, fairways: 6 }, full),
        Object.assign({ gameCode: 'G3', date: D(10, 25), course: 'Buffalo Creek Golf Club', courseId: 'bc', gross: 85, differential: 11.4, lgSid: 'L1', putts: 33, girs: 6, fairways: 7, hcpOff: true }, full) ];
      const me = { name: 'Tyler OConnor', scoreHistory: hist };
      getPlayerRoster = async () => [me, { name: 'Steve Smith', scoreHistory: hist }]; mergedPlayerHistory = async (pl) => pl.scoreHistory;
      getMeName = async () => 'Tyler OConnor'; getMyHomeCourse = () => ({ id: 'bc', name: 'Buffalo Creek Golf Club' });
      let opened = null; bgOpenPastRound = (c) => { opened = c; };
      const read = () => { const ov = document.getElementById('stat-rounds-ov'); const sheet = ov.firstElementChild; const Rc = e => e.getBoundingClientRect();
        const tiles = [...ov.querySelectorAll('.bg-rt')].map(t => ({ cls: t.className, crs: t.querySelector('.bg-rt-cn').textContent, big: (t.querySelector('.bg-rt-gn') || {}).textContent, lbl: (t.querySelector('.bg-rt-gl') || {}).textContent, sub: (t.querySelector('.bg-rt-sub') || {}).textContent || '', ha: (t.querySelector('.bg-rt-ha title') || {}).textContent || '', day: (t.querySelector('.bg-rt-day') || {}).textContent, inside: Rc(t).right <= Rc(sheet).right + 0.5 }));
        return { tiles, title: getComputedStyle([...sheet.querySelectorAll('div')].find(d => d.textContent === 'Avg score' && !d.children.length) || sheet).fontSize, sx: sheet.scrollWidth > sheet.clientWidth + 1 }; };
      const out = {};
      await openStatRounds('Tyler OConnor', 'score'); out.score = read();
      document.querySelector('#stat-rounds-ov .bg-rt-main').click(); out.opened = opened;
      document.getElementById('stat-rounds-ov').remove();
      await openStatRounds('Tyler OConnor', 'gir'); out.gir = read(); document.getElementById('stat-rounds-ov').remove();
      await openStatRounds('Tyler OConnor', 'putts'); out.putts = read(); document.getElementById('stat-rounds-ov').remove();
      await openStatRounds('Steve Smith', 'score'); out.friend = read();
      return out;
    })()`);
    const S = R.score.tiles;
    ok(S.length === 3 && S[0].big === '80' && S[0].lbl === 'Gross' && S[0].day === '28', tag + ': Avg Score sheet = tiles, gross big, date block', S);
    ok(/bg-rt--t/.test(S[0].cls) && /bg-rt--c/.test(S[1].cls) && /bg-rt--l/.test(S[2].cls), tag + ': tournament green, casual plain, league red', S.map(x => x.cls));
    ok(S[0].sub === 'Diff 4.4' && S[2].sub === 'Diff 11.4 · Not in HCP', tag + ': diff on the detail line (+ Not in HCP)', S.map(x => x.sub));
    ok(S[0].ha === 'Home course' && S[1].ha === 'Away round', tag + ': home / away on my own stats', S.map(x => x.ha));
    ok(R.opened === 'G1', tag + ': tapping a tile opens that round', R.opened);
    ok(R.gir.tiles[0].big === '44%' && R.gir.tiles[0].lbl === 'GIR' && R.gir.tiles[0].sub === '8 of 18 greens', tag + ': GIR sheet: 44% big, "8 of 18 greens"', R.gir.tiles[0]);
    ok(R.putts.tiles[0].big === '31' && R.putts.tiles[0].lbl === 'Putts' && /18 holes · 31.0 per round/.test(R.putts.tiles[0].sub), tag + ': Putts sheet: 31 putts', R.putts.tiles[0]);
    ok(R.friend.tiles.every(x => !x.ha), tag + ': a friend\'s sheet shows no home / away icon', R.friend.tiles.map(x => x.ha));
    ok(R.score.title === '20px', tag + ': sheet title 20px', R.score.title);
    ok(S.every(x => x.inside) && !R.score.sx, tag + ': tiles inside the sheet, nothing sideways');
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#stat-rounds-ov > div').screenshot({ path: '/tmp/v2127_stat_' + W + (dark ? '_dark' : '') + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2127 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
