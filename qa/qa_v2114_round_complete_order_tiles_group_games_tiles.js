require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2114_round_complete_order_tiles_group_games_tiles.js -- real Chromium, phone widths, light and dark.
// Tyler 11/30 04:38: "the final awards section here can be removed ... It should go final standing, who pays who then the
// scorecard tiles with the option to see the full scorecard on this screen as well."
// Tyler 11/30 04:40 (Games sheet from Home, Group games list): "We need these screens to match and look and feel the same."
//   node qa/qa_v2114_round_complete_order_tiles_group_games_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1000) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; try { sessionStorage.removeItem('bg_rb_sc_view'); sessionStorage.removeItem('bg_sum_sc_view'); } catch (e) {}
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2]; const TID = '00000000-0000-4000-8000-000000002104';
      const mkRound = (code, grp, list, D) => { const players = list.map((x, i) => ({ id: 't2p' + i + '-' + code, name: x[0], firstName: x[0].split(' ')[0], lastName: x[0].split(' ')[1], hcp: x[1], rawHcp: x[1], baseHcp: x[1], teeLabel: 'Blue', t2pid: 'tp-' + code + '-' + i }));
        const scores = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => h < 12 ? par + D[i][h] : null); });
        return { code, players, scores, pars: PARS, sis: SIS, course: 'QA', courseId: 'qa', tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, set: true, basis: 'full', hcp18: true, holes: 18 }, t2: { day: 1, name: 'QA Cross', dayId: 'd1', group: grp, format: 'stroke', groupId: 'g' + grp, managerIds: [], dayGameKeys: [], tournamentId: TID }, createdAt: Date.now() - 3 * 3600e3, updatedAt: Date.now(), games: {} }; };
      const g1 = mkRound('QXG1', 1, [['Tyler OConnor', 5], ['Larry Perkins', 12], ['Gregory Jackson', 8], ['Steve Miller', 10]], [[0,1,0,0,-1,1,0,0,1,0,0,-1,1,0,0,1,0,0],[1,0,1,0,1,1,0,1,1,0,1,0,1,0,1,1,0,1],[0,0,1,1,0,1,1,-1,0,1,0,0,1,0,1,0,1,0],[1,1,0,0,1,0,1,0,1,1,-1,1,0,1,0,1,0,1]]);
      const g2 = mkRound('QXG2', 2, [['Kevin Wells', 14], ['Britt Hogland', 7], ['Michael Wells', 34], ['Tommy Hall', 2]], [[1,0,1,1,0,2,0,1,0,1,1,1,0,1,1,0,0,1],[0,1,-1,0,0,1,1,0,0,1,0,0,1,0,1,0,-1,1],[2,2,2,1,2,3,1,1,2,2,2,1,2,2,2,3,1,2],[0,0,-1,0,0,1,0,-1,0,0,0,1,0,-1,0,0,0,1]]);
      const ids1 = g1.players.map(x => x.id), nm1 = g1.players.map(x => x.name); g1.groupGames = { quota: { mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner', participants: ids1, participantNames: nm1 } };
      const settings = { type: 'oneday', dayCourses: { 1: { id: 'qa', name: 'QA' } }, dayHcpRules: { 1: { pct: 100, basis: 'full' } }, groupGames: { g1: JSON.parse(JSON.stringify(g1.groupGames)) },
        crossBets: { 1: { xb1: { by: 'Tyler OConnor', net: false, per: false, kind: 'stroke', names: ['Tyler OConnor', 'Britt Hogland'], value: 40, format: 'stroke', savedAt: 1, segments: 'o' }, xb2: { by: 'Tyler OConnor', net: true, per: false, kind: 'match', names: ['Tyler OConnor', 'Kevin Wells'], value: 5, format: 'match', savedAt: 2, segments: 'o' }, xb3: { by: 'Tyler OConnor', net: true, per: false, kind: 'quota', names: ['Tyler OConnor', 'Larry Perkins', 'Britt Hogland'], value: 10, format: 'stroke', savedAt: 3, segments: 'o' }, xb4: { by: 'Kevin Wells', net: true, per: false, kind: 'nassau', names: ['Kevin Wells', 'Tommy Hall'], value: 5, format: 'stroke', savedAt: 4, segments: 'fbo' } } } };
      const T = { id: TID, name: 'QA Cross', commissioner_id: 'u0', num_days: 1, status: 'active', settings }; const rounds = [g1, g2];
      const tps = g1.players.concat(g2.players).map(pl => ({ id: pl.t2pid, tournament_id: TID, user_id: null, display_name: pl.name, handicap: pl.hcp, team: 'A' }));
      t2Get = async () => T; t2GetPlayers = async () => tps; loadTourneyRawRounds = async () => rounds.map(g => ({ code: g.code, data: g })); loadGame = async (code) => rounds.find(g => g.code === code) || null; try { loadTourneyScores = async () => []; } catch (e) {}
      gpsResolveMyId = () => ids1[0]; window._t2CrossGps = { tid: TID, at: Date.now(), t: T, rows: rounds.map(g => ({ code: g.code, data: g })) }; try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      _bgGT.openScore = {}; _bgGT.closedBoard = {}; _bgGT.openGps = {};
      state.game = g1; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      // an event pool so Tournament Summary has rows, and a casual round for the plain sheet
      settings.dayGames = { 1: { ctp: { value: 5, holes: [4] } } }; g1.ctpData = { '4': { pid: ids1[1], ft: 9, in: 3 } };
      const plain = JSON.parse(JSON.stringify(g1)); plain.code = 'QPLAIN'; delete plain.t2; delete plain.groupGames; plain.games = { quota: g1.groupGames.quota, skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids1, participantNames: nm1 } };
      // both carts finished, so the event has Final standings
      rounds.forEach(r => { r.players.forEach((pl, i) => { for (let h = 12; h < 18; h++) r.scores[pl.id][h] = r.pars[h] + ((i + h) % 2); }); r.finishedAt = Date.now(); });
      loadGame = async (code) => code === 'QPLAIN' ? plain : (rounds.find(g => g.code === code) || null);
      window.__Q = { g1, g2, plain, ids1 }; _bgScStand.open = {}; _bgScStand.seeded = {};
    }, dark);
    // ============ A. round-complete screen, a plain round ============
    const A = await p.evaluate(async () => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const g = window.__Q.plain; g.players.forEach((pl, i) => { for (let h = 12; h < 18; h++) g.scores[pl.id][h] = g.pars[h] + ((i + h) % 2); }); g.finishedAt = Date.now(); gpsResolveMyId = () => g.players[0].id; state.game = g;
      const el = document.getElementById('summary-content'); const ov = el.closest('.modal-overlay'); if (ov) ov.classList.add('show');
      const html = buildRoundSummary(g); el.innerHTML = html; bgSumTiles(g); await new Promise(r => setTimeout(r, 300)); const er = el.getBoundingClientRect();
      const top = sel => { const e = typeof sel === 'string' ? el.querySelector(sel) : sel; return e ? e.getBoundingClientRect().top : null; }; const h3 = rx => [...el.querySelectorAll('h3')].find(h => rx.test(N(h.textContent)));
      const rows = [...el.querySelectorAll('#summary-sc-tiles [data-ss-toggle]')]; const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
      const ag0 = computeAllGameMoney(g); const by0 = ag0.byGame.filter(b => b && b.money && Object.keys(b.money).some(k => Math.abs(b.money[k] || 0) >= 0.005)); const gt = [...el.querySelectorAll('#bg-game-tiles .bg-et-grp')];
      const out = { finalAward: /Final award/.test(el.textContent), order: [top(h3(/^Final standings/)), top(h3(/Final units/)), top(h3(/Scorecard/)), top(h3(/^Games$/))], quotaH3: !!h3(/Quota$/), potTiles: el.querySelectorAll('.bg-pot-tile').length,
        games: gt.map((t, i) => { const b = by0[i]; return { key: t.dataset.game, want: b && b.key, hd: N(t.querySelector('.bg-et-ghd').textContent), av: t.querySelectorAll('.bg-gt-av').length, radius: parseFloat(getComputedStyle(t).borderRadius), rows: [...t.querySelectorAll('.bg-et-row')].map(r => [N(r.querySelector('.bg-et-nm').textContent), N(r.querySelector('.bg-et-amt').textContent)]), wantRows: b ? g.players.map(p => [displayFull(p), b.money[p.id] || 0]).filter(x => Math.abs(x[1]) >= 0.005).sort((a, c) => c[1] - a[1]).map(x => [x[0], signed(x[1])]) : null, line: N((t.querySelector('.small-text') || {}).textContent) }; }), byN: by0.length, lbRows: el.querySelectorAll('#summary-payout-board .lb-row').length, potBoard: !!el.querySelector('#summary-payout-board'),
        settle: [...el.querySelectorAll('#summary-settle .settle-row')].map(r => [r.querySelectorAll('.bg-gt-av').length, parseFloat(getComputedStyle(r).borderRadius)]),
        tiles: vis(el.querySelector('#summary-sc-tiles')), table: vis(el.querySelector('#summary-scorecard')), n: rows.length, sw: N(el.querySelector('#summary-sc-view').textContent), swH: Math.round(el.querySelector('#summary-sc-view').getBoundingClientRect().height),
        sub: rows.map(r => (N(r.innerText).match(/Net ([E+−-]\d*)/) || [])[1] || null), open: rows.filter(r => r.getAttribute('aria-expanded') === 'true').map(r => r.dataset.ssToggle), me: g.players[0].id,
        clip: [...el.querySelectorAll('#summary-sc-tiles *, #summary-settle *, #summary-sc-head *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > er.right + 1 || r.left < er.left - 1); }).length, over: document.documentElement.scrollWidth > innerWidth };
      // the standings figures are still there, once
      const fin = {}; [...el.querySelectorAll('strong')].filter(s => /^\d+\. /.test(N(s.textContent))).forEach(s => { const k = N(s.textContent).replace(/^\d+\. /, ''); if (!(k in fin)) fin[k] = N(s.parentElement.parentElement.lastElementChild.textContent); }); out.fin = fin;
      const ag = computeAllGameMoney(g), whole = bgNetsWhole(ag.combined, g.players); out.want = {}; g.players.forEach(pl => { out.want[displayFull(pl)] = whole[pl.id]; });
      el.querySelector('#summary-sc-view').click(); await new Promise(r => setTimeout(r, 450)); out.std = { tiles: vis(el.querySelector('#summary-sc-tiles')), table: vis(el.querySelector('#summary-scorecard')), sw: N(el.querySelector('#summary-sc-view').textContent), rows: el.querySelectorAll('#summary-scorecard tbody tr').length };
      el.querySelector('#summary-sc-view').click(); await new Promise(r => setTimeout(r, 450)); out.back = vis(el.querySelector('#summary-sc-tiles'));
      const o = [...el.querySelectorAll('#summary-sc-tiles [data-ss-toggle]')].find(r => r.getAttribute('aria-expanded') !== 'true'); o.click(); await new Promise(r => setTimeout(r, 200)); out.tapOpen = [...el.querySelectorAll('#summary-sc-tiles [data-ss-toggle]')].filter(r => r.getAttribute('aria-expanded') === 'true').length;
      out.clipOpen = [...el.querySelectorAll('#summary-sc-tiles *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > er.right + 1 || r.left < er.left - 1); }).length;
      return out; });
    const num = t => t == null ? null : (t === 'E' ? 0 : parseInt(String(t).replace('−', '-'), 10));
    ok(!A.finalAward && A.lbRows === 0, 'A1 ' + tag + ' round complete: there is no "Final award" section', { fa: A.finalAward, lb: A.lbRows });
    ok(A.order.slice(0, 3).every(x => x != null) && A.order[0] < A.order[1] && A.order[1] < A.order[2] && A.order[3] != null && A.order[2] < A.order[3], 'A2 ' + tag + ' the order is Final standings, Final units, Scorecard, then the Games tiles', A.order);
    ok(Object.keys(A.fin).length === 4 && Object.keys(A.want).every(nm => num(A.fin[nm]) === A.want[nm]), 'A3 ' + tag + ' Final standings still carries every player\'s units', { fin: A.fin, want: A.want });
    ok(A.settle.length >= 1 && A.settle.every(r => r[0] === 2 && r[1] >= 12), 'A4 ' + tag + ' Final units: tiles with both circles', A.settle);
    ok(A.tiles && !A.table && A.n === 4 && A.sw === 'Standard' && A.swH >= 44 && A.open.length === 0, 'A5 ' + tag + ' the scorecard is player tiles with a Standard button; every tile closed to start (Tyler 05:23)', { tiles: A.tiles, table: A.table, n: A.n, sw: A.sw, swH: A.swH, open: A.open });
    ok(A.sub.every(x => x != null) && A.sub.map(num).every((v, i, a) => i === 0 || a[i - 1] <= v), 'A6 ' + tag + ' tiles in best-net order', A.sub);
    ok(!A.std.tiles && A.std.table && A.std.sw === 'Tiles' && A.std.rows >= 4 && A.back, 'A7 ' + tag + ' Standard shows the full scorecard; Tiles brings the tiles back', A.std);
    ok(A.tapOpen === 1 && A.clip === 0 && A.clipOpen === 0 && !A.over, 'A8 ' + tag + ' a tap opens another player; nothing is cut off', { open: A.tapOpen, clip: A.clip, clipOpen: A.clipOpen, over: A.over });
    ok(A.games.length === A.byN && A.byN >= 2 && A.games.every(t => t.key === t.want && t.radius >= 12 && t.av === t.rows.length && JSON.stringify(t.rows) === JSON.stringify(t.wantRows)), 'A9 ' + tag + ' Games: a tile per game with EVERY player\'s total for it (circle, name, signed units) - the engine\'s figures', A.games);
    const qt = A.games.find(t => t.key === 'quota');
    ok(qt && !A.quotaH3 && A.potTiles === 0, 'A10 ' + tag + ' Quota is one of those tiles; its separate section and the one-winner pool list are gone', { qt: qt, quotaH3: A.quotaH3, pots: A.potTiles });
    if (W === 390) { try { await p.evaluate(() => { const e = document.getElementById('bg-game-tiles'); if (e) e.scrollIntoView({ block: 'center' }); }); const e = await p.$('#bg-game-tiles'); if (e) await e.screenshot({ path: '/tmp/v2114_games.png' }); } catch (e) {} }
    // ============ B. round-complete, a tournament round ============
    const B = await p.evaluate(async () => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const g = window.__Q.g1; state.game = g; const el = document.getElementById('summary-content'); el.innerHTML = buildRoundSummary(g); bgSumTiles(g);
      const h3 = rx => [...el.querySelectorAll('h3')].find(h => rx.test(N(h.textContent))); const top = e => e ? e.getBoundingClientRect().top : null;
      return { finalAward: /Final award/.test(el.textContent), order: [top(h3(/^Final standings/)), top(h3(/^Tournament total/)), top(h3(/Scorecard/))], board: !!el.querySelector('#summary-payout-board'), tiles: el.querySelectorAll('#summary-sc-tiles [data-ss-toggle]').length }; });
    ok(!B.finalAward && B.board && B.tiles >= 4,   // v2178: the order is now Pools, Scorecard, Games, Unit totals (qa_v2178_round_complete_flow.js)
       'B1 ' + tag + ' tournament round: Final standings, then the event\'s "Tournament total" (with its who pays who), then the scorecard tiles; no "Final award"', B);
    await p.evaluate(() => { const ov = document.getElementById('summary-content').closest('.modal-overlay'); if (ov) ov.classList.remove('show'); document.getElementById('summary-content').innerHTML = ''; });
    // ============ C. Games sheet: Final standings, Scorecard, then a tile per game (Tyler 05:22) ============
    await p.evaluate(async () => { window._bgGroupGamesList = false; _bgScStand.open = {}; _bgScStand.seeded = {}; await openRoundBetsSheet('QPLAIN', 'QA', {}); }); await p.waitForFunction(() => !!document.querySelector('#rb-gg-tiles .bg-et-grp') && !!document.querySelector('#rb-sc-tiles [data-ss-toggle]'), null, { timeout: 15000 }); await p.waitForTimeout(700);
    const C = await p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const g = window.__Q.plain; const grp = document.getElementById('rb-scope-group'), gg = document.getElementById('rb-gg-tiles'); const body = gg.parentElement, br = body.getBoundingClientRect(); const tiles = [...gg.querySelectorAll('.bg-et-grp')];
      const ag = computeAllGameMoney(g); const by = ag.byGame.filter(b => b && b.money && Object.keys(b.money).some(k => Math.abs(b.money[k] || 0) >= 0.005)); const top = e => e ? e.getBoundingClientRect().top : null;
      const pl = [...document.querySelectorAll('#rb-sc-tiles [data-ss-toggle]')];
      return { topHeading: /Group games/.test(grp.textContent), topList: grp.querySelectorAll('.bg-et-grp, .rt-bd-row, .bg-pot-tile').length, order: [top(document.querySelector('#rb-settle')), top(document.getElementById('rb-sc-head')), top(document.getElementById('rb-sc-tiles')), top(gg)], firstInSheet: N(grp.textContent).slice(0, 16),
        n: tiles.length, want: by.length, tiles: tiles.map((t, i) => { const b = by[i]; const rows = [...t.querySelectorAll('.bg-et-row')]; const wantRows = g.players.map(p => [displayFull(p), b ? (b.money[p.id] || 0) : 0]).filter(x => Math.abs(x[1]) >= 0.005).sort((a, c) => c[1] - a[1]).map(x => [x[0], signed(x[1])]);
          return { hd: N(t.querySelector('.bg-et-ghd').textContent), label: b ? (b.label || b.key) : null, radius: parseFloat(getComputedStyle(t).borderRadius), av: t.querySelectorAll('.bg-gt-av').length, rows: rows.map(r => [N(r.querySelector('.bg-et-nm').textContent), N(r.querySelector('.bg-et-amt').textContent)]), wantRows }; }),
        ggHead: N(gg.firstElementChild.textContent), plN: pl.length, plOpen: pl.filter(r => r.getAttribute('aria-expanded') === 'true').length,
        clip: tiles.reduce((a, c) => a + [c].concat([...c.querySelectorAll('*')]).filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > br.right + 1 || r.left < br.left - 1); }).length, 0), over: document.documentElement.scrollWidth > innerWidth }; });
    ok(!C.topHeading && C.topList === 0 && /^Final standings/.test(C.firstInSheet), 'C1 ' + tag + ' Games sheet: it opens on Final standings; the Group games list is not at the top any more', { h: C.topHeading, l: C.topList, first: C.firstInSheet });
    ok(C.order.every(x => x != null) && C.order[0] < C.order[1] && C.order[1] < C.order[2] && C.order[2] < C.order[3], 'C2 ' + tag + ' the order is Final standings, Scorecard, then the game tiles', C.order);
    ok(C.n === C.want && C.n >= 1 && C.ggHead === 'Games' && C.tiles.every(t => t.radius >= 12 && t.av === t.rows.length && t.label && t.hd.indexOf(t.label) >= 0), 'C3 ' + tag + ' a rounded tile per game with its icon and name, a circle for every player', C.tiles.map(t => [t.hd, t.av, t.rows.length]));
    ok(C.tiles.every(t => JSON.stringify(t.rows) === JSON.stringify(t.wantRows)), 'C4 ' + tag + ' every figure is the units engine\'s, best first', C.tiles.map(t => [t.rows, t.wantRows]));
    ok(C.plN === 4 && C.plOpen === 0, 'C5 ' + tag + ' the scorecard tiles all start closed (Tyler 05:23)', { n: C.plN, open: C.plOpen });
    ok(C.clip === 0 && !C.over, 'C6 ' + tag + ' nothing is cut off', { clip: C.clip, over: C.over });
    if (W === 390) { try { await p.evaluate(() => { document.getElementById('rb-scope-group').scrollIntoView(); }); const m = await p.$('#rb-gg-tiles'); const bodyEl = await m.evaluateHandle(e => e.parentElement); await bodyEl.screenshot({ path: '/tmp/v2114_sheet.png' }); } catch (e) {} }
    // tournament round: the cart's game tiles are on the Group tab, not the Tournament tab; field tiles all closed
    await p.evaluate(async () => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); ['rb-scope-group', 'rb-gg-tiles', 'rb-sc-tiles', 'rb-scorecard', 'rb-sc-head', 'rb-scope-event', 'rb-tabs'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); }); _bgScStand.open = {}; _bgScStand.seeded = {}; await openRoundBetsSheet(window.__Q.g1.code, 'QA', {}); }); await p.waitForFunction(() => !!document.querySelector('#rb-scope-event') && !!document.querySelector('#rb-gg-tiles'), null, { timeout: 15000 }); await p.waitForTimeout(1400);
    const vis2 = () => p.evaluate(() => { const gg = document.getElementById('rb-gg-tiles'); const pl = [...document.querySelectorAll('#rb-sc-tiles [data-ss-toggle]')]; return { gg: !!gg && getComputedStyle(gg).display !== 'none' && gg.getBoundingClientRect().height > 0, n: pl.length, open: pl.filter(r => r.getAttribute('aria-expanded') === 'true').length }; });
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rb-tabs button')].find(b => /group/i.test(b.dataset.scope || b.textContent)); if (b) b.click(); }); await p.waitForTimeout(500); const Tg = await vis2();
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rb-tabs button')].find(b => /tourn/i.test(b.textContent)); if (b) b.click(); }); await p.waitForFunction(() => document.querySelectorAll('#rb-sc-tiles [data-ss-toggle]').length >= 8, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500); const Te = await vis2();
    ok(Tg.gg && Tg.n === 4 && Tg.open === 0 && Te.gg && Te.n === 8 && Te.open === 0, 'C7 ' + tag + ' tournament round: the cart\'s game tiles show on both tabs (v2178); player tiles closed on both tabs', { group: Tg, event: Te });
    await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); });
    // ============ D. Score screen: the hole recap box is gone ============
    const D = await p.evaluate(async () => { const g = JSON.parse(JSON.stringify(window.__Q.plain)); g.code = 'QLIVE1'; delete g.finishedAt; Object.keys(g.scores).forEach(id => { g.scores[id] = g.scores[id].map((v, i) => i < 12 ? v : null); });
      const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const go = async (flag) => { window._bgHoleRecap = flag; state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); return { recap: vis(document.getElementById('prev-hole-recap-section')), tiles: [...document.querySelectorAll('#score-game-tiles .bg-gt-name')].map(e => N(e.textContent)), card: vis(document.getElementById('score-tab-scorecard-section')) }; };
      const off = await go(false), on = await go(true); window._bgHoleRecap = false; return { off, on }; });
    ok(!D.off.recap && D.off.card && D.off.tiles.length >= 2, 'D1 ' + tag + ' Score screen: no hole recap box; the scorecard and the game tiles are there', D.off);
    ok(D.on.recap, 'D2 ' + tag + ' (the box still builds behind its switch)', D.on);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
