// qa_v2260_greenie_chip_left.js -- games QA 03. UPDATED for v2263 (Tyler's decision #5): the Greenie chip shows on par 3s only;
// when it shows it is on the left, and it is never on the right.
// GPS chips: CTP and Greenies stay in the LEFT stack (v2218, Tyler: "Keep both on the left"). The Greenie chip was
// left only on par 3s; on every other hole the game fell to the generic chip, which goes right for a whole-group
// game -- so it hopped sides hole by hole. Every other game keeps its side.
//   node qa_v2260_greenie_chip_left.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require('/home/claude/bad-golf-app/qa/qa_v2179_games_lib.js');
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
    const chips = (g, me) => { gpsResolveMyId = () => me; const ag = computeAllGameMoney(g); const res = _liveMoneyView(g, ag); let st = []; try { st = gpsMyStatuses(g, res, me) || []; } catch (e) {} try { bgQuotaSideChips(g, me).forEach(s => st.push(s)); } catch (e) {} return bgGpsSplitChips(g, res, me, st); };
    // Par 3 Greenie + Skins, whole card, 12 holes in. Walk every hole of the round.
    const g = mk({ n: 4, thru: 12, seed: 6 }); g.games.p3greenie = cat(g).p3greenie; g.games.skins = cat(g).skins;
    for (let h = 1; h <= 18; h++) { state.game = g; state.currentHole = h; const sp = chips(g, 'P2'); out.holes.push({ h, par: g.pars[h - 1], L: sp.left.filter(s => s.gk === 'p3greenie').length, R: sp.right.filter(s => s.gk === 'p3greenie').length, skinsR: sp.right.filter(s => s.gk === 'skins').length, skinsL: sp.left.filter(s => s.gk === 'skins').length }); }
    // the chips as painted (hole 13, a par 4)
    state.game = g; state.currentHole = 13; gpsResolveMyId = () => 'P2'; updateGpsMoneyMatch();
    out.dom.left = [...document.querySelectorAll('#gps-mm-matches .gps-mm')].map(e => (e.querySelector('[data-gk]') || {}).dataset ? e.querySelector('[data-gk]').dataset.gk : e.textContent.trim().slice(0, 20));
    out.dom.leftN = document.querySelectorAll('#gps-mm-matches .gps-mm').length; out.dom.rightN = document.querySelectorAll('#gps-rs-mm .gps-mm').length;
    out.dom.leftTitles = [...document.querySelectorAll('#gps-mm-matches .gps-mm')].map(e => e.innerHTML.slice(0, 160)); out.dom.rightTitles = [...document.querySelectorAll('#gps-rs-mm .gps-mm')].map(e => e.getAttribute('title'));
    // every other whole-group chip game keeps going right off a par 3 (nothing else moved)
    ['skins', 'wolf', 'banker', 'stroke', 'birdiePool', 'junk', 'animals', 'marks', 'hotPotato', 'girPool', 'puttsPool', 'vegas', 'sixes', 'highLow', 'umbrella', 'teamMatch', 'hammer'].forEach(k => { const g2 = mk({ n: 4, thru: 12, seed: 7 }); g2.games[k] = cat(g2)[k]; state.game = g2; state.currentHole = 13; const sp = chips(g2, 'P2'); out.others[k] = { L: sp.left.filter(s => s.gk === k).length, R: sp.right.filter(s => s.gk === k).length }; });
    // a Greenie only part of the card plays was already left; still is
    { const g3 = mk({ n: 4, thru: 12, seed: 8 }); const c = cat(g3).p3greenie; g3.games.p3greenie = Object.assign({}, c, { participants: c.participants.slice(1), participantNames: c.participantNames.slice(1) }); state.game = g3; state.currentHole = 13; const sp = chips(g3, 'P2'); out.part = { L: sp.left.filter(s => s.gk === 'p3greenie').length, R: sp.right.filter(s => s.gk === 'p3greenie').length }; }
    return out;
  });
  R.holes.forEach(x => {
    if (x.par === 3) ok(x.L === 1 && x.R === 0, 'hole ' + x.h + ' (par 3): one Greenie chip, on the left', x);
    else ok(x.L === 0 && x.R === 0, 'hole ' + x.h + ' (par ' + x.par + '): no Greenie chip (v2263, Tyler #5: par 3s only), and never on the right', x);
    ok(x.skinsR + x.skinsL >= 0 && x.skinsL === 0, 'hole ' + x.h + ': Skins (whole group) is not on the left', x);
  });
  ok(!R.dom.rightTitles.some(t => /greenie/i.test(String(t))), 'painted: no Greenie chip in the right stack on a par 4', R.dom.rightTitles);
  ok(!R.dom.leftTitles.some(t => /p3greenie|greenie/i.test(t)), 'painted: no Greenie chip in the left stack on a par 4 (v2263: par 3s only)', R.dom);
  Object.keys(R.others).forEach(k => ok(R.others[k].R + R.others[k].L >= 1 && R.others[k].L === 0, k + ' (whole group) keeps its right-side chip', R.others[k]));
  ok(R.part.L === 0 && R.part.R === 0, 'a part-of-the-card Greenie has no chip on a par 4 (v2263), and never a right one', R.part);
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2260_greenie_chip_left on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2260_greenie_chip_left on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
