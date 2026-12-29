require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// v2252: the wide card and the phone (one row per hole) card are both built; counts are taken per layout.
// qa/qa_v2247_gps_field_tiles_team_cards.js -- Tyler 12/06:
//  A. "clicked the score card from the GPS screen I could only see my group. I should be able to see the entire tourney
//     tiles and scorecards" -> the GPS card's Tiles view has Full field / My group and opens on the whole field.
//  B. "Yes add all for the next build too for the team games" -> the Team scorecard on Combo Score, Shamble, Team Quota
//     and Team 11's, every number equal to the game's own engine.
//   node qa/qa_v2247_gps_field_tiles_team_cards.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tagW = W + 'px' + (dark ? ' dark' : '');
    // ================= A. the GPS card in a tournament =================
    {
      const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
      await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
      await p.evaluate(async (o) => {
        if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
        const mkCart = (code, grp, names, base) => {
          const players = names.map((nm, i) => ({ id: code + 'p' + i, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ')[1] || '', hcp: 5 + i, rawHcp: 5 + i, baseHcp: 5 + i }));
          const scores = {}; players.forEach((pl, i) => { scores[pl.id] = o.pars.map((v, h) => h < 10 ? v + ((h + i + base) % 3) - 1 : null); });
          return { code, players, scores, pars: o.pars, sis: o.sis, hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 5e6, games: {}, t2: { tournamentId: 'TQA', day: 1, group: grp } };
        };
        const mine = mkCart('GQA1', 1, ['Tyler OConnor', 'Kevin Wells', 'Steve Miller', 'Rolo Castillo'], 0);
        const c2 = mkCart('GQA2', 2, ['Max Willard', 'Frank LoNigro', 'Pat Bolander', 'Josh Varnado'], 1);
        const c3 = mkCart('GQA3', 3, ['Tommy Hall', 'Beau Jackson', 'Hunter Rives', 'Chris Curry'], 2);
        window.__fieldCalls = 0;
        t2Get = async () => ({ id: 'TQA', name: 'QA Cup', days: 1, games: {} });
        loadTourneyRawRounds = async () => { if (/_bgGpsFieldRows/.test(String(new Error().stack))) window.__fieldCalls++; await new Promise(r => setTimeout(r, 300)); return [{ data: mine }, { data: c2 }, { data: c3 }]; };
        t2GetPlayers = async () => [];
        saveGame = async () => true; gpsResolveMyId = () => 'GQA1p0';
        try { sessionStorage.removeItem('bg_gps_card_view'); } catch (e) {}
        state.game = mine; state.currentHole = 11;
      }, { dark, pars, sis });
      const openCard = () => p.evaluate(async () => { const ov = document.getElementById('gps-overlay'); ov.classList.add('open', 'viewing'); ov.style.display = 'block'; const panel = document.getElementById('gps-scorecard-panel'); try { bgGpsCardOpened(); } catch (e) {} panel.style.display = 'block'; panel.classList.add('is-open'); await bgPaintGpsScorecard(); await new Promise(r => setTimeout(r, 700)); });
      const rd = () => p.evaluate(() => {
        const t = document.getElementById('gps-sc-tiles'); const sc = document.getElementById('gps-sc-scope');
        const on = sc ? [...sc.querySelectorAll('button')].filter(x => /accent/.test(x.getAttribute('style') || '')).map(x => x.dataset.scope) : [];
        const names = t ? [...t.querySelectorAll('.bg-ss-card .bg-ss-name')].map(x => x.textContent.trim()) : [];
        const open = t ? [...t.querySelectorAll('.bg-ss-card.bg-ss-open .bg-ss-name')].map(x => x.textContent.trim()) : [];
        const panel = document.getElementById('gps-scorecard-panel'); const pr = panel.getBoundingClientRect();
        const clip = t ? [...t.querySelectorAll('.bg-ss-row')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > pr.right + 1 || r.left < pr.left - 1); }).length : -1;
        return { tiles: !!t, scope: !!sc, on, names, open, view: !!document.getElementById('gps-sc-view'), loading: !!document.getElementById('gps-sc-field-loading'), clip, over: document.documentElement.scrollWidth > innerWidth, calls: window.__fieldCalls };
      });
      await openCard();
      let R = await rd();
      ok(R.tiles && R.view && R.scope, 'A1 ' + tagW + ': the GPS card shows tiles, the Standard / Tiles switch and Full field / My group', R);
      ok(R.on.join() === 'field' && R.names.length === 12 && !R.loading, 'A2 ' + tagW + ': it opens on the whole field -- all 12 players from 3 carts', { on: R.on, n: R.names.length, names: R.names });
      ok(['Max', 'Tommy', 'Tyler'].every(x => R.names.some(nm => nm.indexOf(x) === 0)), 'A3 ' + tagW + ': other carts\' players are on it', R.names);
      ok(R.open.length === 1 && /^Tyler/.test(R.open[0]), 'A4 ' + tagW + ': my own card starts open', R.open);
      ok(R.clip === 0 && !R.over, 'A5 ' + tagW + ': nothing runs off the card', { clip: R.clip, over: R.over });
      await p.locator('#gps-sc-scope button[data-scope="group"]').tap(); await p.waitForTimeout(400);
      R = await rd(); ok(R.on.join() === 'group' && R.names.length === 4, 'A6 ' + tagW + ': My group -> just my cart (4)', { on: R.on, n: R.names.length });
      await p.locator('#gps-sc-scope button[data-scope="field"]').tap(); await p.waitForTimeout(400);
      R = await rd(); ok(R.on.join() === 'field' && R.names.length === 12 && R.calls === 1, 'A7 ' + tagW + ': back to Full field at once (no second download)', { on: R.on, n: R.names.length, calls: R.calls });
      const other = p.locator('#gps-sc-tiles .bg-ss-card').filter({ hasText: 'Tommy' }).locator('[data-ss-toggle]').first();
      await other.scrollIntoViewIfNeeded(); await other.tap(); await p.waitForTimeout(400);
      R = await rd(); ok(R.names.length === 12 && R.open.some(x => /^Tommy/.test(x)), 'A8 ' + tagW + ': tapping another cart\'s player opens his card and the field stays', { n: R.names.length, open: R.open });
      await p.screenshot({ path: '/tmp/v2247_gps_' + W + '.png' });
      ok(!errs.length, 'A9 ' + tagW + ': no page errors', errs);
      await ctx.close();
    }
    // ================= B. the team scorecard on the four other team games =================
    for (const kind of ['comboScore', 'shamble', 'teamQuota', 'teamElevens']) {
      const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
      await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
      const tag = tagW + ' ' + kind;
      await p.evaluate(async (o) => {
        if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
        const full = { B: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], C: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], K: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], X: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
        const players = [['B', 'Brewer', 'Money', 6], ['C', 'Colin', 'Cloud', 4], ['K', 'Cousin', 'Conor', 8], ['X', 'Christian', 'G', 2]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
        const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < 12 ? v : null); });
        const T = { teamA: ['B', 'C'], teamB: ['K', 'X'] };
        const games = {};
        if (o.kind === 'comboScore') games.comboScore = Object.assign({ value: 10, net: true }, T);
        if (o.kind === 'shamble') games.shamble = Object.assign({ value: 10, net: true, balls: 2, hcpPct: 100 }, T);
        if (o.kind === 'teamQuota') games.teamQuota = Object.assign({ value: 2, mode: 'perpoint' }, T);
        if (o.kind === 'teamElevens') games.teamElevens = Object.assign({ value: 10, net: true, teamMode: '2man' }, T);
        const g = { code: 'TC2' + o.kind + Math.floor(Math.random() * 1e6), players, scores, pars: o.pars, sis: o.sis, hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 5e6, games };
        if (o.kind === 'teamElevens') g.elevensData = { 'T:A': { 1: { v: 'k' }, 2: { v: 'x' }, 3: { v: 'k' } }, 'T:B': { 1: { v: 'x' }, 2: { v: 'k' } } };
        saveGame = async () => true; gpsResolveMyId = () => 'B'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {}
        try { _bgGT.openScore = {}; } catch (e) {}
        window.__g = g; state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300));
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      }, { dark, kind, pars, sis });
      const want = await p.evaluate((kind) => {
        const g = window.__g, out = { A: new Array(18).fill(null), B: new Array(18).fill(null) };
        if (kind === 'comboScore') { const r = calcComboScore(g).result; Object.keys(r.holes).forEach(h => { out.A[h] = String(r.holes[h].a); out.B[h] = String(r.holes[h].b); }); }
        if (kind === 'shamble') { const r = calcShamble(g).result; r.holes.forEach((x, h) => { if (x) { out.A[h] = String(x.a); out.B[h] = String(x.b); } }); }
        if (kind === 'teamQuota') { const cfg = g.games.teamQuota; const all = g.players; const q = computeQuotaPoints(g, cfg, all); q.holePoints.forEach((hp, h) => { if (!hp) return; out.A[h] = String((hp.B || 0) + (hp.C || 0)); out.B[h] = String((hp.K || 0) + (hp.X || 0)); }); }
        if (kind === 'teamElevens') { const G = bgElevensGames(g).find(x => x.key === 'teamElevens'); G.sides.forEach((s, i) => { const c = bgElevensCard(g, G.cfg, s, false); c.rows.forEach(r => { if (r.st !== 'none') (i ? out.B : out.A)[r.h - 1] = bgElevensToPar(r.v); }); out['k' + i] = c.kept; }); }
        return out;
      }, kind);
      const sel = '#score-game-tiles .bg-tc';
      ok(await p.locator(sel).count() >= 1, tag + ': its tile carries the Team scorecard button');
      const tile = p.locator('#score-game-tiles .bg-gt-card').filter({ has: p.locator('.bg-tc') }).first();
      if (!(await tile.evaluate(c => c.classList.contains('bg-gt-open')))) { await tile.locator('.bg-gt-row').first().scrollIntoViewIfNeeded(); await tile.locator('.bg-gt-row').first().tap(); await p.waitForTimeout(400); }
      await p.locator('#score-game-tiles .bg-tc-tog').first().scrollIntoViewIfNeeded(); await p.locator('#score-game-tiles .bg-tc-tog').first().tap(); await p.waitForTimeout(250);
      const R = await p.evaluate((sel) => {
        const box = document.querySelector(sel); const body = box.querySelector('.bg-tc-body');
        const nines = [...box.querySelectorAll('.bg-tc-nine')]; const team = [[], []];
        nines.forEach(N => [...N.querySelectorAll('.bg-tc-ln.bg-tc-team')].forEach((L, i) => { team[i] = team[i].concat([...L.querySelectorAll('.bg-tc-c')].slice(0, 9).map(c => c.textContent.trim())); }));
        const cr = box.getBoundingClientRect(); const clip = [...box.querySelectorAll('.bg-tc-ln, .bg-tc-c')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 1 || r.left < cr.left - 1); }).length;
        return { open: !body.hidden && body.getBoundingClientRect().height > 0, team, pl: box.querySelectorAll('.bg-tc-pl').length, leg: box.querySelector('.bg-tc-leg').textContent, keep: box.querySelectorAll('.bg-tc-wide .bg-tc-keep').length, toss: box.querySelectorAll('.bg-tc-wide .bg-tc-toss').length, keepT: box.querySelectorAll('.bg-tc-tall .bg-tc-keep').length, tossT: box.querySelectorAll('.bg-tc-tall .bg-tc-toss').length, clip, over: document.documentElement.scrollWidth > innerWidth };
      }, sel);
      const same = (shown, w) => w.every((v, i) => (v == null ? shown[i] === '–' : shown[i] === v));
      ok(R.open, tag + ': it opens');
      ok(same(R.team[0], want.A) && same(R.team[1], want.B), tag + ': each team\'s line per hole = the game\'s own engine', { shown: R.team, want: [want.A, want.B] });
      ok(R.pl === 8 && /Brewer & Colin/.test(R.leg) && /Cousin & Christian/.test(R.leg), tag + ': both partners under each team (both nines), team names in the key', { pl: R.pl, leg: R.leg });
      if (kind === 'teamElevens') ok(R.keep === 3 && R.toss === 2 && R.keepT === 3 && R.tossT === 2 && new RegExp(want.k0 + '/11 kept').test(R.leg), tag + ': kept holes bold, tossed struck through, "kept n/11" in the key', { keep: R.keep, toss: R.toss, keepT: R.keepT, tossT: R.tossT, leg: R.leg });
      if (kind === 'teamQuota') ok(/pts \/ quota \d+/.test(R.leg), tag + ': each team\'s points against its quota in the key', R.leg);
      ok(R.clip === 0 && !R.over, tag + ': nothing runs out of the tile', { clip: R.clip, over: R.over });
      if (W === 390) await p.screenshot({ path: '/tmp/v2247_' + kind + '.png' });
      ok(!errs.length, tag + ': no page errors', errs);
      await ctx.close();
    }
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2247_gps_field_tiles_team_cards on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2247_gps_field_tiles_team_cards on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
