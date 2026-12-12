// qa_v2260_flows_scheduled_round_keeps_switches.js -- a round set up and SAVED for later keeps what was switched on in setup
// (patch flows 03): Round tracking (Putts / GIRs / Fairways), Private round, and Unit restrictions (max units a player can
// lose). Through the real UI: Play -> add players -> switches on -> Save -> When? -> Home -> Round details -> Start round.
// Also the Unit restrictions result on that casual round: nobody loses more than the limit, the round still sums to zero.
//   node qa_v2260_flows_scheduled_round_keeps_switches.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});
 DB.games=DB.games.filter(function(r){return !/^(LIVE1QA|EVT1QA)$/.test(r.code)});var rec=DB.games.filter(function(r){return /^recent:/.test(r.code)})[0];rec.data=rec.data.filter(function(r){return !/^(LIVE1QA|EVT1QA)$/.test(r.code)});};`;
H.runTest('qa_v2260_flows_scheduled_round_keeps_switches', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  await p.evaluate(() => { switchTab('home'); }); await H.sleep(800);
  await p.evaluate(() => { [...document.querySelectorAll('#bottom-nav .bnav-item, #bottom-nav button')].find(e => /play/i.test(e.textContent)).click(); }); await H.sleep(2000);
  await p.locator('#btn-pick-roster').click(); await H.sleep(1200);
  await p.evaluate(() => { [...document.querySelectorAll('#roster-list > *')].filter(e => /Kevin|Hoon|Britt/.test(e.textContent)).forEach(e => (e.querySelector('input,button') || e).click()); }); await H.sleep(500);
  await p.evaluate(() => document.getElementById('roster-done-top').click()); await H.sleep(1000);
  await p.evaluate(() => { const c = document.getElementById('game-skins'); if (c && !c.checked) c.click(); }); await H.sleep(400);
  for (const id of ['track-putts', 'track-fairways', 'track-girs']) await p.locator('label.track-row:has(#' + id + ')').click();
  await p.evaluate(() => { const c = document.getElementById('round-private'); (c.closest('label') || c).click(); });
  await p.locator('label.bg-opt:has(#unitcap-on)').click(); await H.sleep(300); await p.fill('#unitcap-amt', '30'); await H.sleep(200);
  const F = await p.evaluate(() => ['track-putts', 'track-fairways', 'track-girs', 'round-private', 'unitcap-on'].every(i => document.getElementById(i).checked) && document.querySelectorAll('#players-list .player-row').length === 4);
  ok(F, 'setup: 4 players, Putts + GIRs + Fairways, Private round and Unit restrictions (30) are on');
  await p.locator('#btn-save-tourney').click(); await H.sleep(1200);
  ok(await p.evaluate(() => !!document.getElementById('bg-when-ok')), 'Save asks "When are you playing?"');
  await p.evaluate(() => document.getElementById('bg-when-ok').click()); await H.sleep(3000);
  const SC = await p.evaluate(async () => { const t = (await getTourneys()).filter(x => x.status === 'scheduled'); return t.length === 1 ? (t[0].savedConfig || {}) : null; });
  ok(SC && SC.unitCap === 30, 'the saved round remembers Unit restrictions = 30', SC && SC.unitCap);
  ok(SC && SC.trackPutts === true && SC.trackGirs === true && SC.trackFairways === true, 'the saved round remembers Putts / GIRs / Fairways', SC && [SC.trackPutts, SC.trackGirs, SC.trackFairways]);
  ok(SC && SC.roundPrivate === true, 'the saved round remembers Private round', SC && SC.roundPrivate);
  ok(SC && !('trackMulligans' in SC), 'mulligans are still never carried into a saved round (v1902)');
  await p.evaluate(() => switchTab('home')); await H.sleep(1800);
  await p.evaluate(() => { const c = [...document.querySelectorAll('#panel-home .home-row-tap')].filter(e => e.offsetParent && /SCHEDULED/i.test(e.textContent) && !/Tuesday|QA One/.test(e.textContent)); if (c[0]) c[0].click(); }); await H.sleep(1200);
  ok(await p.evaluate(() => { const o = document.getElementById('bg-rd-ov'); return !!(o && o.style.display !== 'none' && o.querySelector('.bg-rd-start')); }), 'Home: the scheduled round opens Round details with Start round');
  await p.evaluate(() => document.querySelector('#bg-rd-ov .bg-rd-start').click()); await H.sleep(1500);
  for (let k = 0; k < 4; k++) { const c = await p.evaluate(() => { const o = [...document.querySelectorAll('.modal-overlay.show')].find(o => [...o.querySelectorAll('button')].some(b => b.offsetParent)); if (!o) return false; const bt = [...o.querySelectorAll('button')].filter(b => b.offsetParent); (bt.find(b => /start anyway|start|yes|ok|continue/i.test(b.textContent)) || bt[bt.length - 1]).click(); return true; }); if (!c) break; await H.sleep(2500); }
  await p.waitForFunction(() => document.querySelector('.panel.active').id === 'panel-score' && state.game, null, { timeout: 30000 }).catch(() => {});
  await H.sleep(2500);
  const G = await p.evaluate(() => state.game ? { cap: state.game.unitCap, putts: !!state.game.trackPutts, girs: !!state.game.trackGirs, fw: !!state.game.trackFairways, priv: !!state.game.private, mull: !!state.game.trackMulligans, n: state.game.players.length } : null);
  ok(G && G.n === 4, 'the round starts with its 4 players', G);
  ok(G && G.cap === 30, 'started round: Unit restrictions still 30', G);
  ok(G && G.putts && G.girs && G.fw, 'started round: Putts / GIRs / Fairways still on', G);
  ok(G && G.priv, 'started round: still a Private round', G);
  ok(G && !G.mull, 'started round: mulligans off', G);
  // the limit at work on this casual round
  const M = await p.evaluate(() => { const g = state.game, ids = g.players.map(x => x.id); g.scores = g.scores || {}; g.games.skins.value = 20;
    for (let h = 0; h < 18; h++) ids.forEach((id, k) => { g.scores[id] = g.scores[id] || []; g.scores[id][h] = g.pars[h] + (h < 10 ? (k === 0 ? -2 : 1) : 0); });
    const m = computeAllGameMoney(g).combined; const c = JSON.parse(JSON.stringify(g)); c.unitCap = null; const m0 = computeAllGameMoney(c).combined;
    return { capped: ids.map(id => m[id]), raw: ids.map(id => m0[id]) }; });
  const sum = a => Math.round(a.reduce((x, y) => x + y, 0) * 100) / 100;
  ok(Math.min.apply(null, M.raw) < -30, 'without the limit somebody loses more than 30', M.raw);
  ok(Math.min.apply(null, M.capped) === -30 && Math.abs(sum(M.capped)) <= 0.02, 'with the limit nobody loses more than 30 and the round still sums to zero', M.capped);
  ok(M.capped.every((v, i) => M.raw[i] <= 0 || (v > 0 && v < M.raw[i])), 'the winners give up the difference, each still ahead', M);
});
