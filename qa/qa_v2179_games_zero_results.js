// qa/qa_v2179_games_zero_results.js -- Tyler: "$0 bets still show their result (e.g. 'Kevin won (by 6)')". Every game played
// for 0 on a finished round: its Board tile says who won / tied (never "No units yet" / "No holes decided yet" / "Nothing to
// show yet" when the card has a result), no units move, and a staked pool that has not settled shows its standings.
//   node qa/qa_v2179_games_zero_results.js golf-app.html
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; gpsResolveMyId = () => 'P2'; console.warn = () => {}; }, dark);
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async () => {
      const { mk, cat } = window.__G; const out = {};
      const NAME = { hammer: 'Hammer', niners: 'Niners', highLow: 'High & Low', marks: 'Marks', hotPotato: 'Hot Potato', birdiePool: 'Birdie Bump', longDrive: 'Long Drive Pool', longPutt: 'Long Putt Pool', girPool: 'GIR Pool', puttsPool: 'Fewest Putts Pool', lowNetPool: 'Low Net Pool', junk: 'Junk', potofgold: 'Pot of Gold' };
      for (const k of Object.keys(NAME)) for (const sh of [{ n: 4, finished: true, seed: 5, zero: true, t: '$0 fin' }, { n: 3, finished: true, seed: 6, zero: true, t: '$0 3p fin' }, { n: 4, thru: 12, seed: 7, zero: false, t: 'staked thru12' }]) {
        if (k === 'niners' && sh.n !== 3) continue;
        const g = mk(sh); g.games[k] = cat(g, sh.zero)[k]; state.game = g; state.viewOnlyMode = !!sh.finished; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 200)); _bgGT.closedBoard = {}; try { bgGtPaint(true); } catch (e) {}
        const c = [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].find(x => x.querySelector('.bg-gt-name').textContent.trim() === NAME[k]);
        const ag = computeAllGameMoney(g); const moved = ag.byGame.some(x => Object.values(x.money).some(v => Math.abs(v) > 0.001));
        out[k + ' ' + sh.t] = { tile: c ? c.innerText.replace(/\s+/g, ' ').slice(0, 220) : null, zero: sh.zero, moved, fin: !!sh.finished, over: c ? c.scrollWidth > c.clientWidth + 1 : false };
      }
      return out;
    });
    const tag = W + (dark ? ' dark' : '');
    Object.keys(R).forEach(k => { const r = R[k];
      ok(!!r.tile, tag + ' ' + k + ': the game has its tile', r);
      if (!r.tile) return;
      ok(!/No units yet|No holes decided yet|Nothing to show yet/.test(r.tile), tag + ' ' + k + ': the tile shows the result, not an empty placeholder', r.tile);
      if (r.zero && r.fin) ok(/ won\b| won \(|[Tt]ied|held it|\+0/.test(r.tile), tag + ' ' + k + ': a finished $0 game says who won / tied', r.tile);
      if (r.zero) ok(!r.moved, tag + ' ' + k + ': $0 moves no units');
      ok(!/NaN|undefined|Infinity|null/.test(r.tile), tag + ' ' + k + ': no NaN/undefined', r.tile);
      ok(!r.over, tag + ' ' + k + ': nothing runs off the tile');
    });
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
