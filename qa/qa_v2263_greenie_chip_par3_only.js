// qa_v2263_greenie_chip_par3_only.js -- round 02 (Tyler's decision #5).
// GPS: the Par 3 Greenie chip shows only on par 3s, like the CTP chip (which shows only on CTP holes). On a par 3 it is
// in the LEFT stack (v2218 / v2260). Off a par 3 there is no Greenie chip on either side. Every other game keeps its
// chip, and the Greenie keeps its game tile on the Score screen on every hole.
//   node qa_v2263_greenie_chip_par3_only.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require((process.env.BG_REPO || '/home/claude/bad-golf-app') + '/qa/qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(async () => {
    saveGame = async () => true; console.warn = () => {}; showToast = () => {};
    const { mk, cat } = window.__G; const out = { holes: [], others: {}, dom: {} };
    const N = s => String(s || '').replace(/\s+/g, ' ').trim();
    const chips = (g, me) => { gpsResolveMyId = () => me; const ag = computeAllGameMoney(g); const res = _liveMoneyView(g, ag); let st = []; try { st = gpsMyStatuses(g, res, me) || []; } catch (e) {} try { bgQuotaSideChips(g, me).forEach(s => st.push(s)); } catch (e) {} return bgGpsSplitChips(g, res, me, st); };
    const g = mk({ n: 4, thru: 12, seed: 6 }); g.games.p3greenie = cat(g).p3greenie; g.games.skins = cat(g).skins; g.games.ctp = cat(g).ctp;
    const ctpHoles = g.games.ctp.holes.map(Number);
    for (let h = 1; h <= 18; h++) { state.game = g; state.currentHole = h; const sp = chips(g, 'P2');
      out.holes.push({ h, par: g.pars[h - 1], L: sp.left.filter(s => s.gk === 'p3greenie').length, R: sp.right.filter(s => s.gk === 'p3greenie').length, ctpL: sp.left.filter(s => s.gk === 'ctp').length, ctpHole: ctpHoles.indexOf(h) >= 0, skins: sp.right.filter(s => s.gk === 'skins').length }); }
    // as painted: a par 4 and a par 3
    const paint = h => { state.game = g; state.currentHole = h; gpsResolveMyId = () => 'P2'; updateGpsMoneyMatch();
      return { left: [...document.querySelectorAll('#gps-mm-matches .gps-mm')].map(e => N(e.textContent)), right: [...document.querySelectorAll('#gps-rs-mm .gps-mm')].map(e => String(e.getAttribute('title') || '') + ' ' + N(e.textContent)) }; };
    out.dom.par4 = paint(13); out.dom.par3 = paint(4);
    // every other whole-group chip game keeps its chip off a par 3
    ['skins', 'wolf', 'banker', 'stroke', 'birdiePool', 'junk', 'animals', 'marks', 'hotPotato', 'girPool', 'puttsPool', 'vegas', 'sixes', 'highLow', 'umbrella', 'teamMatch', 'hammer'].forEach(k => { const g2 = mk({ n: 4, thru: 12, seed: 7 }); g2.games[k] = cat(g2)[k]; state.game = g2; state.currentHole = 13; const sp = chips(g2, 'P2'); out.others[k] = sp.left.filter(s => s.gk === k).length + sp.right.filter(s => s.gk === k).length; });
    // a Greenie only part of the card plays: par 3 only as well, left
    { const g3 = mk({ n: 4, thru: 12, seed: 8 }); const c = cat(g3).p3greenie; g3.games.p3greenie = Object.assign({}, c, { participants: c.participants.slice(1), participantNames: c.participantNames.slice(1) }); state.game = g3;
      state.currentHole = 13; const a = chips(g3, 'P2'); state.currentHole = 4; const b2 = chips(g3, 'P2');
      out.part = { off: a.left.concat(a.right).filter(s => s.gk === 'p3greenie').length, onL: b2.left.filter(s => s.gk === 'p3greenie').length, onR: b2.right.filter(s => s.gk === 'p3greenie').length }; }
    // the game tile is still there on a par 4 (every game has a tile)
    state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300));
    out.tiles = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].map(t => N((t.querySelector('.bg-gt-name') || {}).textContent));
    return out;
  });
  R.holes.forEach(x => {
    if (x.par === 3) ok(x.L === 1 && x.R === 0, 'hole ' + x.h + ' (par 3): one Greenie chip, on the left', x);
    else ok(x.L === 0 && x.R === 0, 'hole ' + x.h + ' (par ' + x.par + '): no Greenie chip', x);
    ok(x.ctpL === (x.ctpHole ? 1 : 0), 'hole ' + x.h + ': the CTP chip is unchanged (CTP holes only)', x);
    ok(x.skins === 1, 'hole ' + x.h + ': Skins keeps its right-side chip', x);
  });
  ok(R.holes.filter(x => x.par === 3).length === 4, 'fixture has four par 3s', R.holes.map(x => x.par));
  ok(!R.dom.par4.left.concat(R.dom.par4.right).some(t => /greenie/i.test(t)), 'painted, par 4: no Greenie chip anywhere', R.dom.par4);
  ok(R.dom.par3.left.some(t => /greenie/i.test(t)) && !R.dom.par3.right.some(t => /greenie/i.test(t)), 'painted, par 3: the Greenie chip is in the left stack', R.dom.par3);
  Object.keys(R.others).forEach(k => ok(R.others[k] >= 1, k + ' keeps its chip off a par 3', R.others[k]));
  ok(R.part.off === 0 && R.part.onL === 1 && R.part.onR === 0, 'a part-of-the-card Greenie: par 3 only, left', R.part);
  ok(R.tiles.some(t => /greenie/i.test(t)), 'the Greenie game tile is on the Score screen on a par 4', R.tiles);
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_greenie_chip_par3_only on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_greenie_chip_par3_only on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
