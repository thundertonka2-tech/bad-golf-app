// qa/qa_v2443_games_remove_player_no_si.js -- two holes the older suites never walked:
//  1. a player REMOVED from a round (the app's own bgPurgePlayerFromRound), for every game, 3-6 players, finished and part-way: he is off the card,
//     he has no units in any game, every game still adds to zero, and no saved game still lists him -- Snake's own list and the extra Quota bets included;
//  2. a round with NO stroke-index list (1,207 saved rounds have none): every game settles without throwing, Skins included, and adds to zero.
//  3. a 2 v 2 team game after one player is removed keeps a "game dropped" row with the reason (all ten team games, Umbrella included).
//  4. Wolf / Banker with only 2 players left keep a "game dropped" row with the reason.
//   node qa/qa_v2443_games_remove_player_no_si.js golf-app.html
'use strict';
const path = require('path'), vm = require('vm'); const { loadApp } = require(path.join(__dirname, 'app.js')); const LIB = require('./qa_v2179_games_lib.js');
const app = loadApp(path.resolve(process.argv[2] || 'golf-app.html'));
vm.runInContext('console.warn = () => {}; var __G = (' + LIB.toString() + ')();', app.ctx);
function T() {
  const { mk, cat, check } = __G; const out = { n: 0, fails: [], removed: 0, nosi: 0 }; const J = JSON.stringify; const ok = (c, m) => { out.n++; if (!c) out.fails.push(m); };
  const keys = Object.keys(cat(mk({ n: 4 })));
  keys.forEach(k => [3, 4, 5, 6].forEach(n => [18, 9].forEach(H => [{ finished: true }, { thru: 12 }].forEach(pr => [0, 1, n - 1].forEach(who => [1, 2].forEach(s => {
    out.removed++; const g = mk(Object.assign({ n, holes: H, seed: s * 11 + n }, pr)); g.games[k] = cat(g)[k]; const gone = g.players[who].id, lab = k + ' ' + n + 'p/' + H + (pr.finished ? '/fin' : '/thru12') + ' remove ' + gone;
    if (k === 'quota') { const ids = g.players.map(p => p.id), nm = g.players.map(p => p.name); g.games.quotaMore = [Object.assign({}, g.games.quota, { participants: ids.slice(0, 3), participantNames: nm.slice(0, 3), value: 2 }), Object.assign({}, g.games.quota, { participants: ids.slice(-2), participantNames: nm.slice(-2), value: 3 })]; }
    try { bgPurgePlayerFromRound(g, [gone], []); } catch (e) { ok(false, lab + ': removing threw ' + e); return; }
    ok(!g.players.some(p => p.id === gone), lab + ': still on the card');
    const c = check(g, lab); c.bad.forEach(x => { out.n++; out.fails.push(x); }); if (!c.ag) return;
    ok(Math.abs(c.ag.combined[gone] || 0) < 0.001, lab + ': the removed player still has units ' + c.ag.combined[gone]);
    c.ag.byGame.forEach(b => ok(Math.abs(b.money[gone] || 0) < 0.001, lab + ': the removed player is still in ' + b.key + ' for ' + b.money[gone]));
    ok(J(g.games).indexOf('"' + gone + '"') < 0, lab + ': the saved game still lists the removed player ' + J(g.games).slice(0, 300));
    const nmGone = ['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins', 'Kevin Wells', 'Hoon Lee'][who]; ok(J(g.games).indexOf(nmGone) < 0, lab + ': the saved game still names the removed player ' + nmGone);
  }))))));
  keys.forEach(k => [2, 4, 6].forEach(n => [18, 9].forEach(H => [{ finished: true }, { thru: 12 }, { finished: true, leaver: true }].forEach(pr => { out.nosi++; const g = mk(Object.assign({ n, holes: H, seed: 60 + n }, pr)); g.games[k] = cat(g)[k]; delete g.sis; const lab = k + ' ' + n + 'p/' + H + '/' + Object.keys(pr).join('+') + ' with no stroke-index list';
    let ag; try { ag = computeAllGameMoney(g); } catch (e) { ok(false, lab + ': the settle THREW ' + String(e && e.message || e).slice(0, 120)); return; }
    const sum = g.players.reduce((a, p) => a + (ag.combined[p.id] || 0), 0); ok(Math.abs(sum) < 0.011 && g.players.every(p => isFinite(ag.combined[p.id])), lab + ': not zero-sum ' + J(ag.combined));
    try { const t = bgFinishSummaryLines(g) + ' ' + Object.keys(ag.results).map(key => bgGameResultLine(g, key, ag.results)).join(' '); ok(!/NaN|undefined/.test(t), lab + ': broken words ' + t.slice(0, 160)); } catch (e) { ok(false, lab + ': the words threw ' + e); } }))));
  // 3. a 2 v 2 team game after one of the four is removed: uneven teams -> nobody pays, and the Board keeps a "game dropped" row saying why (Umbrella used to vanish)
  ['highLow', 'teamQuota', 'teamMatch', 'teamLowball', 'ryderCup', 'scramble', 'shamble', 'comboScore', 'umbrella', 'teamElevens'].forEach(k => [0, 3].forEach(who => [{ finished: true }, { thru: 12 }].forEach(pr => { const g = mk(Object.assign({ n: 4, holes: 18, seed: 81 }, pr)); g.games[k] = cat(g)[k]; const gone = g.players[who].id, lab = k + ' 2 v 2, ' + gone + ' removed' + (pr.finished ? ' (finished)' : ' (part-way)');
    bgPurgePlayerFromRound(g, [gone], []); let ag; try { ag = computeAllGameMoney(g); } catch (e) { ok(false, lab + ': the settle threw ' + e.message); return; }
    ok(g.players.every(p => Math.abs(ag.combined[p.id] || 0) < 0.005), lab + ': units moved on uneven teams ' + J(ag.combined));
    ok(ag.byGame.some(b => b.key === k && b.dropped && /dropped \(.{5,}\)/.test(b.label || '')), lab + ': the game VANISHED -- no "game dropped" row with the reason'); })));
  // 4. Wolf and Banker need 3 or more: with 2 left on the card nobody pays and the Board keeps a "game dropped" row saying so (Wolf used to vanish)
  ['wolf', 'banker'].forEach(k => [[3, 1], [4, 2]].forEach(([n, rm]) => [{ finished: true }, { thru: 12 }].forEach(pr => { const g = mk(Object.assign({ n, holes: 18, seed: 83 }, pr)); g.games[k] = cat(g)[k]; const gone = g.players.slice(n - rm).map(p => p.id), lab = k + ' with ' + n + ' players, ' + rm + ' removed' + (pr.finished ? ' (finished)' : ' (part-way)');
    bgPurgePlayerFromRound(g, gone, []); let ag; try { ag = computeAllGameMoney(g); } catch (e) { ok(false, lab + ': the settle threw ' + e.message); return; }
    ok(g.players.every(p => Math.abs(ag.combined[p.id] || 0) < 0.005), lab + ': units moved with too few players ' + J(ag.combined));
    ok(ag.byGame.some(b => b.key === k && b.dropped && /needs 3 or more players/.test(b.label || '')), lab + ': the game VANISHED -- no "game dropped" row with the reason'); })));
  { // all games at once on a round with no stroke indexes
    const g = mk({ n: 4, holes: 18, finished: true, seed: 3 }); g.games = cat(g); delete g.sis; let ag = null; try { ag = computeAllGameMoney(g); } catch (e) { ok(false, 'every game at once with no stroke-index list: the settle THREW ' + e.message); }
    if (ag) ok(Math.abs(g.players.reduce((a, p) => a + (ag.combined[p.id] || 0), 0)) < 0.011, 'every game at once with no stroke-index list: not zero-sum'); }
  return out;
}
const R = vm.runInContext('(' + T.toString() + ')()', app.ctx);
const u = {}; R.fails.forEach(f => { const k = f.replace(/\d+p\/\S+/, '').replace(/P\d/g, 'P#').replace(/[-\d.]+/g, '#').slice(0, 90); (u[k] = u[k] || []).push(f); });
Object.keys(u).slice(0, 30).forEach(k => console.log('  FAIL x' + u[k].length + '  ' + u[k][0].slice(0, 420)));
console.log('removals', R.removed, 'no-stroke-index rounds', R.nosi);
console.log(R.fails.length ? 'FAILED ' + R.fails.length + ' of ' + R.n : 'ALL ' + R.n + ' CHECKS PASSED');
process.exit(R.fails.length ? 1 : 0);
