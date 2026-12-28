'use strict';
// qa/qa_v2443_speed_rounds_lazy_tiles.js -- v2443 (overnight speed test): the Rounds list builds a finished round's tile
// when its row is first shown, not for all 400 rounds on every draw. Made-up phone + cloud of qa_v2335_speed_lib
// (400 past rounds). Checks:
//   * first draw builds only the rows on screen (red before v2443: one tile per round, ~400)
//   * "Show all" builds the rest; every row then reads EXACTLY like the list drawn fully open from the start
//   * search still finds a round by text that only its tile carries, and finds the same rounds as the fully-open list
//   * rows built late are tappable (their taps are wired), live / unfinished rounds are built at once
//   * the Stats tab's copy of the list behaves the same; redrawing twice in a row leaves one list, no page errors
//   node qa/qa_v2443_speed_rounds_lazy_tiles.js golf-app.html      (exit 1 on failure)
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2335_speed_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0;
  const __lazyShown = B => B.shownLazy === 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d == null ? null : d).slice(0, 400)); };
  const p = await LIB.open(chromium, FILE, { lat: 5, settle: 9000 });
  await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate(() => { window.__sleep = ms => new Promise(r => setTimeout(r, ms)); window.__tiles = 0; const f = bgRoundTileHtml; bgRoundTileHtml = function () { window.__tiles++; return f.apply(this, arguments); };
    window.__rows = () => [...document.querySelectorAll('#panel-rounds .rounds-row')]; window.__vis = r => r.style.display !== 'none' && r.offsetParent !== null;
    window.__norm = r => r.innerHTML.replace(/\s+/g, ' ').replace(/data-bg-[a-z-]+="[^"]*"/g, '').trim();
    window.__key = r => { const a = r.querySelector('[aria-label]'); return a ? a.getAttribute('aria-label') : null; };
    // the made-up phone keeps tidying its list for the first minute: wait until the list has stopped changing for 10 s
    window.__quiet = async () => { let last = -1, same = 0; for (let i = 0; i < 90; i++) { await __sleep(2000); const g = JSON.stringify(window._bgRoundsGen || {}) + '|' + __rows().length; if (g === last && __rows().length > 0) { if (++same >= 5) return; } else same = 0; last = g; } }; });
  // ---- 1. first draw
  const A = await p.evaluate(async () => { state._roundsExpanded = false; state._roundsExpSec = {}; state._roundsFilter = 'all'; switchTab('rounds'); await __quiet(); window.__tiles = 0; await loadRounds(); await __sleep(300);
    const rows = __rows(); return { rows: rows.length, shown: rows.filter(__vis).length, tiles: window.__tiles, lazy: rows.filter(r => typeof r._bgLazy === 'function').length, shownLazy: rows.filter(r => __vis(r) && typeof r._bgLazy === 'function').length, shownNoTap: rows.filter(r => __vis(r) && !(r.querySelector('.past-row-tap, .recent-row-tap') || {}).onclick).length,
      liveLazy: rows.filter(r => r.dataset.st !== 'complete' && typeof r._bgLazy === 'function').length, more: (document.getElementById('rounds-showmore') || {}).textContent }; });
  ok(A.rows >= 300, 'the made-up phone has hundreds of rounds in the list', A);
  ok(A.tiles <= 40, 'first draw builds only the tiles on screen, not one per round (red before v2443: ' + A.rows + ')', A);
  ok(A.shown >= 5 && A.shown <= 20 && A.shownLazy === 0 && A.shownNoTap === 0, 'every row on screen has its tile and its tap', A);
  ok(A.liveLazy === 0, 'live / unfinished / scheduled rounds are never left for later', A.liveLazy);
  ok(/Show all \d+ rounds/.test(A.more || ''), 'the Show all button still counts every round', A.more);
  // ---- 2. Show all -> the rest are built; compare with a list drawn fully open from the start
  const B = await p.evaluate(async () => { let o = null;
    // the made-up phone repairs a few old score lines in the background, so a pair of draws can straddle a repair: take up to 4 pairs
    for (let attempt = 1; attempt <= 4; attempt++) {
      state._roundsExpanded = false; state._roundsExpSec = {}; await loadRounds(); await __sleep(400); window.__tiles = 0; document.getElementById('rounds-showmore').click(); await __sleep(600); const rows = __rows(); const lazyHtml = {}; rows.forEach(r => { const k = __key(r); if (k) lazyHtml[k] = __norm(r); });
      o = { attempt, rows: rows.length, shown: rows.filter(__vis).length, tiles: window.__tiles, lazy: rows.filter(r => typeof r._bgLazy === 'function').length, shownLazy: rows.filter(r => __vis(r) && typeof r._bgLazy === 'function').length, noTap: rows.filter(r => __vis(r) && !(r.querySelector('.past-row-tap, .recent-row-tap') || {}).onclick).length };
      // the reference: expanded BEFORE the draw, so every row is built in the first pass (how every build before v2443 drew it)
      state._roundsExpanded = true; state._roundsExpSec = { tourney: true, league: true }; await loadRounds(); await __sleep(600); const ref = {}; __rows().forEach(r => { const k = __key(r); if (k) ref[k] = __norm(r); });
      const both = Object.keys(ref).filter(k => lazyHtml[k] != null); o.refRows = Object.keys(ref).length; o.both = both.length; const bad = both.filter(k => ref[k] !== lazyHtml[k]); o.diff = bad.length; if (bad.length) { o.k = bad[0]; let i = 0; const a = lazyHtml[bad[0]], b3 = ref[bad[0]]; while (a[i] === b3[i]) i++; o.a = a.slice(Math.max(0, i - 40), i + 100); o.b = b3.slice(Math.max(0, i - 40), i + 100); }
      if (o.both >= 100 && o.diff === 0) break; await __sleep(4000); }
    state._roundsExpanded = false; state._roundsExpSec = {}; return o; });
  ok(B.shown >= 100 && B.tiles >= B.shown - 25 && B.noTap === 0 && __lazyShown(B), 'Show all: the rest of the main list is built now, and tappable', B);
  ok(B.both >= 100 && B.diff === 0, 'every row built late reads exactly like the same round in a list drawn fully open', B);
  // ---- 3. search: reads every round's full tile text (so it builds them first) and shows exactly the rounds that match
  const C = await p.evaluate(async () => { const inp = document.getElementById('rounds-search'); const o = {};
    state._roundsExpanded = false; state._roundsExpSec = {}; await loadRounds(); await __sleep(500); const hidden = __rows().filter(r => !__vis(r) && typeof r._bgLazy === 'function'); o.lazyBefore = hidden.length; if (!hidden.length) { o.res = {}; o.q0 = ''; return o; }   // a build from before v2443
    // words that only the finished tile carries: its date reads "Oct 16, 2026", the plain row underneath says 10/16/2026
    const probe = hidden[Math.floor(hidden.length / 2)]; const plain = probe.textContent.toLowerCase(); const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(plain);
    const q0 = m ? new Date(+m[3], +m[1] - 1, +m[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toLowerCase() : ''; o.q0 = q0; o.tileOnly = !!q0 && plain.indexOf(q0) < 0; o.lazyAgain = __rows().filter(r => typeof r._bgLazy === 'function').length;
    const run = async q => { inp.value = q; inp.dispatchEvent(new Event('input', { bubbles: true })); await __sleep(300); const all = __rows(); const got = all.filter(__vis), want = all.filter(r => r.textContent.toLowerCase().includes(q)); return [got.length, want.length, got.length === want.length && got.every(r => want.indexOf(r) >= 0), all.filter(r => typeof r._bgLazy === 'function').length]; };
    o.res = {}; for (const q of [q0, 'course 7', 'kevin', 'zzzz-nothing']) o.res[q] = await run(q);
    inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); for (let i = 0; i < 40; i++) { await __sleep(300); if (__rows().filter(__vis).length) break; }   /* a background redraw may be mid-way */ o.shownAfterClear = __rows().filter(__vis).length; return o; });
  ok(C.lazyBefore > 100 && C.lazyAgain === C.lazyBefore, 'a fresh collapsed draw leaves the hidden rounds unbuilt', [C.lazyBefore, C.lazyAgain]);
  ok(C.tileOnly && C.res[C.q0] && C.res[C.q0][0] >= 1 && C.res[C.q0][2], 'search finds a hidden round by words only its tile carries (' + C.q0 + ')', C);
  ok(!!C.res['course 7'] && Object.values(C.res).every(x => x[2] && x[3] === 0) && C.res['course 7'][0] > 0 && C.res['zzzz-nothing'][0] === 0, 'every search shows exactly the rounds whose text matches, with all tiles built', C.res);
  ok(C.shownAfterClear >= 5 && C.shownAfterClear <= 20, 'clearing the search goes back to the short list', C.shownAfterClear);
  // ---- 4. a late-built row opens its round; the filter chips still work
  const D = await p.evaluate(async () => { const o = {}; document.getElementById('rounds-showmore').click(); await __sleep(500); const rows = __rows().filter(__vis); const row = rows[rows.length - 3]; const tap = row.querySelector('.past-row-tap, .recent-row-tap'); o.tap = typeof tap.onclick;
    let opened = null; const a = window.openRoundBetsSheet, b2 = window.openRoundCardFor; openRoundBetsSheet = function (c) { opened = 'sheet:' + c; }; openRoundCardFor = function (s) { opened = 'card'; }; try { tap.click(); } catch (e) { o.err = String(e).slice(0, 80); } await __sleep(200); o.opened = opened; openRoundBetsSheet = a; openRoundCardFor = b2;
    document.getElementById('rounds-showmore').click(); await __sleep(300);
    const chips = [...document.querySelectorAll('#panel-rounds [data-rf], #panel-rounds .bg-rf-chip')].map(c => (c.textContent || '').trim()); o.chips = chips.slice(0, 5);
    state._roundsFilter = 'complete'; window._bgApplyRoundsFilter(); await __sleep(200); o.complete = __rows().filter(__vis).every(r => r.dataset.st === 'complete' && typeof r._bgLazy !== 'function'); state._roundsFilter = 'all'; window._bgApplyRoundsFilter(); return o; });
  ok(D.tap === 'function' && !!D.opened, 'a row built late is wired: tapping it opens the round', D);
  ok(D.complete, 'the filter chips show built rows only', D);
  // ---- 5. two redraws at once; nothing on any screen is left unbuilt
  const E = await p.evaluate(async () => { const o = {}; state._roundsExpanded = false; loadRounds(); loadRounds(); await __quiet(); const r2 = __rows(); o.rows = r2.length; const keys = r2.map(r => r.textContent.replace(/\s+/g, ' ')); o.dups = keys.length - new Set(keys).size; o.shown = r2.filter(__vis).length; o.shownLazy = r2.filter(r => __vis(r) && typeof r._bgLazy === 'function').length;
    switchTab('stats'); await __sleep(6000); o.statsShownLazy = [...document.querySelectorAll('.rounds-row')].filter(r => __vis(r) && typeof r._bgLazy === 'function').length; return o; });
  ok(E.rows > 100 && E.dups === 0 && E.shown >= 5 && E.shownLazy === 0, 'two redraws at once leave one complete list', E);
  ok(E.statsShownLazy === 0, 'Stats tab: no row on screen is left unbuilt', E);
  ok(!p.errs.length, 'no page errors', p.errs.slice(0, 4));
  await p.done();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2443_speed_rounds_lazy_tiles'); fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
