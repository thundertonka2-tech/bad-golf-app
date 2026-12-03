// qa/qa_v2113_hole_teams_on_tiles_stats_tiles.js -- real Chromium, phone widths, light and dark.
// Tyler 11/30 04:35 "yes to 1 and 2": (1) take the 6's / Vegas / Dynamic Vegas boxes off the top of the Score screen and
// put this hole's teams on their tiles; (2) the Putts & greens table on the Games sheet in the tile look.
//   node qa/qa_v2113_hole_teams_on_tiles_stats_tiles.js golf-app.html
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
    const A = await p.evaluate(async () => { const { mk, cat } = window.__LIB; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const paint = async () => { renderScoreEntry(); await new Promise(r => setTimeout(r, 1000)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); };
      const rd = (name) => { const c = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(c => N(c.querySelector('.bg-gt-name').textContent) === name); if (!c) return null; const cr = c.getBoundingClientRect(); const now = c.querySelector('.bg-gt-now'); return { open: c.classList.contains('bg-gt-open'), now: now ? N(now.textContent) : null, nowVis: !!now && now.getBoundingClientRect().height > 0, clip: [...c.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 1 || r.left < cr.left - 1); }).length, h: Math.round(c.querySelector('.bg-gt-row').getBoundingClientRect().height) }; };
      const banners = () => [...document.querySelectorAll('#game-banners .turn-banner')].map(e => N(e.innerText).slice(0, 70));
      const go = async (keys, hole, opt) => { const g = mk(); keys.forEach(k => { g.games[k] = cat[k][0]; }); if (opt && opt.fresh) Object.keys(g.scores).forEach(id => { g.scores[id] = g.scores[id].map(() => null); }); if (opt && opt.done) { Object.keys(g.scores).forEach(id => { g.scores[id] = g.scores[id].map((v, i) => v == null ? g.pars[i] + 1 : v); }); g.finishedAt = Date.now(); } window._bgStatusBanners = false; _bgGT.openScore = {}; state.game = g; state.currentHole = hole; state.viewOnlyMode = false; switchTab('score'); await paint(); return g; };
      const out = {};
      // 6's + quota (two games -> tiles closed): the teams still show on the closed tile
      let g = await go(['sixes', 'quota'], 13); out.six13 = rd("6's"); out.sixBanners = banners(); out.over = document.documentElement.scrollWidth > innerWidth;
      state.currentHole = 3; await paint(); out.six3 = rd("6's");
      state.currentHole = 8; await paint(); out.six8 = rd("6's");
      // what the retired box said for hole 8, for comparison
      window._bgStatusBanners = true; renderGameBanners(); out.oldBox8 = banners().find(t => /6's/.test(t)) || null; window._bgStatusBanners = false; renderGameBanners();
      out.quotaNow = (rd('Quota') || {}).now;
      // Dynamic Vegas: the pairing for the hole in play, from the engine
      g = await go(['dvegas'], 13); const dv = calcDynamicVegas(g); const t = dv.teamsByHole[12]; const f = id => displayFirst(g.players.find(p => p.id === id), g.players);
      out.dv = rd('Dynamic Vegas'); out.dvWant = 'Hole 13: ' + t[0].map(f).join(' & ') + ' vs ' + t[1].map(f).join(' & '); out.dvBanners = banners();
      // Vegas: the segment plan's teams
      g = await go(['vegas'], 13); const plan = vegasSegmentPlan(g, g.games.vegas, getParticipants(g, g.games.vegas)); let cur = 0; for (let s = 0; s < plan.length; s++) if (_bgPlayPos(g, 13) >= plan[s].start) cur = s;
      out.vg = rd('Vegas'); out.vgWant = 'Hole 13: ' + plan[cur].teamA.map(p => displayFirst(p, g.players)).join(' & ') + ' vs ' + plan[cur].teamB.map(p => displayFirst(p, g.players)).join(' & '); out.vgBanners = banners();
      // nothing scored yet, hole 1: the tile is there with the teams
      g = await go(['sixes'], 1, { fresh: true }); out.fresh = rd("6's"); out.freshN = document.querySelectorAll('#score-game-tiles .bg-gt-card').length;
      // a finished round: no "this hole" line
      g = await go(['sixes', 'quota'], 18, { done: true }); out.done = rd("6's");
      // GPS Card + leaderboard carry it too
      g = await go(['sixes', 'quota'], 13); const panel = document.getElementById('gps-scorecard-panel'); panel.style.display = 'block'; panel.classList.add('is-open'); await bgPaintGpsScorecard(); await new Promise(r => setTimeout(r, 500)); out.gps = [...document.querySelectorAll('#gps-game-tiles .bg-gt-now')].map(e => N(e.textContent)); panel.style.display = 'none'; panel.classList.remove('is-open');
      return out; });
    ok(A.six13 && A.six13.now === 'Hole 13: Gregory & Larry vs Steve & Tyler' && A.six13.nowVis && !A.six13.open, 'A1 ' + tag + ' 6\'s tile, hole 13 (third segment): the teams are on the header, visible with the tile closed', A.six13);
    ok(A.six3 && A.six3.now === 'Hole 3: Gregory & Steve vs Tyler & Larry' && A.six8 && A.six8.now === 'Hole 8: Gregory & Tyler vs Steve & Larry', 'A2 ' + tag + ' move to hole 3 or hole 8 and the teams follow the segment', { h3: A.six3 && A.six3.now, h8: A.six8 && A.six8.now });
    ok(A.oldBox8 && /Segment 2 of 3/.test(A.oldBox8), 'A3 ' + tag + ' (same segment the retired box reported for hole 8)', A.oldBox8);
    ok(!A.sixBanners.some(t => /6's/.test(t)) && !A.dvBanners.some(t => /Vegas/.test(t)) && !A.vgBanners.some(t => /Vegas/.test(t)), 'A4 ' + tag + ' no 6\'s / Vegas / Dynamic Vegas box at the top of the Score screen', { six: A.sixBanners, dv: A.dvBanners, vg: A.vgBanners });
    ok(A.dv && A.dv.now === A.dvWant && A.dv.nowVis, 'A5 ' + tag + ' Dynamic Vegas: this hole\'s pairing is the engine\'s', { now: A.dv && A.dv.now, want: A.dvWant });
    ok(A.vg && A.vg.now === A.vgWant && A.vg.nowVis, 'A6 ' + tag + ' Vegas: this hole\'s teams are the segment plan\'s', { now: A.vg && A.vg.now, want: A.vgWant });
    ok(A.fresh && /^Hole 1: Gregory & Steve vs Tyler & Larry$/.test(A.fresh.now || '') && A.freshN >= 1, 'A7 ' + tag + ' before a single score is in, the 6\'s tile is there with hole 1\'s teams', A.fresh);
    ok(A.done && A.done.now === null, 'A8 ' + tag + ' a finished round has no "this hole" line', A.done);
    ok(A.quotaNow == null && [A.six13, A.dv, A.vg, A.fresh].every(t => t && t.clip === 0 && t.h >= 56) && !A.over, 'A9 ' + tag + ' other games get no such line; nothing is cut off', { q: A.quotaNow, clips: [A.six13, A.dv, A.vg].map(t => t && t.clip) });
    ok(A.gps.length === 1 && /^Hole 13: /.test(A.gps[0]), 'A10 ' + tag + ' the GPS Card\'s 6\'s tile carries it too', A.gps);
    if (W === 390) { try { await p.evaluate(async () => { state.currentHole = 13; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); }); await p.locator('#score-games-section').screenshot({ path: '/tmp/v2113_sixes.png' }); } catch (e) {} }
    // ============ B. Putts & greens as tiles ============
    const B = await p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const rows = [{ name: 'Gregory Jackson', putts: 31, puttHoles: 18, girs: 7, girHoles: 18 }, { name: 'Christopher-Alexander Perkins-Montgomery', putts: 34, puttHoles: 18, girs: 11, girHoles: 18 }, { name: 'Tyler OConnor', putts: 0, puttHoles: 0, girs: 3, girHoles: 9 }];
      const host = document.createElement('div'); host.id = 'qa-stt'; host.style.cssText = 'padding:0 14px'; document.getElementById('panel-score').prepend(host); host.innerHTML = bgStatTableHtml(rows); window.scrollTo(0, 0); const hr = host.getBoundingClientRect();
      const t = [...host.querySelectorAll('.bg-stt-row')]; const o = { n: t.length, head: N(host.firstElementChild.textContent), rows: t.map(r => ({ nm: N(r.querySelector('.bg-stt-nm').textContent), av: r.querySelectorAll('.bg-gt-av').length, boxes: [...r.querySelectorAll('.bg-stt-box')].map(b => N(b.textContent)), radius: parseFloat(getComputedStyle(r).borderRadius), h: Math.round(r.getBoundingClientRect().height) })), clip: [...host.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > hr.right + 1 || r.left < hr.left - 1); }).length, over: document.documentElement.scrollWidth > innerWidth, only: N((() => { const d = document.createElement('div'); d.innerHTML = bgStatTableHtml([{ name: 'A B', putts: 30, puttHoles: 18, girs: 0, girHoles: 0 }]); return d.textContent; })()) };
      return o; });
    ok(B.n === 3 && /Putts & greens/.test(B.head) && B.rows.every(r => r.av === 1 && r.radius >= 12 && r.h >= 56 && r.boxes.length === 2), 'B1 ' + tag + ' Putts & greens: a rounded tile per player with his circle and a box per stat', B.rows);
    ok(B.rows[0].boxes.join('|') === 'Putts31|GIR7 of 18' && B.rows[2].boxes.join('|') === 'Putts—|GIR3 of 9', 'B2 ' + tag + ' same figures as before (31 putts, 7 of 18; a dash where nothing was tracked)', B.rows.map(r => r.boxes));
    ok(B.clip === 0 && !B.over, 'B3 ' + tag + ' a very long name wraps; nothing runs off the side', { clip: B.clip, over: B.over });
    ok(/Putts/.test(B.only) && !/GIR/.test(B.only), 'B4 ' + tag + ' putts-only rounds show only the Putts box', B.only);
    if (W === 390) { try { await p.locator('#qa-stt').screenshot({ path: '/tmp/v2113_stats.png' }); } catch (e) {} }
    await p.evaluate(() => { const e = document.getElementById('qa-stt'); if (e) e.remove(); });
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
