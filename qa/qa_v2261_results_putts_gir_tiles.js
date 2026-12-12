// qa_v2261_results_putts_gir_tiles.js -- v2261 (Tyler 12/12): the round results sheet's Putts & GIR block is player tiles
// (photo circle, name, a box per stat) instead of the old bordered text list. Same numbers.
//   node qa_v2261_results_putts_gir_tiles.js golf-app.html [shot.jpg]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '';
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const R = await p.evaluate(() => {
      const ids = ['a', 'b', 'c', 'd', 'e'], nm = ['Tyler OConnor', 'Gregory Jackson', 'Kevin Wells', 'Larry Perkins', 'Josh Varnado'];
      const S = [[5,4,6,2,4,6,4,3,4,5,3,3,6,6,4,5,3,5],[4,6,5,5,5,6,4,5,5,5,3,4,5,5,5,7,3,6],[7,5,7,5,4,6,6,4,4,6,4,4,5,5,4,4,5,6],[5,4,6,3,4,6,3,4,4,6,5,4,5,6,5,7,3,6],[5,5,7,4,5,6,5,4,5,6,5,4,4,7,6,7,3,6]];
      const P = [[2,1,2,1,1,2,1,1,2,2,1,1,2,2,1,2,1,2],[2,2,2,2,2,2,1,2,2,2,1,2,2,2,2,2,1,3],[2,1,2,2,1,2,2,1,1,2,1,2,2,2,1,1,2,2],[2,1,2,1,2,2,1,2,2,2,2,2,2,2,1,2,1,2],[2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,1,2]];
      const g = { code: 'R1', players: ids.map((id, i) => ({ id: id, name: nm[i], firstName: nm[i].split(' ')[0], lastName: nm[i].split(' ')[1], hcp: 8 })), pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2],
        scores: {}, puttsData: {}, trackPutts: true, trackGirs: true, games: { skins: { enabled: true, value: 1, participants: ids.slice() } }, createdAt: Date.now() - 1e7, finishedAt: Date.now() };
      ids.forEach((id, i) => { g.scores[id] = S[i].slice(); g.puttsData[id] = P[i].slice(); });
      g.puttsData.e = [];   // Josh: nothing tracked
      state.game = g;
      const host = document.createElement('div'); host.id = 'qa-host'; host.className = 'card'; host.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;padding:14px;background:var(--bg,#fff)';
      host.innerHTML = buildRoundSummary(g); document.body.appendChild(host);
      const h3 = [...host.querySelectorAll('h3')].find(x => /Putts/.test(x.textContent)); const list = h3 ? h3.nextElementSibling : null;
      h3 && h3.scrollIntoView();
      const rows = list ? [...list.querySelectorAll('.bg-stt-row')] : [];
      const tp = i => P[i].reduce((a, v) => a + v, 0);
      return { title: h3 ? h3.textContent : '', cls: list ? list.className : '', n: rows.length,
        rows: rows.map(r => ({ name: r.querySelector('.bg-stt-nm').textContent, av: !!r.querySelector('.bg-gt-av'), boxes: [...r.querySelectorAll('.bg-stt-box')].map(x => x.innerText.replace(/\s+/g, ' ').trim()), none: !!r.querySelector('.bg-stt-none'), w: Math.round(r.getBoundingClientRect().right), h: Math.round(r.getBoundingClientRect().height) })),
        exp: [tp(0), (tp(0) / 18).toFixed(1)], over: list ? list.scrollWidth - list.clientWidth : 9, old: /putts \(\d/.test(host.innerText) };
    });
    const tag = W + (dark ? ' dark' : '');
    ok(/Putts & GIR/.test(R.title) && /bg-stt-list/.test(R.cls) && R.n === 5, tag + ' Putts & GIR is a list of five player tiles', [R.title, R.cls, R.n]);
    ok(R.rows[0].name === 'Tyler' && R.rows[0].av && R.rows[0].boxes.length === 2, tag + ' a tile has the photo circle, the name and a box per stat', R.rows[0]);
    ok(new RegExp('^PUTTS ' + R.exp[0] + ' ' + R.exp[1].replace('.', '\\.') + '/hole$', 'i').test(R.rows[0].boxes[0]) && /^GIR \d+ \d+%$/i.test(R.rows[0].boxes[1]), tag + ' same numbers as before (total, per hole, GIR and %)', [R.rows[0].boxes, R.exp]);
    ok(R.rows[4].none && !R.rows[4].boxes.length, tag + ' a player with nothing tracked says so', R.rows[4]);
    ok(!R.old, tag + ' the old "27 putts (1.5/hole)" text line is gone', R.old);
    ok(R.over <= 0 && R.rows.every(r => r.w <= W), tag + ' no sideways overflow', [R.over, R.rows.map(r => r.w)]);
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) await p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2261_results_putts_gir_tiles ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
