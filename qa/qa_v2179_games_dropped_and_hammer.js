// qa/qa_v2179_games_dropped_and_hammer.js -- (1) a game the engine drops (a player removed from a 4-player / team game) keeps a
// tile that says "Dropped" and why, on the Board and the Score screen (v983/v2009 "never vanish"); 6's and Dynamic Vegas record
// the drop like Vegas. (2) Setup: Hammer Team (2v2) with 3 or 5 players stops with a message; Individual saves; 2 and 4 save.
//   node qa/qa_v2179_games_dropped_and_hammer.js golf-app.html
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate(() => { saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {} });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const D = await p.evaluate(async () => {
    const { mk, cat } = window.__G; const out = {};
    for (const k of ['vegas', 'sixes', 'dvegas', 'teamMatch', 'teamLowball', 'comboScore', 'shamble', 'ryderCup', 'scramble', 'umbrella', 'highLow', 'hammer', 'nassau']) {
      const g = mk({ n: 4, thru: 12, seed: 5 }); g.games[k] = cat(g)[k]; g.players = g.players.slice(0, 3); delete g.scores.P3; g.removedPlayerIds = ['P3'];
      state.game = g; state.currentHole = 13; state.viewOnlyMode = false; _bgGT.closedBoard = {}; _bgGT.openScore = {};
      switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 250)); try { bgGtPaint(true); } catch (e) {}
      const board = [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].map(c => c.innerText.replace(/\s+/g, ' '));
      switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 350)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const score = [...document.querySelectorAll('#score-game-tiles .bg-gt-name')].map(e => e.textContent.trim());
      const ag = computeAllGameMoney(g); out[k] = { board, score, moved: ag.byGame.some(x => Object.values(x.money).some(v => Math.abs(v) > 0.001)) };
    }
    return out;
  });
  Object.keys(D).forEach(k => { const r = D[k];
    ok(r.board.length >= 1 && r.board.some(t => /Dropped|dropped/.test(t)), k + ': a removed player drops the game and the Board says so', r.board);
    ok(r.score.length >= 1, k + ': the Score screen keeps the game\'s tile', r.score);
    ok(!r.moved, k + ': a dropped game moves no units');
    ok(!r.board.some(t => /NaN|undefined/.test(t)), k + ': clean text', r.board);
  });
  // a healthy round still has no "Dropped" anywhere
  const H = await p.evaluate(async () => { const { mk, cat } = window.__G; const g = mk({ n: 4, finished: true, seed: 8 }); const C = cat(g); ['vegas', 'sixes', 'teamMatch', 'hammer', 'nassau'].forEach(k => g.games[k] = C[k]); state.game = g; state.viewOnlyMode = true; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 300)); try { bgGtPaint(true); } catch (e) {} return document.getElementById('panel-board').innerText; });
  ok(!/Dropped/.test(H), 'a healthy 4-player round shows no "Dropped" tile');
  // Hammer setup
  const S = await p.evaluate(() => {
    const out = {}; const toasts = []; const _st = window.showToast; window.showToast = m => toasts.push(String(m));
    const tick = (el, v) => { if (el.checked !== v) { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); } };
    for (const n of [2, 3, 4, 5]) for (const mode of ['team', 'individual']) {
      $('players-list').innerHTML = ''; ['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins', 'Kevin Wells'].slice(0, n).forEach((nm, i) => addPlayerRow(nm.split(' ')[0], nm.split(' ')[1], 5 + i, false, true));
      document.querySelectorAll('input[type=checkbox][id^="game-"]').forEach(x => tick(x, false)); tick($('game-hammer'), true);
      $('hammer-mode-team').checked = mode === 'team'; $('hammer-mode-individual').checked = mode === 'individual'; toasts.length = 0;
      const s = gatherSetup(); out[n + mode] = { saved: !!(s && s.games && s.games.hammer), mode: s && s.games && s.games.hammer && s.games.hammer.mode, toasts: toasts.slice() };
    }
    window.showToast = _st; return out;
  });
  [2, 4].forEach(n => ok(S[n + 'team'].saved, 'Hammer Team with ' + n + ' players saves', S[n + 'team']));
  [3, 5].forEach(n => ok(!S[n + 'team'].saved && /Hammer Team \(2v2\) needs 2 or 4 players/.test(S[n + 'team'].toasts.join(' ')), 'Hammer Team with ' + n + ' players stops with a clear message', S[n + 'team']));
  [2, 3, 4, 5].forEach(n => ok(S[n + 'individual'].saved && S[n + 'individual'].mode === 'individual', 'Hammer Individual with ' + n + ' players saves', S[n + 'individual']));
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
