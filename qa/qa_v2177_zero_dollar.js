// qa/qa_v2177_zero_dollar.js -- Tyler 12/02: "make sure that any game we have can be played for zero dollars. We should never
// force a bet. Then make sure we support zero dollar bets across the app without any issues."
// Every game in the catalogue, every money field set to 0: the engine settles $0 (no NaN), the tile shows, Board + settle-up clean.
//   node qa/qa_v2177_zero_dollar.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1500) : '')); };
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
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate(() => { saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {} });
  await p.evaluate('window.__LIB = (' + LIB.toString() + ')();');
  const R = await p.evaluate(async () => {
    const { mk, cat } = window.__LIB; const out = {};
    const MONEY = /^(value|buyin|birdie|eagle|hio|bfValue|base|gir|sandy|barkie|polie|arnie|chipin|rolo|snake|defaultBet|minBet|maxBet|perHole|perPoint|pot|amount|bonus|press|ante)$/;
    const zero = o => { if (Array.isArray(o)) { o.forEach(zero); return o; } if (o && typeof o === 'object') { for (const k in o) { if (typeof o[k] === 'number' && MONEY.test(k)) o[k] = 0; else if (o[k] && typeof o[k] === 'object') zero(o[k]); } } return o; };
    const bad = s => /NaN|undefined|Infinity|\$-|null/.test(s);
    for (const k of Object.keys(cat)) {
      const r = { };
      try {
        const g = mk(); g.games[k] = zero(JSON.parse(JSON.stringify(cat[k][0]))); _bgGT.openScore = {};
        const ag = computeAllGameMoney(g);
        const tot = ag.money || ag.totals || {};
        r.nonZero = Object.keys(tot).filter(id => Math.abs(Number(tot[id]) || 0) > 0.004 || !isFinite(Number(tot[id]))).map(id => id + ':' + tot[id]);
        r.byGame = (ag.byGame || []).filter(x => Object.values(x.money || {}).some(v => Math.abs(Number(v) || 0) > 0.004 || !isFinite(Number(v)))).map(x => x.key + ' ' + JSON.stringify(x.money));
        state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(res => setTimeout(res, 700));
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        const cards = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')];
        const hit = cards.find(c => c.querySelector('.bg-gt-name').textContent.trim() === cat[k][1]);
        if (hit && !hit.classList.contains('bg-gt-open')) { hit.querySelector('.bg-gt-row').click(); await new Promise(res => setTimeout(res, 100)); }
        r.tile = !!hit;
        const tt = (document.getElementById('score-games-section') || {}).innerText || '';
        r.scoreBad = bad(tt) ? tt.replace(/\s+/g, ' ').slice(0, 300) : '';
        switchTab('board'); try { renderBoard(); } catch (e) { r.boardErr = String(e); } await new Promise(res => setTimeout(res, 500)); try { bgGtPaint(true); } catch (e) {}
        const bt = (document.getElementById('tab-board') || document.body).innerText || '';
        r.boardBad = bad(bt) ? (bt.match(/.{0,60}(NaN|undefined|Infinity|\$-|null).{0,40}/) || [''])[0] : '';
        const su = document.getElementById('settle-up-card');
        r.settle = su && su.offsetParent ? su.innerText.replace(/\s+/g, ' ').slice(0, 200) : '';
      } catch (e) { r.err = String(e).slice(0, 200); }
      out[k] = r;
    }
    return out;
  });
  for (const k of Object.keys(R)) {
    const r = R[k];
    ok(!r.err, k + ' $0: no crash', r.err);
    ok(!r.nonZero || !r.nonZero.length, k + ' $0: everyone settles at $0', r.nonZero);
    ok(!r.byGame || !r.byGame.length, k + ' $0: no game moves money', r.byGame);
    ok(r.tile, k + ' $0: its tile still shows on the Score screen');
    ok(!r.scoreBad, k + ' $0: Score games text clean', r.scoreBad);
    ok(!r.boardBad && !r.boardErr, k + ' $0: Board text clean', [r.boardBad, r.boardErr]);
    ok(!/owes|pays|→/.test(r.settle || ''), k + ' $0: settle-up has no payments', r.settle);
  }
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log(fails.length ? 'FAIL ' + fails.length + '/' + n + '\n' + fails.join('\n') : 'PASS ' + n + '/' + n); process.exit(fails.length ? 1 : 0);
})();
