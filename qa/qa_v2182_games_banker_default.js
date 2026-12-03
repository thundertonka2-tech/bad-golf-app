// qa/qa_v2182_games_banker_default.js -- v2182 Tyler decision Q5: Banker's first round pre-fills the default value with 1.
// The remembered last value still wins (0 allowed), a saved round's own value wins over both, a cleared box still asks.
//   node qa/qa_v2182_games_banker_default.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {};
      const out = {}; const toasts = []; window.showToast = m => toasts.push(String(m)); window._suppressToasts = false;
      const tick = (el, v) => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
      const box = document.getElementById('banker-default-bet');
      try { localStorage.removeItem('golf:banker-default-bet'); } catch (e) {}
      box.value = '';
      ['Al', 'Bo', 'Cy'].forEach((nm, i) => { try { addPlayerRow(nm, 'Q' + i, 0, false, true); } catch (e) {} });
      document.querySelectorAll('input[type=checkbox][id^="game-"]').forEach(x => { if (x.checked) tick(x, false); });
      tick(document.getElementById('game-banker'), true);
      out.first = box.value;
      let s = gatherSetup(); out.firstSaved = s && s.games.banker ? s.games.banker.defaultBet : 'none'; out.firstToasts = toasts.slice();
      box.value = '0'; s = gatherSetup(); out.zeroSaved = s && s.games.banker ? s.games.banker.defaultBet : 'none';
      out.zeroRemembered = localStorage.getItem('golf:banker-default-bet');
      box.value = ''; syncBankerModeUI(); out.afterZero = box.value;
      box.value = '3'; gatherSetup(); box.value = ''; syncBankerModeUI(); out.afterThree = box.value;
      const names = getCurrentSetupPlayers().map(x => x.name);
      applySavedConfig({ players: names.map((x, i) => ({ id: 'p' + i, name: x, hcp: 0 })), games: { banker: { value: 2, net: true, mode: 'rotation', defaultBet: 2 } } });
      out.saved = box.value;
      box.value = ''; toasts.length = 0; s = gatherSetup(); out.blank = { saved: !!(s && s.games), toasts: toasts.slice() };
      return out;
    }, dark);
    ok(R.first === '1', tag + ' first Banker round: the default value box starts at 1', R.first);
    ok(R.firstSaved === 1 && !R.firstToasts.some(t => /Banker/.test(t)), tag + ' ticking Banker just works (saves 1, no prompt)', [R.firstSaved, R.firstToasts]);
    ok(R.zeroSaved === 0 && R.zeroRemembered === '0' && R.afterZero === '0', tag + ' 0 allowed: saved, remembered, and restored next time', [R.zeroSaved, R.zeroRemembered, R.afterZero]);
    ok(R.afterThree === '3', tag + ' the remembered last value wins over the 1', R.afterThree);
    ok(R.saved === '2', tag + ' a saved round keeps its own value', R.saved);
    ok(!R.blank.saved && R.blank.toasts.some(t => /Banker/.test(t)), tag + ' a box the player clears still asks for a number', R.blank);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
