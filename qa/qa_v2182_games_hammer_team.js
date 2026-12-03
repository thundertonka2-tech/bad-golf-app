// qa/qa_v2182_games_hammer_team.js -- v2182 Tyler decision Q6: Hammer offers "Team (2v2)" only with 2 or 4 players. Otherwise it is
// hidden, and a picked Team falls back to Individual when the count changes.   node qa/qa_v2182_games_hammer_team.js golf-app.html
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
      saveGame = async () => true; console.warn = () => {}; window.showToast = () => {};
      const out = {}; const wait = ms => new Promise(r => setTimeout(r, ms));
      const tick = (el, v) => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
      const tm = document.getElementById('hammer-mode-team'), ind = document.getElementById('hammer-mode-individual');
      const st = () => ({ n: getCurrentSetupPlayers().length, shown: tm.closest('label').style.display !== 'none', team: tm.checked, ind: ind.checked, dis: tm.disabled });
      const rows = () => document.querySelectorAll('#players-list > *');
      const add = async nm => { addPlayerRow(nm, 'Q', 0, false, true); try { updateGameVisibilityForPlayerCount(); } catch (e) {} await wait(50); };
      document.querySelectorAll('input[type=checkbox][id^="game-"]').forEach(x => { if (x.checked) tick(x, false); });
      for (const nm of ['Al', 'Bo', 'Cy', 'Di']) await add(nm);
      tick(document.getElementById('game-hammer'), true);
      out.four = st();
      let s = gatherSetup(); out.fourSaved = s && s.games.hammer ? s.games.hammer.mode : 'none';
      await add('Ed'); out.five = st();
      s = gatherSetup(); out.fiveSaved = s && s.games.hammer ? s.games.hammer.mode : 'none';
      // back to four: Team is offered again (Individual stays picked)
      const last = rows()[rows().length - 1]; if (last) last.remove(); updateGameVisibilityForPlayerCount(); out.backToFour = st();
      // the player taps Individual himself at 4: a trip through 5 never undoes it
      tm.checked = false; ind.checked = true; ind.dispatchEvent(new Event('change', { bubbles: true }));
      await add('Ed'); const l2 = rows()[rows().length - 1]; if (l2) l2.remove(); updateGameVisibilityForPlayerCount(); out.ownPick = st();
      tm.checked = true; ind.checked = false; tm.dispatchEvent(new Event('change', { bubbles: true }));
      const r2 = rows(); if (r2.length) r2[r2.length - 1].remove(); updateGameVisibilityForPlayerCount(); out.three = st();
      const r3 = rows(); if (r3.length) r3[r3.length - 1].remove(); updateGameVisibilityForPlayerCount(); out.two = st();
      // reopen a saved Team Hammer on a 3-player card
      for (const nm of ['Fy']) await add(nm);
      const names = getCurrentSetupPlayers().map(x => x.name);
      applySavedConfig({ players: names.map((x, i) => ({ id: 'p' + i, name: x, hcp: 0 })), games: { hammer: { value: 2, net: true, carry: false, mode: 'team' } } });
      out.reopen3 = st();
      return out;
    }, dark);
    ok(R.four.n === 4 && R.four.shown && R.four.team && !R.four.dis && R.fourSaved === 'team', tag + ' 4 players added one by one: Team (2v2) offered, picked and saved', [R.four, R.fourSaved]);
    ok(R.five.n === 5 && !R.five.shown && !R.five.team && R.five.ind && R.fiveSaved === 'individual', tag + ' 5 players: Team hidden, falls back to Individual', [R.five, R.fiveSaved]);
    ok(R.backToFour.n === 4 && R.backToFour.shown && R.backToFour.team, tag + ' back to 4: Team offered again (only the count had moved it, so Team comes back)', R.backToFour);
    ok(R.ownPick.n === 4 && R.ownPick.ind && !R.ownPick.team, tag + ' a player\'s own Individual pick is never undone', R.ownPick);
    ok(R.three.n === 3 && !R.three.shown && R.three.ind && !R.three.team, tag + ' 3 players: Team hidden, Individual', R.three);
    ok(R.two.n === 2 && R.two.shown, tag + ' 2 players: Team offered', R.two);
    ok(R.reopen3.n === 3 && !R.reopen3.shown && R.reopen3.ind, tag + ' reopening a Team Hammer on 3 players falls back to Individual', R.reopen3);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
