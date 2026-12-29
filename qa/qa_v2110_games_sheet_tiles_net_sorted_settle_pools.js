require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2110_games_sheet_tiles_net_sorted_settle_pools.js -- real Chromium, phone widths, light and dark.
// Tyler 11/29 17:45 (Games sheet, Tournament tab): "With the new tiles we don't need the standings, just sort the tiles
// by the best Net score. Make sure to have a button for the old card like the other screens. The final standings here
// need updated too. Lastly ... update the Tournament Summary area as well to give it the new look."
//   node qa/qa_v2110_games_sheet_tiles_net_sorted_settle_pools.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1000) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {}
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
    const snap = () => p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
      const host = document.getElementById('rb-sc-tiles'), sc = document.getElementById('rb-scorecard'), sw = document.getElementById('rb-sc-view'), hd = document.getElementById('rb-sc-head'); const body = host ? host.parentElement : document.body; const br = body.getBoundingClientRect();
      const rows = host ? [...host.querySelectorAll('[data-ss-toggle]')] : [];
      const std = document.querySelector('.bg-rb-fieldstd'); const settle = [...document.querySelectorAll('#rb-settle .settle-row, #rb-settle-event .settle-row')].filter(vis); const pots = [...document.querySelectorAll('.bg-pot-tile')].filter(vis);
      const clipIn = els => els.reduce((a, c) => a + [c].concat([...c.querySelectorAll('*')]).filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > br.right + 1 || r.left < br.left - 1); }).length, 0);
      return { tiles: vis(host), table: vis(sc), sw: sw && getComputedStyle(sw).display !== 'none' ? N(sw.textContent) : null, swH: sw ? Math.round(sw.getBoundingClientRect().height) : 0, head: hd ? N(hd.firstChild.textContent) : null, n: rows.length, ids: rows.map(r => r.dataset.ssToggle), rank: rows.map(r => N((r.querySelector('.bg-ss-pos, .bg-ss-rank') || {}).textContent)), sub: rows.map(r => N(r.innerText)).map(t => (t.match(/Net ([E+−-]\d*)/) || [])[1] || null), open: rows.filter(r => r.getAttribute('aria-expanded') === 'true').map(r => r.dataset.ssToggle),
        stdShown: vis(std), stdThere: !!std, settle: settle.map(r => ({ av: r.querySelectorAll('.bg-gt-av').length, radius: parseFloat(getComputedStyle(r).borderRadius), amtPx: parseFloat(getComputedStyle(r.querySelector('.amt')).fontSize), from: N(r.querySelector('.from .bg-st-nm').textContent), to: N(r.querySelector('.to .bg-st-nm').textContent), amt: N(r.querySelector('.amt').textContent) })),
        pots: pots.map(t => ({ radius: parseFloat(getComputedStyle(t).borderRadius), nm: N(t.querySelector('.bg-pot-nm').textContent).slice(0, 40), amtPx: parseFloat(getComputedStyle(t.querySelector('.bg-pot-amt')).fontSize), win: N(t.querySelector('.bg-pot-win').textContent).slice(0, 30) })), potHead: [...document.querySelectorAll('h3')].filter(vis).map(h => N(h.textContent)).filter(t => /Tournament Summary/.test(t)).length,
        clip: clipIn(rows.map(r => r.closest('.bg-ss-card') || r).concat(settle, pots)), over: document.documentElement.scrollWidth > innerWidth, sheetOver: body.scrollWidth > body.clientWidth + 1 }; });
    const num = t => t == null ? null : (t === 'E' ? 0 : parseInt(String(t).replace('−', '-'), 10));
    const sorted = a => a.every((v, i) => i === 0 || a[i - 1] <= v);
    // ============ A. tournament round: Group tab first ============
    await p.evaluate(async () => { await openRoundBetsSheet(window.__Q.g1.code, 'QA', {}); }); await p.waitForFunction(() => !!document.querySelector('#rb-scope-event') && !!document.querySelector('#rb-sc-tiles'), null, { timeout: 15000 }); await p.waitForTimeout(1500);
    const tabs = await p.evaluate(() => [...document.querySelectorAll('#rb-tabs button')].map(b => [b.textContent.replace(/\s+/g, ' ').trim(), b.dataset.scope || '']));
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rb-tabs button')].find(b => /group/i.test(b.dataset.scope || b.textContent)); if (b) b.click(); }); await p.waitForTimeout(500);
    let S = await snap();
    ok(S.tiles && !S.table && S.n === 4 && S.sw === 'Standard' && S.swH >= 44 && /^Scorecard$/.test(S.head), 'A1 ' + tag + ' Group tab: the scorecard is a tile per player with a Standard button on the heading', { S, tabs });
    ok(S.sub.every(x => x != null) && sorted(S.sub.map(num)), 'A2 ' + tag + ' Group tab: tiles are in best-net order', S.sub);
    // ============ B. Tournament tab ============
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rb-tabs button')].find(b => /event|tourn/i.test(b.dataset.scope || b.textContent)); if (b) b.click(); }); await p.waitForFunction(() => document.querySelectorAll('#rb-sc-tiles [data-ss-toggle]').length >= 8, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
    S = await snap();
    ok(S.tiles && !S.table && S.n === 8 && S.sw === 'Standard' && /whole field/.test(S.head), 'B1 ' + tag + ' Tournament tab: the whole field as tiles (8 players, both carts), Standard button on the heading', S);
    ok(S.sub.every(x => x != null) && sorted(S.sub.map(num)) && S.rank[0] && /^T?1$/.test(S.rank[0]), 'B2 ' + tag + ' sorted by best net score, places follow net', { sub: S.sub, rank: S.rank });
    ok(S.stdThere && !S.stdShown, 'B3 ' + tag + ' the "Standings — whole field" table is not shown while the tiles are', { there: S.stdThere, shown: S.stdShown });
    ok(S.settle.length >= 1 && S.settle.every(r => r.av === 2 && r.radius >= 12 && r.amtPx >= 20), 'B4 ' + tag + ' Final standings: each transfer is a tile with both circles and a big number', S.settle);
    ok(S.pots.length >= 1 && S.pots.every(t => t.radius >= 12 && t.amtPx >= 18 && t.win), 'B5 ' + tag + ' the prize-pool lists (the Tournament Summary builder): one rounded tile per pool, winner and amount', S.pots);
    ok(S.clip === 0 && !S.over && !S.sheetOver, 'B6 ' + tag + ' nothing is cut off or runs off the side of the sheet', { clip: S.clip, over: S.over, sheet: S.sheetOver });
    // a tap opens a player from the other cart
    const g2code = await p.evaluate(() => window.__Q.g2.code); const oid = S.ids.find(id => id.indexOf(g2code + ':') === 0) || S.ids[S.ids.length - 1];
    await p.evaluate((id) => { document.querySelector('#rb-sc-tiles [data-ss-toggle="' + id + '"]').click(); }, oid); await p.waitForTimeout(300); S = await snap();
    ok(S.open.indexOf(oid) >= 0 && S.clip === 0 && !S.sheetOver, 'B7 ' + tag + ' a tap opens that player\'s hole-by-hole card inside the sheet', { open: S.open, clip: S.clip });
    if (W === 390) { try { await p.locator('#rb-sc-tiles').screenshot({ path: '/tmp/v2110_tiles.png' }); const e = await p.$('.bg-pot-list'); if (e) await e.screenshot({ path: '/tmp/v2110_pots.png' }); const s2 = await p.$('#rb-settle-event'); if (s2) await s2.screenshot({ path: '/tmp/v2110_settle.png' }); } catch (e) {} }
    await p.evaluate(() => document.getElementById('rb-sc-view').click()); await p.waitForTimeout(450); S = await snap();
    ok(!S.tiles && S.table && S.sw === 'Tiles' && S.stdShown, 'B8 ' + tag + ' Standard: the old whole-field card AND the standings table are back; the button reads Tiles', { tiles: S.tiles, table: S.table, sw: S.sw, std: S.stdShown });
    await p.evaluate(() => document.getElementById('rb-sc-view').click()); await p.waitForTimeout(450); S = await snap();
    ok(S.tiles && !S.table && !S.stdShown && S.n === 8, 'B9 ' + tag + ' Tiles: back again', { tiles: S.tiles, n: S.n });
    // ============ C. a plain round's sheet ============
    await p.evaluate(async () => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); ['rb-sc-tiles', 'rb-scorecard', 'rb-sc-head', 'rb-scope-event'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); }); await openRoundBetsSheet('QPLAIN', 'QA', {}); }); await p.waitForFunction(() => !!document.querySelector('#rb-sc-tiles'), null, { timeout: 15000 }); await p.waitForTimeout(900);
    S = await snap();
    ok(S.tiles && !S.table && S.n === 4 && S.sw === 'Standard' && sorted(S.sub.map(num)) && S.clip === 0, 'C1 ' + tag + ' a plain round\'s Games sheet: tiles in best-net order with the Standard button', S);
    // ============ D. v2117: a ONE-cart event - the tiles are the whole field, so no standings table under them ============
    await p.evaluate(async () => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); ['rb-sc-tiles', 'rb-scorecard', 'rb-sc-head', 'rb-scope-event'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); });
      try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {} const g1 = window.__Q.g1; loadTourneyRawRounds = async () => [{ code: g1.code, data: g1 }]; window._t2CrossGps = null; await openRoundBetsSheet(g1.code, 'QA', {}); });
    await p.waitForFunction(() => !!document.querySelector('#rb-sc-tiles') && !!document.querySelector('.bg-rb-fieldstd'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rb-tabs button')].find(b => /event|tourn/i.test(b.dataset.scope || b.textContent)); if (b) b.click(); }); await p.waitForTimeout(1500);
    S = await snap();
    ok(S.tiles && S.n === 4 && S.stdThere && !S.stdShown, 'D1 ' + tag + ' one-cart event: tiles for the four players, "Standings — whole field" not shown under them', { tiles: S.tiles, n: S.n, there: S.stdThere, shown: S.stdShown });
    await p.evaluate(() => document.getElementById('rb-sc-view').click()); await p.waitForTimeout(500); S = await snap();
    ok(!S.tiles && S.table && S.stdShown, 'D2 ' + tag + ' one-cart event: Standard brings the old card and the standings table back', { tiles: S.tiles, shown: S.stdShown });
    await p.evaluate(() => document.getElementById('rb-sc-view').click()); await p.waitForTimeout(500); S = await snap();
    ok(S.tiles && !S.stdShown, 'D3 ' + tag + ' one-cart event: Tiles again, table gone again', { tiles: S.tiles, shown: S.stdShown });
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
