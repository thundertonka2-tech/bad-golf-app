require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2108_gps_left_chips_field_tiles_lp_ld_entry.js -- real Chromium, phone widths, light and dark.
// Tyler 11/29 16:17: "the ones on the left including Nassau still work the old way ... Make all the bubbles work the
// way you did Quota here on the right, you click it and it takes you to that game's card on the scoring screen."
// Tyler 11/29 16:24: Long Putt / Long Drive bubbles to entry until one is recorded, the tile after - "Yes".
//                    Under Tournament total: "It should all be in Tiles with the standard option like the rest."
//   node qa/qa_v2108_gps_left_chips_field_tiles_lp_ld_entry.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1000) : '')); };
  const LIB = () => {
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const full = { G: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], S: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], T: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], L: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
    const mk = () => { const players = [['G', 'Gregory', 'Jackson', 5], ['S', 'Steve', 'Miller', 4], ['T', 'Tyler', 'OConnor', 4], ['L', 'Larry', 'Perkins', 9]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
      const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < 12 ? v : null); }); const ids = players.map(x => x.id);
      const g = { code: 'E' + Math.floor(Math.random() * 1e6), players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 7200000, updatedAt: Date.now(), games: {}, trackPutts: true, trackGirs: true };
      g.puttsData = {}; g.girData = {}; ids.forEach((id, k) => { g.puttsData[id] = full[id].map((v, i) => i < 12 ? 1 + ((i + k) % 3) : null); g.girData[id] = full[id].map((v, i) => i < 12 ? ((i + k) % 2) : null); });
      g.bankerData = { holes: {}, picks: {} }; for (let h = 0; h < 18; h++) g.bankerData.picks[h] = ids[h % 4];
      g.wolfData = { holes: {} }; for (let h = 1; h <= 12; h++) { const cap = ids[(h - 1) % 4]; g.wolfData.holes[h] = (h % 4 === 0) ? { choice: 'lone' } : { choice: 'partner', partnerId: ids.find(x => x !== cap) }; }
      g.p3greenieData = {}; pars.forEach((pp, i) => { if (pp === 3 && i < 12) g.p3greenieData[i + 1] = { winners: [ids[i % 4]], threePutts: [] }; });
      g.junkData = {}; [3, 5, 11].forEach((h, i) => { g.junkData[h] = { gir: [ids[i % 4]], sandy: [ids[(i + 1) % 4]] }; });
      g.bbbData = {}; for (let h = 1; h <= 12; h++) g.bbbData[h] = { bingo: ids[h % 4], bango: ids[(h + 1) % 4], bongo: ids[(h + 2) % 4] };
      g.potatoData = { 3: { holder: [ids[0]] }, 7: { holder: [ids[1]] } };
      g.scrambleData = {}; for (let h = 1; h <= 12; h++) g.scrambleData[h] = { teamA: 4, teamB: 3 + (h % 3) };
      g.ctpData = { '4': { pid: ids[1], ft: 9, in: 3 } }; g.longPuttData = { pid: ids[2], ft: 24, in: 0 }; g.longDriveData = { pid: ids[0] }; g.huckleData = { huckles: [] };
      return g; };
    const g0 = mk(); const ids = g0.players.map(x => x.id), nms = g0.players.map(x => x.name); const P = { participants: ids, participantNames: nms }, A = ids.slice(0, 2), B = ids.slice(2, 4), P3 = { participants: ids.slice(0, 3), participantNames: nms.slice(0, 3) };
    const nI = Object.assign({ value: 10, net: true, format: 'stroke', segments: 'fbo', pair: nms, allowHuckle: true }, P), mI = { value: 20, net: true, pair: [nms[0], nms[1]], participants: [ids[0], ids[1]], participantNames: [nms[0], nms[1]] };
    // key -> [config, the tile's name]
    const cat = { skins: [Object.assign({ mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P), 'Skins'], nassau: [Object.assign({}, nI, { instances: [nI] }), 'Nassau'], match: [Object.assign({}, mI, { instances: [mI] }), 'Match play'], stroke: [Object.assign({ buyin: 5, net: true, hcpPct: 100 }, P), 'Stroke prize pool'], banker: [Object.assign({ value: 2, net: true }, P), 'Banker'], wolf: [Object.assign({ value: 5 }, P), 'Wolf'], hammer: [Object.assign({ value: 2, net: true }, P), 'Hammer'], vegas: [Object.assign({ value: 1, net: true }, P), 'Vegas'], dvegas: [Object.assign({ value: 1, net: true }, P), 'Dynamic Vegas'], sixes: [Object.assign({ value: 2, net: true }, P), "6's"], splixSixes: [Object.assign({ mode: 'perpoint', net: false, value: 1, buyin: 0, payout: 'winner' }, P3), "Splix 6's"], niners: [Object.assign({ mode: 'perpoint', net: true, blitz: false, value: 1, buyin: 0, payout: 'winner' }, P3), 'Niners'], highLow: [Object.assign({ value: 2, net: true, teamA: A, teamB: B }, P), 'High & Low'], animals: [Object.assign({ value: 2 }, P), 'Animals'], marks: [Object.assign({ value: 1, net: true }, P), 'Marks'], hotPotato: [Object.assign({ value: 2, trigger: '3-putt', maxDoubles: 6 }, P), 'Hot Potato'], stableford: [Object.assign({ mode: 'perpoint', net: true, value: 1, buyin: 0, payout: 'winner' }, P), 'Stableford'], quota: [Object.assign({ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner' }, P), 'Quota'], teamQuota: [{ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, teamMode: '2man', teamA: A, teamB: B }, 'Team Quota'], teamMatch: [Object.assign({ value: 10, net: true, teamA: A, teamB: B }, P), 'Team match'], teamLowball: [Object.assign({ value: 5, net: true, teamA: A, teamB: B }, P), 'Team low ball'], ryderCup: [Object.assign({ value: 5, net: true, seg1: 'bestball', seg2: 'scramble', seg3: 'altshot', teamA: A, teamB: B }, P), 'Ryder Cup'], scramble: [{ value: 10, scoring: 'match', teamHcp: false, teamMode: '2man', teamA: A, teamB: B }, 'Scramble'], shamble: [{ balls: 1, net: true, hcpPct: 100, minDrives: 0, teamMode: '2man', value: 5, teamA: A, teamB: B }, 'Shamble'], comboScore: [{ net: true, teamMode: '2man', value: 5, teamA: A, teamB: B }, 'Combo Score'], umbrella: [Object.assign({ value: 1, net: true, teamA: A, teamB: B }, P), 'Umbrella'], p3greenie: [Object.assign({ value: 5, bfEnabled: true, bfValue: 5 }, P), 'Par 3 Greenie'], birdiePool: [Object.assign({ birdie: 10, eagle: 20, hio: 50, birdieBasis: 'gross' }, P), 'Birdie Bump'], lowNetPool: [Object.assign({ value: 5 }, P), 'Low Net Pool'], girPool: [Object.assign({ value: 5 }, P), 'GIR Pool'], puttsPool: [Object.assign({ value: 5 }, P), 'Fewest Putts Pool'], potofgold: [{ net: true, carry: true, base: 1 }, 'Pot of Gold'], longDrive: [Object.assign({ value: 5, hole: 13 }, P), 'Long Drive Pool'], ctp: [Object.assign({ value: 5, holes: [4] }, P), 'Closest to Pin'], longPutt: [Object.assign({ value: 5 }, P), 'Long Putt Pool'], junk: [Object.assign({ gir: 1, sandy: 1, barkie: 2, polie: 1, arnie: 1, chipin: 2, rolo: 1, snake: 1, snakeParticipants: ids, snakeParticipantNames: nms }, P), 'Junk'], bingoBangoBongo: [Object.assign({ value: 1 }, P), 'Bingo Bango Bongo'], elevens: [Object.assign({ value: 5, net: true, payout: 'winner' }, P), "11's"], teamElevens: [{ value: 1, net: true, teamMode: '2man', payout: 'winner', teamA: A, teamB: B }, "Team 11's"] };
    return { mk, cat };
  };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); sessionStorage.removeItem('bg_board_sc_view'); } catch (e) {} }, dark);
    await p.evaluate('window.__LIB = (' + LIB.toString() + ')();');
    // ============ A. the left stack on the map: every chip lands on its own game's tile ============
    const A = await p.evaluate(async () => { const { mk, cat } = window.__LIB; const g = mk(); ['nassau', 'quota', 'skins', 'stableford'].forEach(k => { g.games[k] = cat[k][0]; });
      const mI = { value: 20, net: true, pair: ['Tyler OConnor', 'Gregory Jackson'], participants: ['T', 'G'], participantNames: ['Tyler OConnor', 'Gregory Jackson'] }; g.games.match = Object.assign({}, mI, { instances: [mI] });
      _bgGT.openScore = {}; state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const res = []; updateGpsMoneyMatch();
      const SEL = '#gps-mm-matches [data-mm-i], #gps-rs-mm [data-rs-i]'; const count = document.querySelectorAll(SEL).length;   // v2218: whole-group games are right-side chips
      for (let i = 0; i < count; i++) { switchTab('board'); await new Promise(r => setTimeout(r, 150)); window.scrollTo(0, 0); updateGpsMoneyMatch();
        const chip = document.querySelectorAll(SEL)[i]; const side = chip.closest('#gps-rs-mm') ? 'R' : 'L'; const lab = N(chip.querySelector('.mm-lbl').textContent), txt = N(chip.textContent);
        chip.click(); await new Promise(r => setTimeout(r, 950));
        const open = [...document.querySelectorAll('#score-game-tiles .bg-gt-open')]; const r = open[0] ? open[0].getBoundingClientRect() : null;
        res.push({ side, lab, txt, score: document.getElementById('panel-score').classList.contains('active'), n: open.length, name: open[0] ? N(open[0].querySelector('.bg-gt-name').textContent) : null, icon: open[0] ? N(open[0].querySelector('.bg-gt-ic').textContent) : null, inView: !!r && r.top >= 0 && r.top < innerHeight * 0.7 }); }
      // the net-units bubble is not a game: it still opens the leaderboard
      switchTab('score'); await new Promise(r => setTimeout(r, 100)); updateGpsMoneyMatch(); const me = document.getElementById('gps-mm-money'); let money = null; if (me && me.style.display !== 'none') { me.click(); await new Promise(r => setTimeout(r, 300)); money = document.getElementById('panel-board').classList.contains('active'); }
      return { res, money, icons: { nassau: bgGameIcon('nassau'), quota: bgGameIcon('quota'), match: bgGameIcon('match'), skins: bgGameIcon('skins') } }; });
    const want = lab => lab.indexOf(A.icons.nassau) === 0 ? 'Nassau' : lab.indexOf(A.icons.quota) === 0 ? 'Quota' : lab.indexOf(A.icons.match) === 0 ? 'Match play' : lab.indexOf(A.icons.skins) === 0 ? 'Skins' : null;
    ok(A.res.length >= 3 && A.res.some(r => want(r.lab) === 'Nassau' && r.side === 'R') && A.res.some(r => want(r.lab) === 'Match play' && r.side === 'L') && !A.res.some(r => want(r.lab) === 'Quota'), 'A0 ' + tag + ' v2218: whole-group Nassau is a RIGHT chip, the 1v1 match a LEFT chip, Quota only in its right bubble', A.res.map(r => r.side + ':' + r.lab + '|' + r.txt));
    const badA = A.res.filter(r => !(r.score && r.n === 1 && r.inView && (want(r.lab) == null || r.name === want(r.lab))));
    ok(badA.length === 0, 'A1 ' + tag + ' every chip on the left lands on the Score screen with ITS game\'s tile open and on screen (Nassau -> Nassau, Quota -> Quota ...)', badA);
    ok(A.res.filter(r => want(r.lab) === 'Nassau').every(r => r.name === 'Nassau') && A.res.filter(r => want(r.lab) === 'Match play').every(r => r.name === 'Match play'), 'A2 ' + tag + ' each Nassau side chip opens Nassau; the match chip opens Match play', A.res.map(r => r.lab + '>' + r.name));
    ok(A.money === true || A.money === null, 'A3 ' + tag + ' the net-units bubble still opens the leaderboard', A.money);
    // ============ B. tournament: cross-bet chips land on the cross-bet tile; the leaderboard tiles are the whole field ============
    const B = await p.evaluate(async () => {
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
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const out = {};
      updateGpsMoneyMatch(); const sts = _t2MyCrossGroupStatuses(g1, ids1[0]) || []; out.crossN = sts.length;
      const chips = [...document.querySelectorAll('#gps-mm-matches [data-mm-i]')].map((c, i) => ({ i, lab: N(c.querySelector('.mm-lbl').textContent), txt: N(c.textContent) })); out.chips = chips; out.cross = [];
      for (const s of sts) { switchTab('board'); await new Promise(r => setTimeout(r, 150)); bgGoGameTile(bgGtChipMatcher(s)); await new Promise(r => setTimeout(r, 950)); const open = [...document.querySelectorAll('#score-game-tiles .bg-gt-open')]; out.cross.push({ lab: s.label, key: open[0] ? open[0].dataset.gtKey : null, n: open.length, name: open[0] ? N(open[0].querySelector('.bg-gt-name').textContent) : null }); }
      out.icons = { match: bgGameIcon('match'), quota: bgGameIcon('quota'), stroke: bgGameIcon('stroke') };
      // ---- the leaderboard, Tournament total ----
      _bgScStand.open = {}; _bgScStand.seeded = {}; _t2BoardFilterScope[g1.code] = 'total'; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 1600));
      const rd = () => { const box = document.getElementById('board-sc-tiles'), wrap = document.getElementById('board-sc-wrap'), sw = document.getElementById('board-sc-view'); const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; const rows = [...box.querySelectorAll('[data-ss-toggle]')]; const cr = box.getBoundingClientRect();
        return { tiles: vis(box), table: vis(wrap), sw: sw && getComputedStyle(sw).display !== 'none' ? N(sw.textContent) : null, n: rows.length, names: rows.map(r => N((r.querySelector('.bg-ss-name') || r).textContent).slice(0, 14)), big: rows.map(r => N((r.querySelector('.bg-ss-big') || {}).textContent)), open: rows.filter(r => r.getAttribute('aria-expanded') === 'true').map(r => r.dataset.ssToggle), ids: rows.map(r => r.dataset.ssToggle), clip: [...box.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 1 || r.left < cr.left - 1); }).length, over: document.documentElement.scrollWidth > innerWidth, tblRows: document.querySelectorAll('#scorecard tbody tr').length }; };
      out.total = rd(); out.myId = g1.code + ':' + ids1[0];
      const par = (rg, pl) => rg.scores[pl.id].reduce((a, v, i) => a + (v == null ? 0 : v - rg.pars[i]), 0); out.wantOrder = g1.players.map(pl => [pl.name.split(' ')[0], par(g1, pl)]).concat(g2.players.map(pl => [pl.name.split(' ')[0], par(g2, pl)])).sort((a, b) => a[1] - b[1]).map(x => x[1]);
      // tap another cart's player
      const other = [...document.querySelectorAll('#board-sc-tiles [data-ss-toggle]')].find(r => r.dataset.ssToggle.indexOf(g2.code + ':') === 0); other.click(); await new Promise(r => setTimeout(r, 200)); out.otherOpen = rd().open.some(id => id.indexOf(g2.code + ':') === 0); out.clipOpen = rd().clip;
      document.getElementById('board-sc-view').click(); await new Promise(r => setTimeout(r, 300)); out.std = rd(); await new Promise(r => setTimeout(r, 450)); document.getElementById('board-sc-view').click(); await new Promise(r => setTimeout(r, 300));
      _t2BoardFilterScope[g1.code] = 'group'; renderBoard(); await new Promise(r => setTimeout(r, 900)); out.group = rd();
      return out; });
    ok(B.crossN >= 2 && B.cross.every(c => c.n === 1 && /^x-/.test(c.key || '')), 'B1 ' + tag + ' a cross-bet chip lands on a cross-bet tile (not the group game of the same name)', { n: B.crossN, cross: B.cross, chips: B.chips });
    ok(B.cross.filter(c => c.lab.indexOf(B.icons.match) === 0).every(c => /^x-match-/.test(c.key)) && B.cross.filter(c => c.lab.indexOf(B.icons.quota) === 0).every(c => /^x-quota-/.test(c.key)), 'B2 ' + tag + ' ...and the right one: cross Match -> its Match tile, cross Quota -> its Quota tile', B.cross);
    ok(B.total.tiles && !B.total.table && B.total.n === 8 && B.total.sw === 'Standard', 'C1 ' + tag + ' leaderboard, Tournament total: the Scorecard is tiles for the WHOLE field (both carts, 8 players), with the Standard button', B.total);
    const num = t => t === 'E' ? 0 : parseInt(String(t).replace('−', '-'), 10);
    ok(JSON.stringify(B.total.big.map(num).slice().sort((a, b) => a - b)) === JSON.stringify(B.wantOrder), 'C2 ' + tag + ' every player in one list, gross to par shown (v2182 Q12: a net event ranks by net)', { big: B.total.big, want: B.wantOrder });
    ok(B.total.open.join() === B.myId && B.total.clip === 0 && !B.total.over, 'C3 ' + tag + ' my own tile is the one open; nothing is cut off', { open: B.total.open, me: B.myId, clip: B.total.clip });
    ok(B.otherOpen && B.clipOpen === 0, 'C4 ' + tag + ' a tap opens a player from another cart, hole by hole, inside the screen', { o: B.otherOpen, clip: B.clipOpen });
    ok(!B.std.tiles && B.std.table && B.std.sw === 'Tiles' && B.std.tblRows >= 8, 'C5 ' + tag + ' Standard: the whole-field table, as before', B.std);
    ok(B.group.tiles && B.group.n === 4, 'C6 ' + tag + ' Group total: the tiles are my cart only', B.group);
    if (W === 390) { try { await p.evaluate(async () => { _t2BoardFilterScope[state.game.code] = 'total'; renderBoard(); await new Promise(r => setTimeout(r, 1500)); }); await p.locator('#board-sc-tiles').screenshot({ path: '/tmp/v2108_field.png' }); } catch (e) {} }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  const src = fs.readFileSync(FILE, 'utf8');
  ok(/const _d = state\.game && state\.game\.longPuttData; if \(_d && \(_d\.pid \|\| _d\.ft != null\)\) bgGoGameTile\(\/long putt\/i\); else if \(typeof switchTab === 'function'\) switchTab\('score'\);/.test(src), 'E1 Long Putt bubble: to entry until a long putt is recorded, to its tile after');
  ok(/const _d = state\.game && state\.game\.longDriveData; if \(_d && \(_d\.pid \|\| _d\.yds != null\)\) bgGoGameTile\(\/long drive\/i\); else if \(typeof switchTab === 'function'\) switchTab\('score'\);/.test(src), 'E2 Long Drive bubble: the same');
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
