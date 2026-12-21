// qa/qa_v2112_no_live_now_for_my_round_no_status_banners.js -- real Chromium, phone widths, light and dark.
// Tyler 11/29 19:28: (1) "If I am part of the round the spectating tile should not show. Just the one below it ... under
// the your round tab." (2) "remove all the stuff at the top except the huckle ... boxes for Nassau, Match Play and Quota,
// and any other games we have this for. The new tiles replace this now."
//   node qa/qa_v2112_no_live_now_for_my_round_no_status_banners.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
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
    const cat = { skins: [Object.assign({ mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P), 'Skins'], nassau: [Object.assign({}, nI, { instances: [nI] }), 'Nassau'], match: [Object.assign({}, mI, { instances: [mI] }), 'Match play'], stroke: [Object.assign({ buyin: 5, net: true, hcpPct: 100 }, P), 'Stroke prize pool'], banker: [Object.assign({ value: 2, net: true }, P), 'Banker'], wolf: [Object.assign({ value: 5 }, P), 'Wolf'], hammer: [Object.assign({ value: 2, net: true }, P), 'Hammer'], vegas: [Object.assign({ value: 1, net: true }, P), 'Vegas'], dvegas: [Object.assign({ value: 1, net: true }, P), 'Dynamic Vegas'], sixes: [Object.assign({ value: 2, net: true }, P), "6's"], splixSixes: [Object.assign({ mode: 'perpoint', net: false, value: 1, buyin: 0, payout: 'winner' }, P3), "Splix 6's"], niners: [Object.assign({ mode: 'perpoint', net: true, blitz: false, value: 1, buyin: 0, payout: 'winner' }, P3), 'Niners'], highLow: [Object.assign({ value: 2, net: true, teamA: A, teamB: B }, P), 'High & Low'], animals: [Object.assign({ value: 2 }, P), 'Animals'], marks: [Object.assign({ value: 1, net: true }, P), 'Marks'], hotPotato: [Object.assign({ value: 2, trigger: '3-putt', maxDoubles: 6 }, P), 'Hot Potato'], stableford: [Object.assign({ mode: 'perpoint', net: true, value: 1, buyin: 0, payout: 'winner' }, P), 'Stableford'], quota: [Object.assign({ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner' }, P), 'Quota'], teamQuota: [{ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, teamMode: '2man', teamA: A, teamB: B }, 'Team Quota'], teamMatch: [Object.assign({ value: 10, net: true, teamA: A, teamB: B }, P), 'Team match'], teamLowball: [Object.assign({ value: 5, net: true, teamA: A, teamB: B }, P), 'Team low ball'], ryderCup: [Object.assign({ value: 5, net: true, seg1: 'bestball', seg2: 'scramble', seg3: 'altshot', teamA: A, teamB: B }, P), 'Ryder Cup'], scramble: [{ value: 10, scoring: 'match', teamHcp: false, teamMode: '2man', teamA: A, teamB: B }, 'Scramble'], shamble: [{ balls: 1, net: true, hcpPct: 100, minDrives: 0, teamMode: '2man', value: 5, teamA: A, teamB: B }, 'Shamble'], comboScore: [{ net: true, teamMode: '2man', value: 5, teamA: A, teamB: B }, 'Combo Score'], umbrella: [Object.assign({ value: 1, net: true, teamA: A, teamB: B }, P), 'Umbrella'], p3greenie: [Object.assign({ value: 5, bfEnabled: true, bfValue: 5 }, P), 'Par 3 Greenie'], birdiePool: [Object.assign({ birdie: 10, eagle: 20, hio: 50, birdieBasis: 'gross' }, P), 'Birdie Bump'], lowNetPool: [Object.assign({ value: 5 }, P), 'Low Net Pool'], girPool: [Object.assign({ value: 5 }, P), 'GIR Pool'], puttsPool: [Object.assign({ value: 5 }, P), 'Fewest Putts Pool'], potofgold: [{ net: true, carry: true, base: 1 }, 'Pot of Gold'], longDrive: [Object.assign({ value: 5, hole: 13 }, P), 'Long Drive'], ctp: [Object.assign({ value: 5, holes: [4] }, P), 'Closest to Pin'], longPutt: [Object.assign({ value: 5 }, P), 'Long Putt'], junk: [Object.assign({ gir: 1, sandy: 1, barkie: 2, polie: 1, arnie: 1, chipin: 2, rolo: 1, snake: 1, snakeParticipants: ids, snakeParticipantNames: nms }, P), 'Junk'], bingoBangoBongo: [Object.assign({ value: 1 }, P), 'Bingo Bango Bongo'], elevens: [Object.assign({ value: 5, net: true, payout: 'winner' }, P), "11's"], teamElevens: [{ value: 1, net: true, teamMode: '2man', payout: 'winner', teamA: A, teamB: B }, "Team 11's"] };
    return { mk, cat };
  };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {} }, dark);
    await p.evaluate('window.__LIB = (' + LIB.toString() + ')();');
    // ============ A. the Score screen: no status box per game; the ones you act in stay ============
    const A = await p.evaluate(async () => { const { mk, cat } = window.__LIB; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const go = async (keys, flag) => { const g = mk(); keys.forEach(k => { g.games[k] = cat[k][0]; }); window._bgStatusBanners = !!flag; _bgGT.openScore = {}; state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        return { banners: [...document.querySelectorAll('#game-banners .turn-banner')].map(e => N(e.innerText).slice(0, 60)), tiles: [...document.querySelectorAll('#score-game-tiles .bg-gt-name')].map(e => N(e.textContent)), strip: !!document.querySelector('#units-strip, .units-strip, #money-strip') }; };
      const status = ['nassau', 'match', 'quota', 'stableford', 'splixSixes', 'bingoBangoBongo', 'teamQuota', 'teamMatch', 'teamLowball'];
      const out = { off: await go(status, false), on: await go(status, true), scr: await go(['scramble'], false), ryder: await go(['ryderCup'], false), act: await go(['wolf', 'banker', 'elevens', 'nassau'], false), pair: await go(['sixes'], false), vegas: await go(['vegas'], false), dv: await go(['dvegas'], false) };
      window._bgStatusBanners = false; return out; });
    const has = (list, rx) => list.some(t => rx.test(t));
    ok(!has(A.off.banners, /Nassau:|Match Play|Quota|Stableford|Splix|Split|Bingo|Team/i), 'A1 ' + tag + ' Nassau, Match play, Quota, Stableford, Split 6\'s, Bingo Bango Bongo, Team Quota, Team match / low ball: no status box at the top of the Score screen', A.off.banners);
    ok(has(A.off.banners, /Huckle/i), 'A2 ' + tag + ' the Huckle box is still there', A.off.banners);
    ok(['Nassau', 'Match play', 'Quota', 'Stableford', "Splix 6's", 'Bingo Bango Bongo', 'Team Quota', 'Team match', 'Team low ball'].every(nm => A.off.tiles.indexOf(nm) >= 0), 'A3 ' + tag + ' every one of those games has its tile in the Games section below', A.off.tiles);
    ok(!has(A.scr.banners, /Scramble/i) && !has(A.ryder.banners, /Ryder/i), 'A4 ' + tag + ' Scramble and Ryder Cup: no status box either', { scr: A.scr.banners, ryder: A.ryder.banners });
    ok(has(A.act.banners, /Wolf|Captain/i) && has(A.act.banners, /Bank/i) && has(A.act.banners, /Huckle/i), 'A5 ' + tag + ' the boxes you act in stay: Wolf / Captain pick, Banker, Huckle', A.act.banners);
    ok(!has(A.pair.banners, /6's/) && !has(A.vegas.banners, /Vegas/) && !has(A.dv.banners, /Vegas/), 'A6 ' + tag + ' 6\'s, Vegas and Dynamic Vegas: no box either since v2113 (this hole\'s teams are on their tiles)', { six: A.pair.banners, vegas: A.vegas.banners, dv: A.dv.banners });
    ok(has(A.on.banners, /Nassau/i) && has(A.on.banners, /Match Play/i) && has(A.on.banners, /Quota/i) && A.on.banners.length > A.off.banners.length + 4, 'A7 ' + tag + ' (the retired boxes still build when switched on, so nothing was lost)', { on: A.on.banners.length, off: A.off.banners.length });
    if (W === 390) { try { await p.evaluate(async () => { const { mk, cat } = window.__LIB; const g = mk(); ['nassau', 'match', 'quota'].forEach(k => { g.games[k] = cat[k][0]; }); state.game = g; state.currentHole = 13; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); window.scrollTo(0, 0); }); await p.screenshot({ path: '/tmp/v2112_score_top.png' }); } catch (e) {} }
    // ============ B. Home > Live now: friends' rounds only ============
    const B = await p.evaluate(async () => { const { mk, cat } = window.__LIB; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const mine = mk(); mine.code = 'MINE01'; mine.course = 'My Round GC'; mine.updatedAt = Date.now();
      const theirs = mk(); theirs.code = 'THEIR1'; theirs.course = 'Friends GC'; theirs.updatedAt = Date.now(); theirs.players.forEach((pl, i) => { pl.id = 'F' + i; }); theirs.scores = { F0: mine.scores.G, F1: mine.scores.S, F2: mine.scores.T, F3: mine.scores.L }; theirs.players[0].name = 'Kevin Wells'; theirs.players[0].firstName = 'Kevin'; theirs.players[0].lastName = 'Wells';
      let rows = [{ code: 'MINE01', data: mine, updated_at: new Date().toISOString() }, { code: 'THEIR1', data: theirs, updated_at: new Date().toISOString() }];
      const chain = { select() { return chain; }, not() { return chain; }, order() { return chain; }, limit() { return Promise.resolve({ data: rows }); } };
      supaReady = true; supa = { from: () => chain }; supaOnline = true; isSignedIn = () => true;
      friendNameSet = async () => new Set(['tyler oconnor', 'kevin wells', 'gregory jackson', 'steve miller'].map(x => normalizeNameSegment(x)));
      bgAmInRound = g => !!(g && g.code === 'MINE01'); try { _bgDropPrivateRounds = x => x; } catch (e) {} try { getSharedTombstones = async () => ({}); } catch (e) {} try { checkCrewRoundAlerts = () => {}; } catch (e) {}
      const rd = () => { const card = document.getElementById('home-livenow-card'); return { shown: card.style.display !== 'none', rows: [...document.querySelectorAll('#crew-live .crew-live-row')].map(r => [r.dataset.code, r.dataset.mine || '', N((r.querySelector('.crew-spectate-btn, .crew-join-btn') || { textContent: '' }).textContent)]), txt: N(document.getElementById('crew-live').innerText).slice(0, 120) }; };
      state._crewLiveFreshOnce = true; await renderCrewLive(); const both = rd();
      rows = [rows[0]]; await renderCrewLive(); const onlyMine = rd();
      // an old build's saved card that still holds my own round
      state._crewLiveFreshOnce = false; rows = []; const el = document.getElementById('crew-live'); const snapHtml = '<div class="crew-live-row" data-code="MINE01" data-mine="1"><button class="crew-join-btn">Join</button></div>'; let snapSeen = null;
      const _l = _bgHomeSnapLoad; _bgHomeSnapLoad = (k) => k === 'live2' ? snapHtml : _l(k); supa = { from: () => ({ select() { return this; }, not() { return this; }, order() { return this; }, limit() { snapSeen = rd(); return Promise.resolve({ data: [] }); } }) }; await renderCrewLive(); _bgHomeSnapLoad = _l;
      return { both, onlyMine, snapSeen }; });
    ok(B.both.shown && B.both.rows.length === 1 && B.both.rows[0][0] === 'THEIR1' && /Spectate/.test(B.both.rows[0][2]), 'B1 ' + tag + ' Live now lists my friend\'s round (Spectate) and NOT the round I am in', B.both);
    ok(!B.onlyMine.shown && B.onlyMine.rows.length === 0, 'B2 ' + tag + ' when the only live round is my own, the Live now card is not shown at all', B.onlyMine);
    ok(B.snapSeen && B.snapSeen.rows.length === 0 && !B.snapSeen.shown, 'B3 ' + tag + ' a card saved by an older build (my own round, Join) is not flashed on launch', B.snapSeen);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
