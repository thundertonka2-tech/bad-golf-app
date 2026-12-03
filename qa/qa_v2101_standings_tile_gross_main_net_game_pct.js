// qa/qa_v2101_standings_tile_gross_main_net_game_pct.js -- real Chromium, the real Score screen, phone widths.
// Tyler 11/29: Steve's tile read a net number with no label. "Main number should always be gross with net below it",
// and net at the "percentage of the game being played". Replays the actual round (WEDGE67, Sr Sunday, stroke play
// net at 85%) hole by hole and checks every tile against hand-worked numbers.
//   node qa/qa_v2101_standings_tile_gross_main_net_game_pct.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const mk = async W => { const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300); return p; };
  const show = (p, o) => p.evaluate(async (o) => {
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const full = { G: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], S: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], T: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4] };
    const players = [{ id: 'G', name: 'Gregory Jackson', firstName: 'Gregory', lastName: 'Jackson', hcp: 5, rawHcp: 5, baseHcp: 5 }, { id: 'S', name: 'Steve Miller', firstName: 'Steve', lastName: 'Miller', hcp: 4, rawHcp: 4, baseHcp: 4 }, { id: 'T', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 4, rawHcp: 4, baseHcp: 4 }];
    if (o.grossPlayer) players[2].playsGross = true;
    const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < o.thru ? v : null); });
    const g = { code: 'TL' + Math.floor(Math.random() * 1e6), players, scores, pars, sis, tees: [{ label: 'Blue' }], hcpRules: Object.assign({ pct: 100, set: true, basis: 'full', hcp18: false, holes: 18, noHandicaps: false, noPar3Strokes: true }, o.rules || {}), course: 'QA', courseId: 'qa', createdAt: Date.now(), updatedAt: Date.now(), games: o.games };
    if (o.t2) g.t2 = { tournamentId: 't', day: 1, group: 1, format: o.t2 };
    saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_sc_view'); } catch (e) {}
    state.game = g; state.currentHole = Math.min(18, o.thru + 1); state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 300));
    const box = document.getElementById('bg-sc-stand'); const out = { pct: bgScStandGamePct(g), over: document.documentElement.scrollWidth > innerWidth, rows: {} , order: [] };
    [...box.querySelectorAll('.bg-ss-card')].forEach(c => { const r = c.querySelector('.bg-ss-row').getBoundingClientRect(), sb = c.querySelector('.bg-ss-sub'); out.order.push(c.dataset.ssPid);
      out.rows[c.dataset.ssPid] = { rank: c.querySelector('.bg-ss-rank').innerText.trim(), big: c.querySelector('.bg-ss-big').innerText.trim(), sub: sb.innerText.replace(/\s+/g, ' ').trim(), hcp: ((c.querySelector('.bg-ss-hcp') || {}).innerText || '').trim(), dots: [...c.querySelectorAll('.bg-ss-cell')].map((x, i) => x.querySelector('.bg-ss-dot, .bg-ss-dots, [class*="bg-ss-st"]') ? i + 1 : 0).filter(Boolean),
        fits: r.left >= 0 && r.right <= innerWidth + 0.5 && sb.scrollWidth <= sb.clientWidth + 1, bigBelow: sb.getBoundingClientRect().top >= c.querySelector('.bg-ss-big').getBoundingClientRect().bottom - 2 }; });
    const M = bgScStandModel(g); out.model = {}; M.rows.forEach(r => { out.model[r.id] = { hcp: r.hcp, st: Object.keys(r.holes).filter(i => r.holes[i].st).map(i => +i + 1), gp: r.grossPar, np: r.netPar }; });
    return out; }, o);
  const SR = { stroke: { net: true, buyin: 0, hcpPct: 85, fieldOnly: true, participants: ['G', 'S', 'T'] }, ctp: { holes: [4, 8, 12, 17], value: 5 }, birdiePool: { birdie: 10 } };
  for (const W of [390, 320]) {
    const p = await mk(W), tag = W + 'px';
    // ---- the real round: tournament, stroke play net at 85% -> Steve 3 strokes (holes 6, 18, 3), Tyler 3, Gregory 4 (6, 18, 3, 16) ----
    let S = await show(p, { thru: 15, games: SR, t2: 'stroke' });
    ok(S.pct === 85, 'A0 ' + tag + ' the tile works net at the main game\'s 85%', S.pct);
    ok(S.rows.S.big === '+1' && S.rows.S.sub === 'Net −1 · 60 gross', 'A1 ' + tag + ' Steve through 15 (60 strokes, par 59): BIG +1 (gross), under it Net −1 · 60 gross', S.rows.S);
    S = await show(p, { thru: 16, games: SR, t2: 'stroke' });
    ok(S.rows.S.big === 'E' && S.rows.S.sub === 'Net −2 · 64 gross', 'A2 ' + tag + ' Steve through 16: BIG E - what Tyler expected - and Net −2 under it', S.rows.S);
    ok(S.rows.T.big === '+8' && S.rows.T.sub === 'Net +6 · 72 gross' && S.rows.G.big === '+11' && S.rows.G.sub === 'Net +8 · 75 gross', 'A3 ' + tag + ' Tyler +8 / Net +6 (strokes on 3 and 6 used), Gregory +11 / Net +8 (3, 6 and 16 used)', [S.rows.T, S.rows.G]);
    ok(S.rows.S.hcp === 'HCP 3 (85%)' && S.rows.T.hcp === 'HCP 3 (85%)' && S.rows.G.hcp === 'HCP 4 (85%)', 'A4 ' + tag + ' the handicap shown is the game\'s: 3 / 3 / 4, marked 85%', [S.rows.S.hcp, S.rows.T.hcp, S.rows.G.hcp]);
    ok(S.model.S.st.join() === '3,6,18' && S.model.T.st.join() === '3,6,18' && S.model.G.st.join() === '3,6,16,18', 'A5 ' + tag + ' strokes fall on the right holes for those handicaps', S.model);
    ok(S.order.join() === 'S,T,G' && S.rows.S.rank === '1' && S.rows.T.rank === '2' && S.rows.G.rank === '3', 'A6 ' + tag + ' the place follows the big gross number', [S.order, S.rows.S.rank, S.rows.T.rank, S.rows.G.rank]);
    ok(Object.values(S.rows).every(r => r.fits && r.bigBelow) && !S.over, 'A7 ' + tag + ' the net line sits under the big number and nothing runs off the tile', S.rows);
    S = await show(p, { thru: 18, games: SR, t2: 'stroke' });
    ok(S.rows.S.big === '+2' && S.rows.S.sub === 'Net −1 · 73 gross' && S.rows.T.big === '+9' && S.rows.T.sub === 'Net +6 · 80 gross' && S.rows.G.big === '+12' && S.rows.G.sub === 'Net +8 · 83 gross', 'A8 ' + tag + ' finished: Steve +2 / Net −1, Tyler +9 / Net +6, Gregory +12 / Net +8 (the 85% game\'s numbers)', S.rows);
    S = await show(p, { thru: 0, games: SR, t2: 'stroke' });
    ok(S.rows.S.big === '—' && /No scores yet/.test(S.rows.S.sub), 'A9 ' + tag + ' before any score: a dash and "No scores yet"', S.rows.S);
    if (W === 390) {
      // ---- which percentage ----
      S = await show(p, { thru: 16, games: { skins: { value: 1, net: true } } });
      ok(S.pct === null && S.rows.S.big === 'E' && S.rows.S.sub === 'Net −3 · 64 gross' && S.rows.S.hcp === 'HCP 4', 'B1 no game sets a percentage: the round\'s own handicaps (Steve 4 strokes, Net −3), big number still gross', [S.pct, S.rows.S]);
      S = await show(p, { thru: 16, games: { stroke: { net: true, buyin: 5, hcpPct: 50 } } });
      ok(S.pct === 50 && S.rows.S.hcp === 'HCP 2 (50%)' && S.rows.S.sub === 'Net −1 · 64 gross', 'B2 a casual round with one net game at 50%: Steve 2 strokes (hole 6 only so far), Net −1', [S.pct, S.rows.S]);
      S = await show(p, { thru: 16, games: { stroke: { net: true, buyin: 5, hcpPct: 50 }, elevens: { value: 1, net: true, hcpPct: 80 } } });
      ok(S.pct === null && S.rows.S.hcp === 'HCP 4', 'B3 two net games at different percentages: the round\'s own handicaps', [S.pct, S.rows.S]);
      S = await show(p, { thru: 16, games: { stroke: { net: true, buyin: 5, hcpPct: 85 }, elevens: { value: 1, net: true, hcpPct: 85 } } });
      ok(S.pct === 85, 'B4 two net games at the same percentage: that percentage', S.pct);
      S = await show(p, { thru: 16, games: { stroke: { net: false, buyin: 5, hcpPct: 50 }, skins: { value: 1, net: true } } });
      ok(S.pct === null, 'B5 a GROSS game\'s percentage is not used', S.pct);
      S = await show(p, { thru: 16, games: { stroke: { net: true, buyin: 0, hcpPct: 85 }, elevens: { value: 1, net: true, hcpPct: 100 } }, t2: 'stroke' });
      ok(S.pct === 85, 'B6 a tournament round: the main game wins over a side game', S.pct);
      S = await show(p, { thru: 16, games: SR, t2: 'stroke', rules: { noHandicaps: true } });
      ok(S.pct === null && S.rows.S.big === 'E' && S.rows.S.sub === '64 gross' && S.rows.S.hcp === '', 'B7 a no-handicaps round: gross only, no net line', [S.pct, S.rows.S]);
      S = await show(p, { thru: 16, games: SR, t2: 'stroke', grossPlayer: true });
      ok(S.rows.T.hcp === 'Gross' && S.rows.T.sub === '72 gross' && S.rows.S.sub === 'Net −2 · 64 gross', 'B8 a player set to play gross has no net line; the others keep theirs', [S.rows.T, S.rows.S]);
      S = await show(p, { thru: 16, games: { stroke: { net: true, buyin: 0, hcpPct: 100 } }, t2: 'stroke' });
      ok(S.pct === 100 && S.rows.S.hcp === 'HCP 4' && S.rows.S.sub === 'Net −3 · 64 gross', 'B9 at 100% the handicap is shown plain (no "(100%)")', [S.pct, S.rows.S]);
      S = await show(p, { thru: 16, games: SR, t2: 'stroke' });
      await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); document.getElementById('bg-sc-stand').scrollIntoView({ block: 'start' }); });
      try { await p.locator('#bg-sc-stand').screenshot({ path: '/tmp/v2101_tiles.png' }); } catch (e) {}
    }
    ok(p._errs.length === 0, 'Z ' + tag + ' no page errors', p._errs);
    await p.context().close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
