// Shared library for the v2179 overnight games QA: a seeded round builder + every game's config.
// Loaded into the page with page.evaluate('window.__G = (' + LIB.toString() + ')();')
module.exports = function LIB() {
  let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const setSeed = s => { seed = s >>> 0 || 1; };
  const PARS18 = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS18 = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
  const NAMES = [['Gregory','Jackson'],['Steve','Miller'],['Tyler','OConnor'],['Larry','Perkins'],['Kevin','Wells'],['Hoon','Lee']];
  // o: { n, holes(9|18), thru, finished, hcps[], tie, pickup, leaver, diffTee, seed }
  function mk(o) {
    o = o || {}; setSeed(o.seed || 7); const n = o.n || 4, H = o.holes || 18; const thru = o.finished ? H : Math.min(o.thru != null ? o.thru : 12, H);
    const pars = PARS18.slice(0, H), sis = H === 9 ? [5,6,2,8,7,1,4,9,3] : SIS18.slice();
    const hc = o.hcps || [5, 4, 0, 9, -2].slice(0, n).concat([12, 3]).slice(0, n);
    const players = []; for (let i = 0; i < n; i++) { const a = NAMES[i]; players.push({ id: 'P' + i, name: a[0] + ' ' + a[1], firstName: a[0], lastName: a[1], hcp: hc[i], rawHcp: hc[i], baseHcp: hc[i], teeLabel: (o.diffTee && i === n - 1) ? 'White' : 'Blue' }); }
    const ids = players.map(p => p.id);
    const scores = {}; players.forEach((p, i) => { scores[p.id] = new Array(18).fill(null); for (let h = 0; h < thru; h++) { let d = Math.floor(rnd() * 4) - 1; if (rnd() < 0.08) d = -1; if (rnd() < 0.05) d = 3; scores[p.id][h] = o.tie ? pars[h] + (h % 3 === 0 ? 1 : 0) : Math.max(1, pars[h] + d); } });
    const tees = [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }]; if (o.diffTee) tees.push({ label: 'White', rating: 69.8, slope: 119, yards: 6012 });
    const g = { code: 'Q' + Math.floor(rnd() * 1e6), players, scores, pars, sis, holes: H === 9 ? 9 : undefined, tees, hcpRules: { pct: 100, basis: 'full', holes: H }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 7200000, updatedAt: Date.now(), games: {}, trackPutts: true, trackGirs: true };
    if (o.finished) g.finishedAt = Date.now();
    if (o.diffTee) { const wp = pars.slice(); wp[1] = 5; if (H === 18) wp[10] = 5; const ws = sis.slice().reverse(); g.teePars = { White: wp.concat(new Array(18 - wp.length).fill(null)).slice(0, H) }; g.teeSis = { White: ws }; }   // the last player plays a tee with its own pars + stroke index
    g.puttsData = {}; g.girData = {}; ids.forEach((id, k) => { g.puttsData[id] = new Array(18).fill(null); g.girData[id] = new Array(18).fill(null); for (let h = 0; h < thru; h++) { g.puttsData[id][h] = o.tie ? 2 : 1 + Math.floor(rnd() * 3); g.girData[id][h] = o.tie ? 1 : (rnd() < 0.4 ? 1 : 0); } });
    g.bankerData = { holes: {}, picks: {} }; for (let h = 0; h < H; h++) g.bankerData.picks[h] = ids[h % n];
    g.wolfData = { holes: {} }; for (let h = 1; h <= thru; h++) { const cap = ids[(h - 1) % n]; const r = rnd(); g.wolfData.holes[h] = r < 0.2 ? { choice: 'lone' } : (r < 0.3 ? { choice: 'blind' } : { choice: 'partner', partnerId: ids[(h) % n] }); }
    g.p3greenieData = {}; pars.forEach((pp, i) => { if (pp === 3 && i < thru) g.p3greenieData[i + 1] = { winners: [ids[i % n]], threePutts: [] }; });
    g.junkData = {}; [3, 5, 11].filter(h => h <= thru).forEach((h, i) => { g.junkData[h] = { gir: [ids[i % n]], sandy: [ids[(i + 1) % n]] }; });
    g.bbbData = {}; for (let h = 1; h <= thru; h++) g.bbbData[h] = { bingo: ids[h % n], bango: ids[(h + 1) % n], bongo: ids[(h + 2) % n] };
    g.potatoData = {}; if (thru >= 3) g.potatoData[3] = { holder: [ids[0]] }; if (thru >= 7) g.potatoData[7] = { holder: [ids[1 % n]] };
    g.scrambleData = {}; for (let h = 1; h <= thru; h++) g.scrambleData[h] = { teamA: pars[h - 1] + (h % 2 ? 0 : -1), teamB: pars[h - 1] + (h % 3 ? 0 : 1) };
    g.ryderCupData = {}; for (let h = 1; h <= thru; h++) g.ryderCupData[h] = { teamA: pars[h - 1], teamB: pars[h - 1] + (h % 2) };
    g.ctpData = {}; const p3 = pars.map((p, i) => p === 3 ? i + 1 : 0).filter(x => x && x <= thru); if (p3[0]) g.ctpData[String(p3[0])] = { pid: ids[1 % n], ft: 9, in: 3 };
    if (thru >= 5) g.longPuttData = { pid: ids[2 % n], ft: 24, in: 0 }; if (thru >= 3) g.longDriveData = { pid: ids[0] }; g.huckleData = { huckles: [] };
    g.marksData = {}; for (let h = 1; h <= thru; h++) if (h % 4 === 1) g.marksData[h] = { [ids[h % n]]: ['sandy'] };
    g.hammerData = { holes: {} };
    if (o.leaver) { const L = ids[n - 1], at = Math.min(6, thru); g.leftRound = { byId: { [L]: at } }; for (let h = at; h < 18; h++) scores[L][h] = null; }
    if (o.pickup) { const P = ids[0]; const h = Math.min(4, thru - 1); if (h >= 0) { const v = pars[h] + 2 + (P === 'P0' ? 1 : 0); scores[P][h] = v; g.pickedUp = { [P]: { [h]: { v, at: Date.now() } } }; } }
    return g;
  }
  // Every game in the catalogue, configured for a round's players (as the setup screen writes it)
  function cat(g, zero) {
    const ids = g.players.map(p => p.id), nms = g.players.map(p => p.name), n = ids.length; const P = { participants: ids, participantNames: nms };
    const half = Math.floor(n / 2), A = ids.slice(0, half), B = ids.slice(half, half * 2), P3 = { participants: ids.slice(0, Math.min(3, n)), participantNames: nms.slice(0, Math.min(3, n)) };
    const v = x => zero ? 0 : x;
    const nI = Object.assign({ value: v(10), net: true, format: n === 2 ? 'match' : 'stroke', segments: 'fbo', pair: nms.slice(), allowHuckle: true }, P);
    const mI = { value: v(20), net: true, pair: [nms[0], nms[1]], participants: [ids[0], ids[1]], participantNames: [nms[0], nms[1]] };
    const C = {
      skins: Object.assign({ mode: 'perskin', value: v(5), buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P),
      nassau: Object.assign({}, nI, { instances: [nI] }),
      match: Object.assign({}, mI, { instances: [mI] }),
      stroke: Object.assign({ buyin: v(5), net: true, hcpPct: 100 }, P),
      banker: Object.assign({ value: v(2), net: true, mode: 'rotation', loserStart: 16, birdieDouble: 'anyone', birdieMag: 'double', birdieBasis: 'gross', order: 'setup', autoPress: false, autoPressDown: 2, defaultBet: v(2), par3TriplePress: false }, P),
      wolf: Object.assign({ value: v(5), net: true, pay: 'man' }, P),
      hammer: Object.assign({ value: v(2), net: true, carry: false, mode: (n === 2 || n === 4) ? 'team' : 'individual' }, P),
      vegas: Object.assign({ value: v(1), net: true, birdieBasis: 'gross', rotate: 'rotate' }, P),
      dvegas: Object.assign({ value: v(1), net: true, birdieBasis: 'gross' }, P),
      sixes: Object.assign({ value: v(2), net: true }, P),
      splixSixes: Object.assign({ mode: 'perpoint', net: false, value: v(1), buyin: 0, payout: 'winner' }, P3),
      niners: Object.assign({ mode: 'perpoint', net: true, blitz: false, value: v(1), buyin: 0, payout: 'winner' }, P3),
      highLow: Object.assign({ value: v(2), net: true, teamA: A, teamB: B }, P),
      animals: Object.assign({ value: v(2) }, P),
      marks: Object.assign({ value: v(1), net: true }, P),
      hotPotato: Object.assign({ value: v(2), trigger: '3-putt', maxDoubles: 6 }, P),
      stableford: Object.assign({ mode: 'perpoint', net: true, value: v(1), buyin: 0, payout: 'winner' }, P),
      quota: Object.assign({ mode: 'perpoint', net: true, basis: 'auto', value: v(1), buyin: 0, payout: 'winner' }, P),
      teamQuota: { mode: 'perpoint', net: true, basis: 'auto', value: v(1), buyin: 0, teamMode: '2man', teamA: A, teamB: B },
      teamMatch: Object.assign({ value: v(10), net: true, teamA: A, teamB: B }, P),
      teamLowball: Object.assign({ value: v(5), net: true, teamA: A, teamB: B }, P),
      ryderCup: Object.assign({ value: v(5), net: true, seg1: 'bestball', seg2: 'scramble', seg3: 'altshot', teamA: A, teamB: B }, P),
      scramble: { value: v(10), scoring: 'match', teamHcp: false, teamMode: '2man', teamA: A, teamB: B },
      shamble: { balls: 1, net: true, hcpPct: 100, minDrives: 0, teamMode: '2man', value: v(5), teamA: A, teamB: B },
      comboScore: { net: true, teamMode: '2man', value: v(5), teamA: A, teamB: B },
      umbrella: Object.assign({ value: v(1), net: true, teamA: A, teamB: B }, P),
      p3greenie: Object.assign({ value: v(5), bfEnabled: true, bfValue: v(5) }, P),
      birdiePool: Object.assign({ birdie: v(10), eagle: v(20), hio: v(50), birdieBasis: 'gross' }, P),
      lowNetPool: Object.assign({ value: v(5) }, P),
      girPool: Object.assign({ value: v(5) }, P),
      puttsPool: Object.assign({ value: v(5) }, P),
      potofgold: { net: true, carry: true, base: v(1), potMode: 'split' },
      longDrive: Object.assign({ value: v(5), hole: 13 }, P),
      ctp: Object.assign({ value: v(5), holes: [g.pars.findIndex(p => p === 3) + 1] }, P),
      longPutt: Object.assign({ value: v(5) }, P),
      junk: Object.assign({ gir: v(1), sandy: v(1), barkie: v(2), polie: v(1), arnie: v(1), chipin: v(2), rolo: v(1), snake: v(1), snakeParticipants: ids, snakeParticipantNames: nms }, P),
      bingoBangoBongo: Object.assign({ value: v(1) }, P),
      elevens: Object.assign({ value: v(5), net: true, payout: 'winner' }, P),
      teamElevens: { value: v(1), net: true, teamMode: '2man', payout: 'winner', teamA: A, teamB: B }
    };
    return C;
  }
  // Invariants for one engine run. Returns [] or a list of problems.
  function check(g, label, opts) {
    opts = opts || {}; const bad = []; let ag;
    try { ag = computeAllGameMoney(g); } catch (e) { return { bad: [label + ' THREW ' + String(e && e.stack || e).slice(0, 300)], ag: null }; }
    const ids = g.players.map(p => p.id);
    const fin = x => typeof x === 'number' && isFinite(x);
    let sum = 0; ids.forEach(id => { const v = ag.combined[id]; if (!fin(v)) bad.push(label + ' combined[' + id + ']=' + v); else sum += v; });
    Object.keys(ag.combined).forEach(k => { if (ids.indexOf(k) < 0 && Math.abs(ag.combined[k]) > 0.001) bad.push(label + ' combined has a non-player key ' + k + '=' + ag.combined[k]); });
    if (Math.abs(sum) > 0.011 && !opts.notZeroSum) bad.push(label + ' NOT ZERO-SUM combined sum=' + sum.toFixed(3) + ' ' + JSON.stringify(ag.byGame.map(b => [b.key, Object.values(b.money).reduce((a, x) => a + x, 0).toFixed(2)])));
    ag.byGame.forEach(b => { const s = ids.reduce((a, id) => a + (b.money[id] || 0), 0); if (Math.abs(s) > 0.011 && !opts.notZeroSum) bad.push(label + ' byGame ' + b.key + ' not zero-sum: ' + s.toFixed(3) + ' ' + JSON.stringify(b.money)); if (b.calcError && !b.dropped) bad.push(label + ' byGame ' + b.key + ' calcError ' + b.label); });
    ids.forEach(id => { const s = ag.byGame.reduce((a, b) => a + (b.money[id] || 0), 0); if (Math.abs(s - (ag.combined[id] || 0)) > 0.011) bad.push(label + ' byGame does not add to combined for ' + id + ': ' + s + ' vs ' + ag.combined[id]); });
    // results objects: no NaN/undefined/Infinity anywhere (deep scan, numbers only)
    const scan = (o, path, depth) => { if (depth > 6 || o == null) return; if (typeof o === 'number') { if (!isFinite(o)) bad.push(label + ' result ' + path + '=' + o); return; } if (typeof o === 'string') { if (/\bNaN\b|undefined|Infinity/.test(o)) bad.push(label + ' result text ' + path + '="' + o.slice(0, 120) + '"'); return; } if (typeof o === 'object') { if (Array.isArray(o)) o.forEach((x, i) => scan(x, path + '[' + i + ']', depth + 1)); else Object.keys(o).forEach(k => { if (k === 'cfg' || k === 'config') return; scan(o[k], path + '.' + k, depth + 1); }); } };
    Object.keys(ag.results).forEach(k => { if (ag.results[k]) scan(ag.results[k], k, 0); });
    // settle-up pays exactly the combined amounts (to whole units)
    try { const pays = calculateSettlements(ag.combined, g.players); const net = {}; ids.forEach(id => net[id] = 0); pays.forEach(p => { if (!fin(p.amount) || p.amount <= 0) bad.push(label + ' settle payment bad ' + JSON.stringify(p)); net[p.fromId] -= p.amount; net[p.toId] += p.amount; });
      const nets = bgSettleNets(ag.combined, g.players); ids.forEach(id => { if (Math.abs((nets[id] || 0) - net[id]) > 0.001) bad.push(label + ' settle-up pays ' + id + ' ' + net[id] + ' but net is ' + nets[id] + ' (combined ' + (ag.combined[id] || 0).toFixed(2) + ')'); if (Math.abs((nets[id] || 0) - (ag.combined[id] || 0)) > 1.0) bad.push(label + ' settle net off by >1 for ' + id + ': ' + nets[id] + ' vs ' + ag.combined[id]); });
      const z = ids.reduce((a, id) => a + (nets[id] || 0), 0); if (z !== 0 && !opts.notZeroSum) bad.push(label + ' settle nets not zero-sum ' + z);
    } catch (e) { bad.push(label + ' settle threw ' + e); }
    return { bad, ag };
  }
  return { mk, cat, check, rnd, setSeed, PARS18 };
};
