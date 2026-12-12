// qa_v2263_server_twin_hidden_skip.js -- v2263 speed (b): after a score tap the phone copy ("stacked twin") of the
// Board's scorecard was rebuilt although the Board was not on screen -- clone the whole card twice, cut the columns,
// re-parse -- on every tap.
//  * on the Score screen, a score tap no longer rebuilds the Board's twin                       <- red before v2263
//  * the Score screen's own twin (the card the player is looking at) IS rebuilt and shows the new score
//  * opening the Board rebuilds its twin at once, before the next paint, and it is exactly what a fresh build gives
//  * with the Board on screen, a change rebuilds its twin as before; back on Score the same holds the other way round
//   node qa_v2263_server_twin_hidden_skip.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.addInitScript(FXSRC);
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); const g = __FX.round4(); __FX.stub('T'); state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); });
  await p.waitForTimeout(1800);
  // helpers in the page
  await p.evaluate(() => {
    window.__tw = id => document.getElementById(id)._bgScTwin;
    window.__mark = id => { const t = __tw(id).querySelector('table'); if (t) t.__qaMark = 1; return !!t; };
    window.__kept = id => { const t = __tw(id).querySelector('table'); return !!(t && t.__qaMark); };
    window.__fresh = id => { const t = document.getElementById(id); const pair = bgScSplit(t, state.game); const d = document.createElement('div'); d.innerHTML = pair ? pair[0].outerHTML + pair[1].outerHTML : '';
      d.querySelectorAll('table').forEach(x => { x.classList.remove('bg-sc-wide-table'); x.removeAttribute('id'); }); const tt = d.querySelectorAll('table'); tt.forEach((x, i) => { if (i < tt.length - 1) x.querySelectorAll('tr.sc-ub-foot').forEach(r => r.remove()); }); return d.innerHTML; };
    window.__tap = () => { const pl = state.game.players[0]; const bs = [...document.querySelectorAll('.score-grid button[data-set][data-pid="' + pl.id + '"]')].filter(x => !x.classList.contains('is-on') && !x.disabled); const bt = bs[bs.length - 1]; bt.click(); return bt.dataset.set; };
    window.__cell13 = id => { const tabs = __tw(id).querySelectorAll('table'); const txt = []; tabs.forEach(t => t.querySelectorAll('tbody tr').forEach(tr => txt.push(tr.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)))); return txt.join(' | '); };
  });
  const s0 = await p.evaluate(() => ({ boardTwin: !!__tw('scorecard'), scoreTwin: !!__tw('scorecard-score-tab'), scoreTwinTables: __tw('scorecard-score-tab').querySelectorAll('table').length }));
  ok(s0.boardTwin && s0.scoreTwin && s0.scoreTwinTables === 2, 'both cards have a stacked twin; the Score screen one is built (two nines)', s0);
  // --- 1. tap on the Score screen: the hidden Board twin must not be rebuilt
  await p.evaluate(() => { __mark('scorecard'); __mark('scorecard-score-tab'); });
  const hadBoardTwinTable = await p.evaluate(() => !!__tw('scorecard').querySelector('table'));
  const before = await p.evaluate(() => __cell13('scorecard-score-tab'));
  await p.evaluate(() => __tap()); await p.waitForTimeout(1900);            // tap + the 500 ms follow-up repaint + observers
  const a1 = await p.evaluate(() => ({ boardKept: __kept('scorecard'), scoreKept: __kept('scorecard-score-tab'), after: __cell13('scorecard-score-tab'), boardPanelActive: document.getElementById('panel-board').classList.contains('active'),
    boardTableChanged: document.getElementById('scorecard').querySelectorAll('tr').length > 0 }));
  ok(!a1.boardPanelActive && a1.boardTableChanged, 'the Board is not on screen and its table was repainted in the background', a1);
  ok(!hadBoardTwinTable || a1.boardKept, 'the Board twin (not on screen) was NOT rebuilt by the tap', { hadBoardTwinTable, boardKept: a1.boardKept });
  ok(hadBoardTwinTable || await p.evaluate(() => !__tw('scorecard').querySelector('table')), 'a Board twin that was never shown stays unbuilt', null);
  ok(!a1.scoreKept, 'the Score screen twin (on screen) WAS rebuilt', a1.scoreKept);
  ok(a1.after !== before, 'the Score screen twin shows the new score', null);
  // --- 2. open the Board: its twin is rebuilt in the same turn and equals a fresh build
  const a2 = await p.evaluate(async () => { switchTab('board'); await Promise.resolve(); await new Promise(r => setTimeout(r, 0));
    return { tables: __tw('scorecard').querySelectorAll('table').length, same: __tw('scorecard').innerHTML === __fresh('scorecard'), len: __tw('scorecard').innerHTML.length }; });
  ok(a2.tables === 2 && a2.len > 500, 'opening the Board builds its twin immediately (two nines)', a2);
  ok(a2.same, 'the Board twin is exactly what a fresh build of the card gives', { len: a2.len });
  await p.waitForTimeout(900);
  const a2b = await p.evaluate(() => __tw('scorecard').innerHTML === __fresh('scorecard'));
  ok(a2b, 'still identical after the Board has settled', null);
  // --- 3. Board on screen: a repaint rebuilds its twin as before; the hidden Score twin waits
  await p.evaluate(() => { __mark('scorecard'); __mark('scorecard-score-tab'); const g = state.game, pl = g.players[1]; const i = g.scores[pl.id].findIndex(v => v == null); g.scores[pl.id][i] = 7; renderBoard(); try { renderScoreTabScorecard(g); } catch (e) {} });
  await p.waitForTimeout(700);
  const a3 = await p.evaluate(() => ({ boardKept: __kept('scorecard'), scoreKept: __kept('scorecard-score-tab'), same: __tw('scorecard').innerHTML === __fresh('scorecard') }));
  ok(!a3.boardKept && a3.same, 'with the Board on screen a change rebuilds its twin, matching a fresh build', a3);
  ok(a3.scoreKept, 'the Score screen twin (now hidden) waits', a3.scoreKept);
  // --- 4. back to Score: its twin catches up at once
  const a4 = await p.evaluate(async () => { switchTab('score'); await Promise.resolve(); await new Promise(r => setTimeout(r, 0)); return { kept: __kept('scorecard-score-tab'), same: __tw('scorecard-score-tab').innerHTML === __fresh('scorecard-score-tab') }; });
  ok(!a4.kept && a4.same, 'back on Score its twin is rebuilt at once and matches a fresh build', a4);
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2263_server_twin_hidden_skip');
  fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('TEST ERROR', e); process.exit(2); });
