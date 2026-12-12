// qa/qa_v2259_finish_delivery.js -- Tyler 12/11: "someone said they finished a round but it never finished on my phone" -> "Let's do them all"
//  1. the finish write carries finishPush (who + summary lines) for the server's push; the old client push is retired
//  2. lock-screen card: parked for 10 min once every hole is scored (60 min otherwise)
//  3. the scorer's summary says Sending / Sent / Not sent yet
//  4. the backup poll applies a FINISH even while a text box has focus (and still holds ordinary changes)
//  + a tapped finish push on a phone that still has the round open closes it out
//   node qa/qa_v2259_finish_delivery.js golf-app.html [shotsPrefix]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures_v2253_bunker86.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const tag = W + 'px';
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 3 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));

    // 1. the stamp
    const S = await p.evaluate((G) => {
      localStorage.setItem(KEY_ME, 'Kevin Smith');
      const g = JSON.parse(JSON.stringify(G)); delete g.finishedAt;
      const st = bgFinishPushStamp(g);
      let sent = 0; const _sp = sendPush; sendPush = function () { sent++; };
      return Promise.resolve(notifyPlayersRoundSummary(Object.assign({}, g, { code: 'NP' + Date.now() }))).then(() => { sendPush = _sp; return { st, sent, reg: !!(BG_MERGE_RULES && BG_MERGE_RULES.finishPush === 'newestAt' && BG_MERGE_RULES.autoFinished === 'identity') }; });
    }, G);
    const L = S.st.body.split('\n');
    ok(S.st.by === 'Kevin' && typeof S.st.at === 'number' && L.length === 3 && /^1\. \S+ \d+/.test(L[0]), tag + ': finishPush = who finished + one line per player', S.st);
    ok(L.map(x => +x.split(' ')[2]).every((v, i, a) => !i || a[i - 1] <= v), tag + ': lines run low gross first', L);
    ok(S.sent === 0, tag + ': the client summary push is retired (the server sends it once)', S);
    ok(S.reg, tag + ': finishPush / autoFinished are in the merge registry', S);

    // 3. Sending / Sent / Not sent yet on the summary
    const sync = (dirty, saved, ok2, age) => p.evaluate(async (o) => {
      const sm = document.getElementById('summary-modal'); sm.classList.add('show'); state._summaryShownFor = 'SYNC1';
      _dirtyGamesSave(o.dirty ? ['SYNC1'] : []);
      bgFinishSyncStart('SYNC1'); if (o.age) _bgFinSync.at -= o.age;
      if (o.saved) bgFinishSyncSaved('SYNC1', o.ok2); else bgFinishSyncPaint();
      const el = document.getElementById('summary-finsync');
      const r = { hidden: el.hidden, text: el.textContent, cls: el.className, over: document.documentElement.scrollWidth > innerWidth, h: el.getBoundingClientRect().height };
      return r;
    }, { dirty, saved, ok2, age });
    const A1 = await sync(false, false, null, 0);
    ok(!A1.hidden && /Sending the finish/.test(A1.text), tag + ': right after Finish: "Sending the finish…"', A1);
    const A2 = await sync(false, true, true, 0);
    ok(!A2.hidden && /Finish sent — everyone in the round has the results/.test(A2.text) && /bg-finsync-ok/.test(A2.cls), tag + ': landed: "Finish sent ✓"', A2);
    const A3 = await sync(true, true, true, 7000);
    ok(!A3.hidden && /Finish not sent yet/.test(A3.text) && /Keep Bad Golf open until this says Sent/.test(A3.text) && /bg-finsync-bad/.test(A3.cls) && !A3.over, tag + ': still queued: "Finish not sent yet… keep Bad Golf open"', A3);
    if (SH) await p.locator('#summary-modal .modal').screenshot({ path: SH + '_stuck_' + W + (dark ? '_dark' : '') + '.png' });
    const A4 = await p.evaluate(async () => { _dirtyGamesSave([]); bgFinishSyncPaint(); const el = document.getElementById('summary-finsync'); return { text: el.textContent }; });
    ok(/Finish sent/.test(A4.text), tag + ': the queue drains -> flips to "Finish sent"', A4);
    const A5 = await p.evaluate(async () => { state._summaryShownFor = 'OTHER'; bgFinishSyncPaint(); const el = document.getElementById('summary-finsync'); const h = el.hidden; _bgFinSync = null; bgFinishSyncPaint(); return { other: h, none: el.hidden }; });
    ok(A5.other && A5.none, tag + ': hidden on another round\'s summary and on a viewer (no finish written here)', A5);
    await p.evaluate(() => { document.getElementById('summary-modal').classList.remove('show'); });

    // 4. the backup poll and a focused text box
    const poll = (finished) => p.evaluate(async (o) => {
      const g = JSON.parse(JSON.stringify(o.G)); delete g.finishedAt; g.code = 'POLL' + (o.finished ? 'F' : 'N'); g.updatedAt = 1000;
      state.game = g; state.viewOnlyMode = false;
      const inc = JSON.parse(JSON.stringify(g)); inc.updatedAt = 5000; inc.note2259 = 'cloud';
      if (o.finished) inc.finishedAt = 4000;
      const _sg = safeGet; safeGet = async () => JSON.stringify(inc);
      let closed = 0; const _mc = maybeAutoCloseFinishedRound; maybeAutoCloseFinishedRound = function () { closed++; return true; };
      const inp = document.createElement('input'); document.body.appendChild(inp); inp.focus();
      await pollGameOnce(g.code, true);
      safeGet = _sg; maybeAutoCloseFinishedRound = _mc; inp.remove();
      return { fin: !!state.game.finishedAt, note: state.game.note2259 || null, closed };
    }, { G, finished });
    const P1 = await poll(true);
    ok(P1.fin && P1.closed === 1, tag + ': typing in a box: a finish from the server still closes the round', P1);
    const P2 = await poll(false);
    ok(!P2.fin && P2.note === null && P2.closed === 0, tag + ': typing in a box: an ordinary change still waits (nothing repaints under the keyboard)', P2);

    // 2. lock-screen card
    const park = (full) => p.evaluate(async (o) => {
      const calls = [];
      window.Capacitor = window.Capacitor || {}; Capacitor.Plugins = Capacitor.Plugins || {};
      Capacitor.Plugins.LiveActivity = { start: async () => calls.push('start'), update: async () => calls.push('update'), end: async (x) => calls.push(x || {}) };
      const g = JSON.parse(JSON.stringify(o.G)); delete g.finishedAt; g.code = 'LA' + (o.full ? 'F' : 'P') + Math.floor(Math.random() * 1e6); g.updatedAt = Date.now() - 1000;
      if (!o.full) g.players.forEach(pl => { g.scores[pl.id] = g.scores[pl.id].slice(); g.scores[pl.id][17] = null; });
      state.game = g;
      await liveActivity.push({ roundCode: g.code, hole: 18, par: 4, toPar: 0, fromTeeYds: 10, toGreenYds: 300 });
      const t0 = Date.now(); await liveActivity.park();
      const e = calls.find(c => c && typeof c === 'object' && c.dismissAt);
      return { all: allHolesScored(g), mins: e ? Math.round((e.dismissAt - t0) / 60000) : null };
    }, { G, full });
    const K1 = await park(true);
    ok(K1.all && K1.mins === 10, tag + ': all 18 scored: iOS removes the lock-screen card 10 min after the last score', K1);
    const K2 = await park(false);
    ok(!K2.all && K2.mins === 60, tag + ': mid-round: still the 1 hr idle rule', K2);

    // tapped finish push on a phone that still has the round live
    const T = await p.evaluate(async (G) => {
      const g = JSON.parse(JSON.stringify(G)); delete g.finishedAt; g.code = 'TAP1'; g.updatedAt = 1000; state.game = g; state.viewOnlyMode = false;
      const inc = JSON.parse(JSON.stringify(g)); inc.updatedAt = 9000; inc.finishedAt = 8000;
      const _sg = safeGet; safeGet = async () => JSON.stringify(inc);
      let closed = 0; const _mc = maybeAutoCloseFinishedRound; maybeAutoCloseFinishedRound = function () { closed++; return true; };
      let loaded = 0; const _lg = loadGame; loadGame = async () => { loaded++; return inc; };
      await bgOpenFinishFromPush('TAP1'); const a = { fin: !!state.game.finishedAt, closed };
      state.game = JSON.parse(JSON.stringify(g)); closed = 0; loaded = 0;
      await openCrewRound('TAP1'); const c = { fin: !!state.game.finishedAt, closed, loaded };
      safeGet = _sg; maybeAutoCloseFinishedRound = _mc; loadGame = _lg;
      return { a, c, route: typeof window.bgOpenFinishFromPush === 'function' && typeof window.bgOnFinishPushReceived === 'function' };
    }, G);
    ok(T.a.fin && T.a.closed === 1, tag + ': tapping the finish push closes the round out on a phone that still had it live', T.a);
    ok(T.c.fin && T.c.closed === 1 && T.c.loaded === 0, tag + ': older app builds (push opens openCrewRound) close it out the same way', T.c);
    ok(T.route, tag + ': push-bridge entry points exist', T);

    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  // push-bridge routes round_summary
  const PB = fs.readFileSync(path.join(path.dirname(FILE), FILE.endsWith('index.html') ? 'push-bridge.js' : 'www/push-bridge.js'), 'utf8');
  ok(/type === 'round_summary' && code/.test(PB) && /bgOpenFinishFromPush/.test(PB) && /pushNotificationReceived/.test(PB), 'push-bridge.js routes the finish push to the results');
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2259_finish_delivery on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2259_finish_delivery on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
