// qa/qa_v2182_flows_field_refresh.js -- v2182 Tyler decisions Q18 + Q19.
//  Q18 the field tiles (Quota pool, whole-field scorecard) re-read the other groups every 60 s while the Score or
//      Board screen of a live event round is open: an idle tick with nothing new does not touch the screen; a card that
//      moved in another group repaints; one timer at most however often the screen paints; leaving Score/Board stops it
//      at once; a finished round stops it.
//  Q19 the Event Leaderboard's live refresh is 30 s (was 15 s).
// The 60 s tick is shortened to 700 ms here (only that interval), the 20 s field-read throttle is reset per tick.
//   node qa/qa_v2182_flows_field_refresh.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.addInitScript(FXSRC);
    await p.addInitScript(() => {
      const si = window.setInterval, ci = window.clearInterval; window.__iv = { live: new Set(), field: new Set(), evlbMs: [] };
      window.setInterval = function (f, ms) {
        const src = (typeof f === 'function') ? String(f) : '';
        const isField = src.indexOf('_bgFieldLiveScreenOpen') >= 0, isEvlb = src.indexOf('_renderEvlbBody') >= 0;
        if (isEvlb) window.__iv.evlbMs.push(ms);
        if (isField) { window.__iv.fieldMs = ms; ms = 700; }
        const id = si.call(this, f, ms); if (isField) { window.__iv.field.add(id); window.__iv.fieldStarted = (window.__iv.fieldStarted || 0) + 1; } return id;
      };
      window.clearInterval = function (id) { try { window.__iv.field.delete(id); } catch (e) {} return ci.call(this, id); };
    });
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate((d) => { if (d) document.documentElement.setAttribute('data-theme', 'dark'); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); }, dark);
    const R = await p.evaluate(async (EV) => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const X = __FX.loadFixture(EV, 'PINE27', 'g1b'); const g = X.g, tid = String(g.t2.tournamentId);
      let reads = 0; const raw0 = loadTourneyRawRounds; loadTourneyRawRounds = async (t) => { reads++; return X.rows.map(r => ({ code: r.code, data: r.data, updated_at: r.updated_at })); };
      const tick = async (k) => { for (let i = 0; i < k; i++) { if (window._bgFL[tid]) window._bgFL[tid].at = 0; await sleep(760); } await sleep(150); };
      state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); bgFieldLive(g); await sleep(900);
      out.fieldMs = window.__iv.fieldMs; out.timers0 = window.__iv.field.size;
      // idle ticks, nothing new -> the screen is not touched
      const panel = document.getElementById('panel-score'); let muts = 0; const mo = new MutationObserver(r => { muts += r.length; }); mo.observe(panel, { subtree: true, childList: true, characterData: true, attributes: true });
      const r0 = reads; muts = 0; await tick(3); out.idleReads = reads - r0; out.idleMuts = muts;
      // another group's card moves -> the next tick repaints
      const other = X.rows.find(r => r.code !== g.code); const op = other.data.players[0]; const h = other.data.scores[op.id].findIndex(v => v == null);
      other.data.scores[op.id][h] = 2; other.updated_at = new Date(Date.now() + 5000).toISOString(); muts = 0; await tick(1); out.changedMuts = muts;
      // painting again and again never stacks timers
      for (let i = 0; i < 6; i++) { renderScoreEntry(); bgFieldLive(g); } await sleep(100); out.timersAfterPaints = window.__iv.field.size; out.started = window.__iv.fieldStarted;
      // Board keeps it going
      switchTab('board'); await sleep(200); const rb = reads; await tick(2); out.boardReads = reads - rb; out.timersBoard = window.__iv.field.size;
      // leaving to Home stops it at once
      switchTab('home'); await sleep(50); out.timersHome = window.__iv.field.size; const rh = reads; await tick(3); out.homeReads = reads - rh;
      // back on Score -> exactly one again
      switchTab('score'); renderScoreEntry(); bgFieldLive(g); await sleep(200); out.timersBack = window.__iv.field.size;
      // the round finishes -> it clears itself on the next tick
      g.finishedAt = Date.now(); await tick(1); out.timersFinished = window.__iv.field.size; delete g.finishedAt;
      // a plain (non-event) round never starts one
      switchTab('home'); const g4 = __FX.round4(); state.game = g4; switchTab('score'); renderScoreEntry(); await sleep(300); out.timersPlain = window.__iv.field.size;
      mo.disconnect(); loadTourneyRawRounds = raw0;
      // Q19: the Event Leaderboard refresh interval
      state.game = g; switchTab('score'); try { await openEventLeaderboard(X.T); } catch (e) { out.evlbErr = String(e); } await sleep(500); out.evlbMs = window.__iv.evlbMs.slice();
      try { document.getElementById('evlb-x').click(); } catch (e) {}
      return out; }, EV);
    ok(R.fieldMs === 60000 && R.timers0 === 1, tag + ' Q18 one 60 s field timer starts with the event round\'s Score screen', R);
    ok(R.idleReads >= 2 && R.idleMuts === 0, tag + ' Q18 idle ticks re-read the field and leave the screen untouched', R);
    ok(R.changedMuts > 0, tag + ' Q18 a moved card in another group repaints on the next tick', R);
    ok(R.timersAfterPaints === 1, tag + ' Q18 repeated paints never stack timers', R);
    ok(R.boardReads >= 1 && R.timersBoard === 1, tag + ' Q18 the Board keeps the field fresh too', R);
    ok(R.timersHome === 0 && R.homeReads === 0, tag + ' Q18 leaving Score/Board stops the timer at once (no reads after)', R);
    ok(R.timersBack === 1 && R.timersFinished === 0 && R.timersPlain === 0, tag + ' Q18 back on Score = one timer; finished round / plain round = none', R);
    ok(R.evlbMs.length >= 1 && R.evlbMs.every(ms => ms === 30000), tag + ' Q19 the Event Leaderboard live refresh is 30 s', R);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2182_flows_field_refresh ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
