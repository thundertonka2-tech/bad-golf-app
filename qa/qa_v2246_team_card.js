// qa/qa_v2246_team_card.js -- Tyler 12/06: a team scorecard on Team match / Team low ball -- on the Score screen's game
// tiles (while scoring) and in the Games sheet. Real Chromium, phone widths, light + dark, real taps.
//   node qa/qa_v2246_team_card.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const start = (p, o) => p.evaluate(async (o) => {
    if (o.dark) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const full = { B: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], C: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], K: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], X: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
    const players = [['B', 'Brewer', 'Money', 6], ['C', 'Colin', 'Cloud', 4], ['K', 'Cousin', 'Conor', 8], ['X', 'Christian', 'G', 2]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
    const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < o.thru ? v : null); });
    const ids = players.map(x => x.id);
    const games = o.kind === 'match' ? { teamMatch: { value: 20, net: true, teamA: ['B', 'C'], teamB: ['K', 'X'] } } : { teamLowball: { value: 10, net: true, teamA: ['B', 'C'], teamB: ['K', 'X'] } };
    const g = { code: 'TC' + o.kind + Math.floor(Math.random() * 1e6), players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 5.4e6, games };
    if (o.finished) g.finishedAt = Date.now();
    saveGame = async () => true; gpsResolveMyId = () => 'B'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {}
    try { _bgGT.openScore = {}; _bgGT.closedBoard = {}; } catch (e) {}
    window.__g = g;
    state.game = g; state.currentHole = Math.min(18, o.thru + 1); state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300));
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); return true; }, o);
  // what the engine says, hole by hole
  const truth = p => p.evaluate(() => {
    const g = window.__g, k = g.games.teamMatch ? 'teamMatch' : 'teamLowball', cfg = g.games[k], n = 18;
    const nv = (id, h) => { const pl = g.players.find(x => x.id === id), s = g.scores[id][h]; if (s == null) return null; return netHoleScore(s, effectiveHcp(pl, g.hcpRules), siFor(g, id, h), parFor(g, id, h), g.hcpRules); };
    const best = side => { const a = []; for (let h = 0; h < n; h++) { const v = side.map(id => nv(id, h)).filter(x => x != null); a.push(v.length ? Math.min.apply(null, v) : null); } return a; };
    const o = { k: k, A: best(cfg.teamA), B: best(cfg.teamB) };
    if (k === 'teamMatch') { const r = calcTeamMatch(g).result; o.aw = r.aHolesWon; o.bw = r.bHolesWon; o.lead = r.aHolesWon - r.bHolesWon; } else { const r = calcTeamLowball(g).result; o.at = r.aTotal; o.bt = r.bTotal; }
    return o;
  });
  const read = (p, sel) => p.evaluate((sel) => {
    const box = document.querySelector(sel); if (!box) return null;
    const vis = e => !!e && !e.hidden && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
    const body = box.querySelector('.bg-tc-body');
    const nines = [...box.querySelectorAll('.bg-tc-nine')];
    const rowVals = cls => { const out = []; nines.forEach(N => [...N.querySelectorAll('.bg-tc-ln.' + cls)].forEach((L, i) => { const cs = [...L.querySelectorAll('.bg-tc-c')]; out[i] = (out[i] || []).concat(cs.slice(0, 9).map(c => c.textContent.trim())); })); return out; };
    const team = rowVals('bg-tc-team'), mt = rowVals('bg-tc-mt');
    const cr = box.getBoundingClientRect(); const clip = [];
    if (vis(body)) box.querySelectorAll('.bg-tc-ln, .bg-tc-c, .bg-tc-lab, .bg-tc-tog').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > cr.right + 1 || r.left < cr.left - 1)) clip.push(e.className); });
    const tog = box.querySelector('.bg-tc-tog');
    return { open: vis(body), tog: !!tog, togH: tog ? Math.round(tog.getBoundingClientRect().height) : 0, nines: nines.length, team: team, match: mt[0] || [], w0: box.querySelectorAll('.bg-tc-w0').length, w1: box.querySelectorAll('.bg-tc-w1').length, pl: box.querySelectorAll('.bg-tc-pl').length / Math.max(1, nines.length),
      tots: nines.map(N => [...N.querySelectorAll('.bg-tc-team .bg-tc-tot')].map(t => t.textContent.trim())), leg: (box.querySelector('.bg-tc-leg') || {}).textContent || '', clip: clip, over: document.documentElement.scrollWidth > innerWidth };
  }, sel);
  const same = (shown, want) => want.every((v, i) => (v == null ? shown[i] === '–' : shown[i] === String(v)));
  for (const [W, dark] of [[390, false], [320, true]]) {
    for (const kind of ['match', 'low']) {
      const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
      await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
      const tag = W + 'px' + (dark ? ' dark' : '') + ' ' + (kind === 'match' ? 'Team match' : 'Team low ball');
      await start(p, { dark, kind, thru: 12 });
      const T = await truth(p);
      // ---- the Score screen: open the game's tile, then the team scorecard ----
      const tile = p.locator('#score-game-tiles .bg-gt-card').filter({ hasText: kind === 'match' ? 'Team match' : 'Team low ball' }).first();
      ok(await tile.count() === 1, tag + ': the game has a tile on the Score screen');
      await tile.locator('.bg-gt-row').first().scrollIntoViewIfNeeded(); if (!(await tile.evaluate(c => c.classList.contains('bg-gt-open')))) { await tile.locator('.bg-gt-row').first().tap(); await p.waitForTimeout(400); }
      let R = await read(p, '#score-game-tiles .bg-tc');
      ok(R && R.tog && !R.open && R.togH >= 40, tag + ': a "Team scorecard" button in the tile, closed to start, thumb-sized', R && { tog: R.tog, open: R.open, h: R.togH });
      await p.locator('#score-game-tiles .bg-tc-tog').first().tap(); await p.waitForTimeout(250);
      R = await read(p, '#score-game-tiles .bg-tc');
      ok(R.open && R.nines === 2, tag + ': tap opens it -- front and back nine', { open: R.open, nines: R.nines });
      ok(same(R.team[0], T.A) && same(R.team[1], T.B), tag + ': each team\'s best ball per hole = the engine\'s (net)', { shown: R.team, A: T.A, B: T.B });
      ok(R.pl === 4 && /Brewer & Colin/.test(R.leg) && /Cousin & Christian/.test(R.leg) && /net/.test(R.leg), tag + ': both partners under each team, team names + "net" in the key', { pl: R.pl, leg: R.leg });
      if (kind === 'match') {
        ok(R.w0 === T.aw && R.w1 === T.bw, tag + ': the shaded holes = holes each team won', { w0: R.w0, w1: R.w1, T: [T.aw, T.bw] });
        const last = R.match.filter(x => x !== '–' && x !== '').pop();
        ok(last === (T.lead === 0 ? 'AS' : Math.abs(T.lead) + '↑'), tag + ': the Match row ends on the current status', { last, lead: T.lead, row: R.match });
      } else {
        const sum = side => R.tots.reduce((a, t) => a + (Number(t[side]) || 0), 0);
        ok(sum(0) === T.at && sum(1) === T.bt, tag + ': the team totals = the low-ball totals', { shown: [sum(0), sum(1)], T: [T.at, T.bt] });
      }
      ok(R.clip.length === 0 && !R.over, tag + ': nothing runs out of the tile or off the screen', R.clip.slice(0, 5));
      // ---- a score goes in -> everything repaints -> the card stays open and follows the new hole ----
      await p.evaluate(async () => { const g = window.__g; ['B', 'C', 'K', 'X'].forEach((id, i) => { g.scores[id][12] = [3, 5, 5, 4][i]; }); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); });
      const T2 = await truth(p); R = await read(p, '#score-game-tiles .bg-tc');
      ok(R && R.open && same(R.team[0], T2.A) && same(R.team[1], T2.B), tag + ': after the next score it is still open and shows hole 13', R && { open: R.open, A: R.team[0] && R.team[0].slice(9) });
      await p.locator('#score-game-tiles .bg-tc-tog').first().tap(); await p.waitForTimeout(250);
      R = await read(p, '#score-game-tiles .bg-tc'); ok(R && !R.open, tag + ': tap again closes it');
      await p.screenshot({ path: '/tmp/v2246_' + W + '_' + kind + '.png', fullPage: false });
      // ---- the Games sheet of the finished round ----
      await p.evaluate(async () => { const g = window.__g; for (const id of ['B', 'C', 'K', 'X']) for (let h = 13; h < 18; h++) g.scores[id][h] = 4; g.finishedAt = Date.now(); loadGame = async () => JSON.parse(JSON.stringify(g)); _authUser = { id: 'me' }; try { getMeName = async () => 'Brewer Money'; } catch (e) {} await openRoundBetsSheet(g.code, 'QA'); await new Promise(r => setTimeout(r, 1500)); });
      const T3 = await truth(p);
      const sb = p.locator('#rb-body .bg-tc-tog').first(), seen = await sb.count() === 1 && await sb.isVisible();
      ok(seen === (kind !== 'match'), tag + ': v2474: the Games sheet\'s tile has the Team scorecard only when the card above has no tab for the game', seen);
      if (seen) { await sb.scrollIntoViewIfNeeded(); await sb.tap(); await p.waitForTimeout(250); R = await read(p, '#rb-body .bg-tc');
        ok(R.open && same(R.team[0], T3.A) && same(R.team[1], T3.B) && R.clip.length === 0, tag + ': in the Games sheet it opens with the same numbers', { open: R.open, clip: R.clip.slice(0, 3) });
        await p.screenshot({ path: '/tmp/v2246_' + W + '_' + kind + '_sheet.png' }); }
      ok(!errs.length, tag + ': no page errors', errs);
      await ctx.close();
    }
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2246_team_card on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2246_team_card on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
