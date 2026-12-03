// qa/qa_v2107_gps_card_opens_my_card_and_my_games.js -- real Chromium, phone widths, light and dark.
// Tyler 11/29 16:14 (GPS Card screenshot): "don't collapse the games here, if I click card from GPS have my score card
// unclasped along with any game I am part of."
//   node qa/qa_v2107_gps_card_opens_my_card_and_my_games.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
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
    const cat = { skins: [Object.assign({ mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P), 'Skins'], nassau: [Object.assign({}, nI, { instances: [nI] }), 'Nassau'], match: [Object.assign({}, mI, { instances: [mI] }), 'Match play'], stroke: [Object.assign({ buyin: 5, net: true, hcpPct: 100 }, P), 'Stroke prize pool'], banker: [Object.assign({ value: 2, net: true }, P), 'Banker'], wolf: [Object.assign({ value: 5 }, P), 'Wolf'], hammer: [Object.assign({ value: 2, net: true }, P), 'Hammer'], vegas: [Object.assign({ value: 1, net: true }, P), 'Vegas'], dvegas: [Object.assign({ value: 1, net: true }, P), 'Dynamic Vegas'], sixes: [Object.assign({ value: 2, net: true }, P), "6's"], splixSixes: [Object.assign({ mode: 'perpoint', net: false, value: 1, buyin: 0, payout: 'winner' }, P3), "Splix 6's"], niners: [Object.assign({ mode: 'perpoint', net: true, blitz: false, value: 1, buyin: 0, payout: 'winner' }, P3), 'Niners'], highLow: [Object.assign({ value: 2, net: true, teamA: A, teamB: B }, P), 'High & Low'], animals: [Object.assign({ value: 2 }, P), 'Animals'], marks: [Object.assign({ value: 1, net: true }, P), 'Marks'], hotPotato: [Object.assign({ value: 2, trigger: '3-putt', maxDoubles: 6 }, P), 'Hot Potato'], stableford: [Object.assign({ mode: 'perpoint', net: true, value: 1, buyin: 0, payout: 'winner' }, P), 'Stableford'], quota: [Object.assign({ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner' }, P), 'Quota'], teamQuota: [{ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, teamMode: '2man', teamA: A, teamB: B }, 'Team Quota'], teamMatch: [Object.assign({ value: 10, net: true, teamA: A, teamB: B }, P), 'Team match'], teamLowball: [Object.assign({ value: 5, net: true, teamA: A, teamB: B }, P), 'Team low ball'], ryderCup: [Object.assign({ value: 5, net: true, seg1: 'bestball', seg2: 'scramble', seg3: 'altshot', teamA: A, teamB: B }, P), 'Ryder Cup'], scramble: [{ value: 10, scoring: 'match', teamHcp: false, teamMode: '2man', teamA: A, teamB: B }, 'Scramble'], shamble: [{ balls: 1, net: true, hcpPct: 100, minDrives: 0, teamMode: '2man', value: 5, teamA: A, teamB: B }, 'Shamble'], comboScore: [{ net: true, teamMode: '2man', value: 5, teamA: A, teamB: B }, 'Combo Score'], umbrella: [Object.assign({ value: 1, net: true, teamA: A, teamB: B }, P), 'Umbrella'], p3greenie: [Object.assign({ value: 5, bfEnabled: true, bfValue: 5 }, P), 'Par 3 Greenie'], birdiePool: [Object.assign({ birdie: 10, eagle: 20, hio: 50, birdieBasis: 'gross' }, P), 'Birdie Bump'], lowNetPool: [Object.assign({ value: 5 }, P), 'Low Net Pool'], girPool: [Object.assign({ value: 5 }, P), 'GIR Pool'], puttsPool: [Object.assign({ value: 5 }, P), 'Fewest Putts Pool'], potofgold: [{ net: true, carry: true, base: 1 }, 'Pot of Gold'], longDrive: [Object.assign({ value: 5, hole: 13 }, P), 'Long Drive'], ctp: [Object.assign({ value: 5, holes: [4] }, P), 'Closest to Pin'], longPutt: [Object.assign({ value: 5 }, P), 'Long Putt'], junk: [Object.assign({ gir: 1, sandy: 1, barkie: 2, polie: 1, arnie: 1, chipin: 2, rolo: 1, snake: 1, snakeParticipants: ids, snakeParticipantNames: nms }, P), 'Junk'], bingoBangoBongo: [Object.assign({ value: 1 }, P), 'Bingo Bango Bongo'], elevens: [Object.assign({ value: 5, net: true, payout: 'winner' }, P), "11's"], teamElevens: [{ value: 1, net: true, teamMode: '2man', payout: 'winner', teamA: A, teamB: B }, "Team 11's"] };
    return { mk, cat };
  };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); sessionStorage.removeItem('bg_gps_card_view'); } catch (e) {} }, dark);
    await p.evaluate('window.__LIB = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async () => { const { mk, cat } = window.__LIB;
      const openCard = async () => { const panel = document.getElementById('gps-scorecard-panel'); bgGpsCardOpened(); panel.style.display = 'block'; panel.classList.add('is-open'); await bgPaintGpsScorecard(); await new Promise(r => setTimeout(r, 500)); };
      const closeCard = () => { const panel = document.getElementById('gps-scorecard-panel'); panel.style.display = 'none'; panel.classList.remove('is-open'); };
      const rd = () => { const o = {}; [...document.querySelectorAll('#gps-game-tiles .bg-gt-card')].forEach(c => { o[c.querySelector('.bg-gt-name').textContent.trim()] = c.classList.contains('bg-gt-open'); }); return o; };
      const pl = () => [...document.querySelectorAll('#gps-sc-tiles [data-ss-toggle]')].filter(r => r.getAttribute('aria-expanded') === 'true').map(r => r.dataset.ssToggle);
      const go = async (me) => { const g = mk(); ['quota', 'skins', 'nassau', 'match', 'hammer'].forEach(k => { g.games[k] = cat[k][0]; }); gpsResolveMyId = () => me; _bgGT.openScore = {}; _bgGT.openGps = {}; _bgScStand.open = {}; _bgScStand.seeded = {};
        state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1000)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); return g; };
      const out = {};
      await go('T'); out.scoreOpen = document.querySelectorAll('#score-game-tiles .bg-gt-open').length; out.scoreN = document.querySelectorAll('#score-game-tiles .bg-gt-card').length;
      // I collapse my own player tile on the Score screen, then tap Card on the map
      _bgScStand.open = {}; _bgScStand.seeded[state.game.code] = 1; await openCard(); out.first = { games: rd(), mine: pl() };
      const panel = document.getElementById('gps-scorecard-panel'), pr = panel.getBoundingClientRect(); out.clip = [...document.querySelectorAll('#gps-game-tiles .bg-gt-card, #gps-game-tiles .bg-gt-card *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > pr.right + 1 || r.left < pr.left - 1); }).length;
      // a tap closes one; a repaint keeps it closed
      [...document.querySelectorAll('#gps-game-tiles .bg-gt-card')].find(c => c.querySelector('.bg-gt-name').textContent.trim() === 'Quota').querySelector('.bg-gt-row').click(); await new Promise(r => setTimeout(r, 150)); out.afterTap = rd().Quota;
      await bgPaintGpsScorecard(); await new Promise(r => setTimeout(r, 400)); out.afterRepaint = rd().Quota;
      // the other man's match: a tap opens it
      [...document.querySelectorAll('#gps-game-tiles .bg-gt-card')].find(c => c.querySelector('.bg-gt-name').textContent.trim() === 'Match play').querySelector('.bg-gt-row').click(); await new Promise(r => setTimeout(r, 150)); out.matchTap = rd()['Match play'];
      closeCard(); await openCard(); out.again = { games: rd(), mine: pl() }; closeCard();
      out.scoreStill = document.querySelectorAll('#score-game-tiles .bg-gt-open').length;
      // the same round seen by a man who IS in the match
      await go('G'); await openCard(); out.asG = { games: rd(), mine: pl() }; closeCard();
      // a viewer who is not on the card: nothing to go on, so all open
      await go('ZZ'); await openCard(); out.asNobody = rd(); closeCard();
      return out; });
    const allOpenBut = (o, shut) => Object.keys(o).every(k => o[k] === (shut.indexOf(k) < 0));
    ok(Object.keys(R.first.games).length >= 5 && allOpenBut(R.first.games, ['Match play']), 'A1 ' + tag + ' Card from the map: every game I am in is open (Quota, Skins, Nassau, Hammer); the match between two other players is closed', R.first.games);
    ok(R.first.mine.join() === 'T', 'A2 ' + tag + ' my own scorecard tile is open, even though I had closed it on the Score screen', R.first.mine);
    ok(R.clip === 0, 'A3 ' + tag + ' with the games open nothing leaves the sheet', R.clip);
    ok(R.afterTap === false && R.afterRepaint === false && R.matchTap === true, 'A4 ' + tag + ' a tap closes a game and it stays closed through a repaint; a tap opens the other players\' match', R);
    ok(allOpenBut(R.again.games, ['Match play']) && R.again.mine.indexOf('T') >= 0, 'A5 ' + tag + ' close the sheet, tap Card again: my card and my games are open again', R.again);
    ok(R.scoreN >= 5 && R.scoreOpen === 0 && R.scoreStill === 0, 'A6 ' + tag + ' the Score screen is unchanged: several games start closed there', { n: R.scoreN, open: R.scoreOpen, still: R.scoreStill });
    ok(allOpenBut(R.asG.games, []) && R.asG.mine.join() === 'G', 'B1 ' + tag + ' a player who IS in the match gets it open too, with his own card', R.asG);
    ok(allOpenBut(R.asNobody, []), 'B2 ' + tag + ' a viewer who is not on the card: every game open', R.asNobody);
    const X = await p.evaluate(() => { const g = state.game; gpsResolveMyId = () => 'T'; const t = n => bgGtMine(g, { cross: true, name: n, rows: [] }); return [t('Match: Tyler vs Kevin'), t('Nassau: Kevin vs Tommy'), t('Quota: Gregory, Larry, Tyler'), t('Stroke play: Gregory vs Britt'), bgGtMine(g, { name: 'Some new game', rows: [] })]; });
    ok(JSON.stringify(X) === JSON.stringify([true, false, true, false, true]), 'C1 ' + tag + ' cross bets: mine when my name is in it, not mine when it is two other players; an unknown game counts as mine', X);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  const src = fs.readFileSync(FILE, 'utf8'); const i = src.indexOf("const _sc = el('gps-scorecard'); if (_sc) _sc.onclick");
  ok(i > 0 && src.slice(i, i + 900).indexOf('bgGpsCardOpened()') > 0 && src.slice(i, i + 900).indexOf('bgGpsCardOpened()') < src.slice(i, i + 900).indexOf('bgPaintGpsScorecard()'), 'E1 the Card button on the map calls it before the sheet is painted');
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
