// qa_v2263_gps_left_more_chip.js -- round 01 (Tyler's decision #4).
// GPS left column: with more than six chips the sixth reads "+N more" and a tap lands on the Games tiles on the Score
// screen. Before, chips past six were silently dropped. Six or fewer chips: nothing changes.
//   node qa_v2263_gps_left_more_chip.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const LIB = require((process.env.BG_REPO || '/home/claude/bad-golf-app') + '/qa/qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {}; showToast = () => {};
      const { mk, cat } = window.__G; const out = {};
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const heavy = (extra) => {
        const g = mk({ n: 4, thru: 12, seed: 6 }); const C = cat(g); const ids = g.players.map(x => x.id), nm = g.players.map(x => x.name);
        const m = (a, b) => ({ value: 20, net: true, pair: [nm[a], nm[b]], participants: [ids[a], ids[b]], participantNames: [nm[a], nm[b]] });
        g.games.match = Object.assign({}, m(2, 0), { instances: [m(2, 0), m(2, 1)] });
        const nI = Object.assign({}, C.nassau.instances[0], { pair: [nm[2], nm[3]], participants: [ids[2], ids[3]], participantNames: [nm[2], nm[3]], format: 'match' });
        g.games.nassau = Object.assign({}, nI, { instances: [nI] });
        g.games.ctp = C.ctp; g.games.p3greenie = C.p3greenie;
        g.games.quota = Object.assign({}, C.quota, { participants: [ids[2], ids[1]], participantNames: [nm[2], nm[1]] });
        g.games.quotaMore = [{ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner', participants: [ids[2], ids[0]], participantNames: [nm[2], nm[0]] }];
        if (extra) g.games.quotaMore.push({ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner', participants: [ids[2], ids[3]], participantNames: [nm[2], nm[3]] });
        return g;
      };
      const paint = (g, hole) => { state.game = g; state.currentHole = hole; state.viewOnlyMode = false; gpsResolveMyId = () => 'P2'; updateGpsMoneyMatch();
        const els = [...document.querySelectorAll('#gps-mm-matches .gps-mm')];
        return { n: els.length, texts: els.map(e => N(e.textContent)), more: els.filter(e => /^\+\d+ more$/.test(N(e.textContent))).length };
      };
      // how many chips the card really has on this hole (the list before any cut)
      const full = (g, hole) => { state.game = g; state.currentHole = hole; const ag = computeAllGameMoney(g); const res = _liveMoneyView(g, ag); let st = []; try { st = gpsMyStatuses(g, res, 'P2') || []; } catch (e) {} try { bgQuotaSideChips(g, 'P2').forEach(s => st.push(s)); } catch (e) {} return bgGpsSplitChips(g, res, 'P2', st).left.length; };
      const g = heavy(true); const ctpHole = g.games.ctp.holes[0];
      out.fullN = full(g, ctpHole); out.heavy = paint(g, ctpHole);
      // widths: nothing wider than the screen
      out.over = [...document.querySelectorAll('#gps-mm-matches .gps-mm')].some(e => e.scrollWidth > e.clientWidth + 1);
      // exactly six: no "+N more"
      const g6 = heavy(false); delete g6.games.p3greenie; out.full6 = full(g6, ctpHole); out.six = paint(g6, ctpHole);
      // a light card is untouched
      const gl = heavy(false); gl.games = { match: gl.games.match, skins: cat(gl).skins }; out.light = paint(gl, 13);
      // tap "+N more"
      paint(g, ctpHole);
      try { document.getElementById('gps-overlay').classList.add('open'); document.body.classList.add('gps-open'); } catch (e) {}
      const more = [...document.querySelectorAll('#gps-mm-matches .gps-mm')].find(e => /^\+\d+ more$/.test(N(e.textContent)));
      if (more) more.click();
      await new Promise(r => setTimeout(r, 900));
      out.tap = { had: !!more, scoreActive: !!(document.getElementById('panel-score') && document.getElementById('panel-score').classList.contains('active')),
        gpsOpen: document.getElementById('gps-overlay').classList.contains('open') || document.body.classList.contains('gps-open'),
        secShown: (() => { const s = document.getElementById('score-games-section'); return !!s && s.style.display !== 'none' && s.getBoundingClientRect().height > 0; })(),
        tiles: [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].map(t => N((t.querySelector('.bg-gt-name') || {}).textContent)), open: document.querySelectorAll('#score-game-tiles .bg-gt-card.bg-gt-open').length,
        back: !!(document.getElementById('bg-gt-backmap-wrap') && !document.getElementById('bg-gt-backmap-wrap').hidden) };
      return out;
    }, dark);
    ok(R.fullN >= 8, tag + ' fixture: the card has 8 or more left chips on the CTP hole', R.fullN);
    ok(R.heavy.n === 6, tag + ' six chips painted', R.heavy);
    ok(R.heavy.more === 1 && R.heavy.texts[5] === '+' + (R.fullN - 5) + ' more', tag + ' the sixth chip reads "+N more" with N = chips not shown', R.heavy);
    ok(!R.over, tag + ' no chip text is cut off sideways');
    ok(R.full6 === 6 && R.six.n === 6 && R.six.more === 0, tag + ' exactly six chips: all six shown, no "+N more"', [R.full6, R.six]);
    ok(R.light.more === 0 && R.light.n >= 1 && R.light.n < 6, tag + ' a light card is unchanged', R.light);
    ok(R.tap.had && R.tap.scoreActive && !R.tap.gpsOpen, tag + ' tap "+N more": map closes, Score screen shows', R.tap);
    ok(R.tap.secShown && R.tap.tiles.length >= 5, tag + ' tap "+N more": the Games tiles are on screen, one per game', R.tap);
    ok(R.tap.open === 0, tag + ' tap "+N more": no tile is forced open (several games start closed)', R.tap);
    ok(R.tap.back, tag + ' tap "+N more": Back to map is offered', R.tap);
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) { await p.evaluate(() => { try { const g = state.game; state.currentHole = g.games.ctp.holes[0]; updateGpsMoneyMatch(); } catch (e) {} }); }
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_gps_left_more_chip on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_gps_left_more_chip on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
