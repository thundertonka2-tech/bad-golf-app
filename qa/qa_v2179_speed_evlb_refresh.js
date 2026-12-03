// qa/qa_v2179_speed_evlb_refresh.js -- v2179 overnight QA (speed), patcher 02.
// The Event Leaderboard's 15 s live refresh repainted its whole body even when nothing changed (~0.5 s freeze on a
// phone for a 24-player field, and an open tile snapped shut). Now an unchanged refresh leaves the screen alone; a
// changed card repaints; every 4th tick still repaints; a group tab still repaints.
//   node qa/qa_v2179_speed_evlb_refresh.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const sc of ['badwed', 'big']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.addInitScript(FXSRC);
    // the leaderboard's 30 s refresh runs every 1.2 s here so the test is quick
    await p.addInitScript(() => { const si = window.setInterval; window.setInterval = function (f, ms) { if (ms === 30000) ms = 1200;   /* v2182 Q19: the leaderboard refresh is 30 s now */ return si.call(this, f, ms); }; });
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(ev => { window.__EV = ev; __FX.initPerf(); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); }, EV);
    const R = await p.evaluate(async (sc) => {
      const X = sc === 'big' ? __FX.bigEvent(24, 6, 30) : __FX.loadFixture(window.__EV, 'PINE27', 'g1b');
      state.game = X.g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); bgFieldLive(X.g); await new Promise(r => setTimeout(r, 600));
      await openEventLeaderboard(X.T); await new Promise(r => setTimeout(r, 700));
      const body = document.getElementById('evlb-body'); const sleep = ms => new Promise(r => setTimeout(r, ms));
      let muts = 0; new MutationObserver(r => { muts += r.length; }).observe(body, { subtree: true, childList: true, characterData: true, attributes: true });
      const out = {};
      // 1. a quiet refresh leaves the screen alone
      body._bgEvlbSkips = 0; const n0 = body.firstElementChild; muts = 0; await sleep(1500);
      out.quiet = { same: body.firstElementChild === n0, muts, skips: body._bgEvlbSkips || 0, text: body.innerText.length };
      // 2. a tile the reader opened stays open through a quiet refresh
      const tg = body.querySelector('[data-ss-toggle], [data-gt-toggle]'); let key = null;
      if (tg) { key = tg.getAttribute('data-ss-toggle') || tg.getAttribute('data-gt-toggle'); tg.click(); await sleep(200); }
      const openNow = () => { const t = key && body.querySelector('[data-ss-toggle="' + key + '"], [data-gt-toggle="' + key + '"]'); const c = t && t.closest('.bg-ss-card, .bg-gt-card'); return c ? c.className : null; };
      const before = openNow(); body._bgEvlbSkips = 0; await sleep(1500); out.tile = { key, before, after: openNow() };
      // 3. a score that changes in another group repaints on the next tick
      const other = X.rows.find(r => r.code !== X.g.code).data; const pid = other.players[0].id; const h = other.scores[pid].findIndex(v => v == null);
      const n1 = body.firstElementChild; other.scores[pid][h] = 11; other.updatedAt = Date.now(); muts = 0; await sleep(1500);
      out.changed = { repainted: body.firstElementChild !== n1, muts };
      // 4. after three quiet ticks the fourth repaints anyway
      body._bgEvlbSkips = 3; const n2 = body.firstElementChild; await sleep(1500); out.forced = { repainted: body.firstElementChild !== n2 };
      // 5. a group tab still paints that group
      const tab = [...body.querySelectorAll('.evlb-tab')].find(b => b.dataset.code); if (tab) { tab.click(); await sleep(1500); out.tab = { onGroup: !!body.querySelector('.evlb-tab[data-code="' + tab.dataset.code + '"]'), hasGroupCard: !!body.querySelector('.bg-evgrp-sc, .bg-evgrp-units, .help-text') }; }
      document.getElementById('evlb-x').click(); await sleep(1500);
      return out; }, sc);
    ok(R.quiet.same && R.quiet.muts === 0 && R.quiet.skips >= 1 && R.quiet.text > 50, sc + ': a refresh with nothing new does not touch the screen', R.quiet);
    ok(!R.tile.key || (R.tile.before === R.tile.after), sc + ': a tile the reader opened stays as it was through the refresh', R.tile);
    ok(R.changed.repainted && R.changed.muts > 0, sc + ': a new score in another group repaints on the next refresh', R.changed);
    ok(R.forced.repainted, sc + ': every 4th refresh repaints anyway (late photos)', R.forced);
    ok(!R.tab || (R.tab.onGroup && R.tab.hasGroupCard), sc + ': a group tab still opens that group', R.tab);
    ok(!errs.length, sc + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_speed_evlb_refresh ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
