// qa/qa_v2182_flows_gps.js -- v2182 Tyler decisions Q26 + Q39.
//  Q26 the map never answers (map library request held open): at 12 s the loading screen reads "Map unavailable — use
//      the scorecard" and the ✕ is on top and tappable; ✕ closes the map; before 12 s it still says Loading.
//  Q39 (1) a live round restored at startup never auto-opens the map (group-hole follow while on Home) -- after the
//      player goes into the round it follows as before, and a GPS tap at startup still opens it; (2) the ✕ is out of the
//      tab order while hidden (closed / under the spinner) and back in when shown; (3) "left the round?" and round rows
//      are >= 44 px tall at 320 and 390, the link growing upward only; (4) a disabled Delete round: .45 + default cursor.
//   node qa/qa_v2182_flows_gps.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const LS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/v2179_flows_finished_9hole_ls.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.route(/supabase\.co/, r => r.abort()); const held = []; await ctx.route(/maplibre/, r => { held.push(r); });
    await ctx.addInitScript(ls => { if (!sessionStorage.getItem('__seeded')) { for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.setItem('__seeded', '1'); } }, LS);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.accept().catch(() => {}));
    await p.addInitScript(FXSRC);
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate((d) => { if (d) document.documentElement.setAttribute('data-theme', 'dark'); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); }, dark);

    // ---- Q39 (1) no auto-open at startup; Q39 (2) ✕ focus while closed
    const S = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const x = document.getElementById('gps-close'); out.closedTab = x.getAttribute('tabindex'); out.closedAria = x.getAttribute('aria-hidden');
      const g = __FX.round4(6); __FX.stub('T'); g.courseId = 'buffalo-creek'; g.course = 'Buffalo Creek Golf Club'; localStorage.removeItem(KEY_AUTO_ADVANCE);
      // as tryRestore leaves it: the round in memory, the player on Home, not yet back in the round
      state.game = g; state.viewOnlyMode = false; state.currentHole = 6; state._scoreResumeAsked = false; switchTab('home'); await sleep(200);
      _lastUserActivityAt = 0; g.groupHole = { hole: 7, at: Date.now() }; reactToGroupHole(); await sleep(600);
      out.startup = { gps: document.getElementById('gps-overlay').classList.contains('open'), hole: state.currentHole, tab: document.querySelector('.panel.active').id };
      // the player goes into the round (Score -> the resume chooser -> continue), then back to the Board; the group moves on
      switchTab('score'); await sleep(200); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); out.asked = !!state._scoreResumeAsked;
      g.scores.G[6] = 4; g.scores.S[6] = 4; g.scores.T[6] = 4; g.scores.L[6] = 4; switchTab('board'); await sleep(200);
      _lastUserActivityAt = 0; g.groupHole = { hole: 8, at: Date.now() + 1 }; reactToGroupHole(); await sleep(800);
      out.after = { gps: document.getElementById('gps-overlay').classList.contains('open'), hole: state.currentHole };
      out.loadingTab = x.getAttribute('tabindex'); out.loadingCovered = document.getElementById('gps-loading').classList.contains('show');
      try { gpsView.close(); } catch (e) {} await sleep(200);
      // a GPS tap at startup (not yet back in the round) still opens the map
      state._scoreResumeAsked = false; switchTab('home'); await sleep(100); gpsView.open({}); await sleep(400);
      out.tap = document.getElementById('gps-overlay').classList.contains('open');
      return out; });
    ok(S.closedTab === '-1' && S.closedAria === 'true', tag + ' Q39 the hidden GPS ✕ is not focusable while the map is closed', S);
    ok(!S.startup.gps && S.startup.hole === 7 && S.startup.tab === 'panel-home', tag + ' Q39 a restored live round does not pop the map open on Home at startup (the hole still follows)', S);
    ok(S.asked && S.after.gps && S.after.hole === 8, tag + ' Q39 after going into the round the group-follow opens the map as before', S);
    ok(S.loadingCovered && S.loadingTab === '-1', tag + ' Q39 the ✕ under the loading screen is not focusable', S);
    ok(S.tap, tag + ' Q39 a GPS tap at startup still opens the map', S);

    // ---- Q26 the map library never answers: 12 s -> "Map unavailable — use the scorecard" + ✕ on top
    const U = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const ov = document.getElementById('gps-overlay'), x = document.getElementById('gps-close'), tx = document.querySelector('#gps-loading .gps-loading-txt');
      const onTop = () => { const r = x.getBoundingClientRect(); if (!r.width) return false; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(e && (e === x || x.contains(e))); };
      await sleep(6000); out.at6 = { txt: tx.textContent, top: onTop(), tab: x.getAttribute('tabindex') };
      await sleep(6600); out.at12 = { txt: tx.textContent, top: onTop(), tab: x.getAttribute('tabindex'), aria: x.getAttribute('aria-hidden'), spin: getComputedStyle(document.querySelector('#gps-loading .gps-spin')).display, open: ov.classList.contains('open') };
      x.click(); await sleep(400);
      out.closed = { open: ov.classList.contains('open'), unavail: ov.classList.contains('gps-unavail'), txt: tx.textContent, tab: x.getAttribute('tabindex'), body: document.body.classList.contains('gps-open') };
      return out; });
    ok(/Loading GPS/.test(U.at6.txt) && !U.at6.top && U.at6.tab === '-1', tag + ' Q26 before 12 s it still says Loading GPS (✕ covered, not focusable)', U);
    ok(U.at12.txt === 'Map unavailable — use the scorecard' && U.at12.top && U.at12.tab !== '-1' && U.at12.aria !== 'true' && U.at12.spin === 'none' && U.at12.open, tag + ' Q26 at 12 s: "Map unavailable — use the scorecard" and the ✕ on top, focusable', U);
    ok(!U.closed.open && !U.closed.unavail && /Loading GPS/.test(U.closed.txt) && U.closed.tab === '-1' && !U.closed.body, tag + ' Q26 ✕ closes the map and resets the loading screen', U);

    // ---- Q39 (3) tap targets, (4) disabled Delete round
    const T = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const g = __FX.round4(6); state.game = g; state.viewOnlyMode = false; state.currentHole = 7; state._scoreResumeAsked = true; switchTab('score'); renderScoreEntry(); await sleep(400);
      const L = [...document.querySelectorAll('#panel-score .bg-leave-lnk')]; out.links = L.length;
      out.linkH = L.map(e => Math.round(e.getBoundingClientRect().height * 10) / 10);
      const cs = L[0] && getComputedStyle(L[0]); out.pad = cs ? [cs.paddingTop, cs.paddingBottom, cs.marginTop, cs.marginBottom].join(' ') : '';
      // the link's box ends where its text ends (+4 px): it never reaches down over the row's buttons
      out.below = L.map(e => { const r = e.getBoundingClientRect(); const row = e.closest('.score-entry'); const btns = [...row.querySelectorAll('button')].filter(bb => bb.getBoundingClientRect().top >= r.top + r.height / 2); const top = btns.length ? Math.min(...btns.map(bb => bb.getBoundingClientRect().top)) : 1e9; return Math.round(top - r.bottom); });
      // round rows (Rounds tab, finished round from the fixture) + the friends' live rows style
      switchTab('rounds'); try { await loadRounds(); } catch (e) {} await sleep(800);
      out.rows = [...document.querySelectorAll('#panel-rounds .bg-rt-main, #panel-rounds .bg-rl-main')].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height));
      const t = document.createElement('div'); t.className = 'bg-fh-top'; document.body.appendChild(t); out.fhMin = getComputedStyle(t).minHeight; t.remove();
      const t2 = document.createElement('div'); t2.className = 'bg-rt-main'; document.body.appendChild(t2); out.rtMin = getComputedStyle(t2).minHeight; t2.remove();
      // disabled Delete round
      switchTab('score'); renderScoreEntry(); await sleep(200); const d = document.getElementById('btn-delete-round');
      const en = getComputedStyle(d); out.enabled = { op: en.opacity, cur: en.cursor };
      d.disabled = true; const ds = getComputedStyle(d); out.disabled = { op: ds.opacity, cur: ds.cursor }; d.disabled = false;
      return out; });
    ok(T.links >= 1 && T.linkH.every(h => h >= 44), tag + ' Q39 "left the round?" tap target >= 44 px', T);
    ok(/^24px 4px -24px -4px$/.test(T.pad) && T.below.every(v => v >= -1), tag + ' Q39 the link grows upward only (bottom unchanged, the buttons below stay clear)', T);
    ok(T.rows.length >= 1 && T.rows.every(h => h >= 44) && T.fhMin === '44px' && T.rtMin === '44px', tag + ' Q39 round rows >= 44 px', T);
    ok(T.enabled.op === '1' && Math.abs(parseFloat(T.disabled.op) - 0.45) < 0.01 && T.disabled.cur === 'default', tag + ' Q39 disabled Delete round: .45 opacity, default cursor', T);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2182_flows_gps ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
