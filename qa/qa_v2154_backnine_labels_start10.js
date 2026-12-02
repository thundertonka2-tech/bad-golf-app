// qa/qa_v2154_backnine_labels_start10.js -- Tyler 12/02 ("Both"): a Back 9 round shows holes 10-18 everywhere
// (score screen, Standard + tile scorecards with a skins game line), and "Start 10" sits on the Holes switch.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const W of [390, 320]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px';
    const R = await p.evaluate(async () => {
      saveGame = async () => true;
      const mk = (mode) => { const nine = mode !== 'all18'; const pl = [{ id: 'a', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 4 }, { id: 'b', name: 'Apple Test', firstName: 'Apple', lastName: 'Test', hcp: 10 }];
        return { code: 'QB' + mode, course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', holes: nine ? 9 : 18, nineMode: mode, players: pl, createdAt: Date.now(),
          pars: nine ? [4,4,3,4,5,4,5,3,4] : [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: nine ? [4,5,9,7,6,3,2,8,1] : [3,7,15,17,11,1,9,13,5,4,10,18,14,8,6,2,16,12],
          scores: { a: [4, 4].concat(new Array(16).fill(null)), b: [4, 5].concat(new Array(16).fill(null)) },
          games: { skins: { mode: 'perskin', value: 5, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ['a', 'b'] } } }; };
      const run = async (mode) => {
        state.game = mk(mode); state.currentHole = 3; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1200));
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        const cur = document.getElementById('cur-hole').textContent.trim();
        try { renderScoreTabScorecard(state.game); } catch (e) {}
        const th = [...document.querySelectorAll('#scorecard-score-tab thead tr:first-child th')].map(x => x.textContent.trim());
        const map = bgScColMap(document.getElementById('scorecard-score-tab'));
        const D = bgScStandDom(state.game);
        return { cur, th, mapH: Object.keys(map.holes).join(), cols: D.cols.filter(c => c.hole).map(c => c.hole).join(), lbl: bgHoleLbl(state.game, 1) };
      };
      const back = await run('back9'), front = await run('front9'), full = await run('all18');
      // Holes switch
      try { switchTab('setup'); } catch (e) {} await new Promise(r => setTimeout(r, 800)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      try { const f = document.getElementById('setup-holes-field'); let el = f; while (el && el !== document.body) { if (getComputedStyle(el).display === 'none') el.style.display = 'block'; if (el.tagName === 'DETAILS') el.open = true; el = el.parentElement; } } catch (e) {}
      let seg = []; try { bgSetupSegSync(); seg = [...document.querySelectorAll('.bg-sseg-holes .bg-sseg-b')].map(x => x.textContent.trim()); } catch (e) {}
      const nm = document.getElementById('nine-mode'); let picked = '';
      const s10 = [...document.querySelectorAll('.bg-sseg-holes .bg-sseg-b')].find(x => x.dataset.v === 'b9first'); if (s10) { s10.click(); picked = nm.value; }
      const box = document.querySelector('.bg-sseg-holes'); const fits = box ? (box.getBoundingClientRect().width > 100 && [...box.querySelectorAll('.bg-sseg-b')].every(x => x.clientWidth > 0 && x.scrollWidth <= x.clientWidth + 1)) : false;
      return { back, front, full, seg, picked, fits };
    });
    ok(R.back.cur === '12' && R.back.lbl === 10, 'A ' + tag + ' back 9: score screen says hole 12 for the third hole', R.back);
    ok(R.back.th.slice(1, 10).join() === '10,11,12,13,14,15,16,17,18', 'B ' + tag + ' back 9: Standard scorecard numbers 10-18', R.back.th);
    ok(R.back.mapH === '1,2,3,4,5,6,7,8,9' && R.back.cols === '1,2,3,4,5,6,7,8,9', 'C ' + tag + ' the readers of that header still key the played holes 1-9', R.back);
    ok(R.front.cur === '3' && R.front.th.slice(1, 4).join() === '1,2,3' && R.full.cur === '3' && /^Out/.test(R.full.th[10]) && R.full.th[11] === '10', 'D ' + tag + ' front 9 and 18 unchanged', [R.front, R.full.th.slice(0, 12)]);
    ok(R.seg.join('|') === '18|Start 10|Front 9|Back 9|More' && R.picked === 'b9first' && R.fits, 'E ' + tag + ' Holes switch: Start 10 picks "start on the back 9", labels fit', R);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    if (W === 320) await p.locator('.bg-sseg-holes').first().screenshot({ path: '/tmp/v2154_holes.png', timeout: 5000 }).catch(e => console.log('shot', e.message.slice(0, 200)));
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
