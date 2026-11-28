// qa/qa_v2099_elevens_on_tournament_configure_day.js -- real Chromium, phone sizes, real taps.
// Tyler 11/28: "I went to add 11's as a tournament game and it was not listed." The tournament's Configure Day hid the
// 11's and Team 11's tiles (not on T2_DAY_MAIN_ALLOW). They must be listed, tick with a tap, default to the
// whole-field pool, and Save Day must store them on the event.
//   node qa/qa_v2099_elevens_on_tournament_configure_day.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, type] of [[390, 'oneday'], [320, 'oneday'], [390, 'team']]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    const tag = W + 'px ' + type;
    await p.evaluate(async (type) => {
      ['auth-modal'].forEach(id => { const m = document.getElementById(id); if (m) m.classList.remove('show'); });
      const names = ['Tyler OConnor', 'Larry Perkins', 'Steve Miller', 'Gregory Jackson', 'Kevin Wells', 'Britt Hogland', 'Tommy Hall', 'Michael Wells'];
      const pl = names.map((nm, i) => ({ id: 'tp' + i, display_name: nm, handicap: 6 + i, user_id: 'u' + i, team: type === 'team' ? (i < 4 ? 'A' : 'B') : null }));
      const T = { id: 't2099', name: 'QA', num_days: 1, status: 'setup', commissioner_id: 'u0', settings: { type: type === 'oneday' ? 'oneday' : 'team', dayGames: {} } };
      _t2Current = T; _authUser = { id: 'u0' };
      t2CanManage = () => true; t2GetPlayers = async () => pl; t2GetDays = async () => [{ id: 'd1', day_number: 1 }]; t2GetGroups = async () => []; t2Get = async () => T;
      try { t2GetMembersForGroups = async () => ({}); } catch (e) {}
      window.__merged = null; t2MergeSettings = async (id, fn) => { const s = JSON.parse(JSON.stringify(T.settings)); fn(s); window.__merged = s; T.settings = s; return true; };
      try { supa = { rpc: async () => ({ data: null, error: null }), from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }), single: async () => ({ data: null, error: null }) }) }), update: () => ({ eq: async () => ({ error: null }) }) }) }; } catch (e) {}
      try { openEditMyName = async () => {}; } catch (e) {}   // the harness has no profile name; that prompt is not part of this test
      showToast = (m) => { (window.__toasts = window.__toasts || []).push(String(m)); };
      await openT2DayConfig(1, {});
    }, type);
    await p.waitForTimeout(900);
    await p.addStyleTag({ content: '#edit-name-modal{display:none!important}' });   // the harness has no profile name; that prompt is not part of this test
    const st = () => p.evaluate(() => { const one = k => { const cb = document.getElementById('game-' + k), c = cb && cb.closest('.game-toggle'); if (!c) return null; const r = c.getBoundingClientRect(); return { shown: c.style.display !== 'none' && r.height > 0, checked: cb.checked, inside: r.left >= 0 && r.right <= innerWidth + 0.5, txt: c.innerText.replace(/\s+/g, ' ').trim().slice(0, 40), off: c.classList.contains('bg-gate-off') || c.getAttribute('aria-disabled') === 'true' }; };
      const sc = document.getElementById('elevens-scope'); const row = sc ? sc.closest('.bg-el-scope') : null;
      return { cfg: !!state._t2DayConfig, el: one('elevens'), tel: one('team-elevens'), bb: one('birdiePool'), scope: sc ? sc.value : null, scopeShown: row ? (row.style.display !== 'none' && row.getBoundingClientRect().height > 0) : null, over: document.documentElement.scrollWidth > innerWidth, toasts: (window.__toasts || []).slice(-3) }; });
    for (const sec of ['Single games', 'Team games', 'Extras']) { const h = p.locator('summary:visible', { hasText: sec }).first(); await h.scrollIntoViewIfNeeded(); await h.tap(); await p.waitForTimeout(450); }   // the sections start folded
    let S = await st();
    ok(S.cfg, 'A0 ' + tag + ' Configure Day opened', S);
    ok(S.el && S.el.shown && /11.s/.test(S.el.txt) && S.el.inside && !S.el.off, 'A1 ' + tag + ' 11\'s is listed among the tournament games', S.el);
    ok(S.tel && S.tel.shown && /Team 11.s/.test(S.tel.txt) && S.tel.inside, 'A2 ' + tag + ' Team 11\'s is listed too', S.tel);
    ok(S.bb && S.bb.shown && !S.over, 'A3 ' + tag + ' the rest of the list is still there (Birdie Bump) and nothing runs off the side', { bb: S.bb, over: S.over });
    if (W === 390 && type === 'oneday') await p.screenshot({ path: '/tmp/v2099_day.png', fullPage: true });
    const tile = p.locator('#game-elevens').locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " game-toggle ")][1]');
    await tile.scrollIntoViewIfNeeded(); await tile.tap(); await p.waitForTimeout(500);
    S = await st();
    ok(S.el.checked, 'A4 ' + tag + ' a tap turns 11\'s on', S.el);
    ok(S.scope === 'field' && S.scopeShown, 'A5 ' + tag + ' its "who plays for the pool" row shows and starts on Whole field', S);
    const G = await p.evaluate(() => { let s = null, e = ''; try { s = gatherSetup(); } catch (x) { e = String(x); } return { e, el: s && s.games && s.games.elevens, toasts: (window.__toasts || []).slice(-2) }; });
    ok(G.el && G.el.scope === 'field' && (G.el.payout === 'winner' || G.el.payout === '8020' || G.el.payout === '7030'), 'A6 ' + tag + ' the day setup carries 11\'s as the whole-field pool', G);
    const sb = p.locator('button:visible', { hasText: /^(💾 )?Save( Day)?( 1)?$/ }).last(); await sb.scrollIntoViewIfNeeded(); await sb.tap(); await p.waitForTimeout(1200);
    await p.waitForTimeout(600);
    const M = await p.evaluate(() => ({ dg: window.__merged && window.__merged.dayGames && window.__merged.dayGames[1], toasts: (window.__toasts || []).slice(-3) }));
    ok(M.dg && M.dg.elevens && M.dg.elevens.scope === 'field', 'A7 ' + tag + ' Save Day stores 11\'s on the event (whole field)', M);
    ok(errs.length === 0, 'A8 ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
