// qa/qa_v2179_speed_lib.js -- shared page-side fixtures for the qa_v2179_speed_* tests (round builders, in-page measurer).
// Required by the speed tests; running it directly just prints PASS.
// Page-side fixture builders for the speed lab. Evaluated inside the app page.
// window.__FX.round4()  -> a 4-player round, 8 games, 12 holes scored
// window.__FX.loadEvent(EV, code, me) -> wire stubs for a tournament fixture, returns state.game
// window.__FX.bigEvent(nPlayers, nGroups, nCross) -> {T, rows}
module.exports = function () {
  const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
  const FX = {};
  FX.round4 = function (holes) {
    holes = holes == null ? 12 : holes;
    const full = { G: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], S: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], T: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], L: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
    const players = [['G','Gregory','Jackson',5],['S','Steve','Miller',4],['T','Tyler','OConnor',4],['L','Larry','Perkins',9]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
    const ids = players.map(x => x.id), nms = players.map(x => x.name);
    const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < holes ? v : null); });
    const g = { code: 'SPD' + Math.floor(Math.random() * 1e5), players, scores, pars: PARS.slice(), sis: SIS.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 7200000, updatedAt: Date.now(), games: {}, trackPutts: true, trackGirs: true };
    g.puttsData = {}; g.girData = {}; ids.forEach((id, k) => { g.puttsData[id] = PARS.map((v, i) => i < holes ? 1 + ((i + k) % 3) : null); g.girData[id] = PARS.map((v, i) => i < holes ? ((i + k) % 2) : null); });
    g.wolfData = { holes: {} }; for (let h = 1; h <= holes; h++) { const cap = ids[(h - 1) % 4]; g.wolfData.holes[h] = (h % 4 === 0) ? { choice: 'lone' } : { choice: 'partner', partnerId: ids.find(x => x !== cap) }; }
    g.junkData = {}; [3, 5, 11].forEach((h, i) => { g.junkData[h] = { gir: [ids[i % 4]], sandy: [ids[(i + 1) % 4]] }; });
    g.ctpData = { '4': { pid: ids[1], ft: 9, in: 3 } };
    const P = { participants: ids, participantNames: nms };
    const nI = Object.assign({ value: 10, net: true, format: 'stroke', segments: 'fbo', pair: nms, allowHuckle: true }, P);
    g.games = {
      skins: Object.assign({ mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P),
      nassau: Object.assign({}, nI, { instances: [nI] }),
      wolf: Object.assign({ value: 5 }, P),
      vegas: Object.assign({ value: 1, net: true, teamA: ids.slice(0, 2), teamB: ids.slice(2) }, P),
      stroke: Object.assign({ buyin: 5, net: true, hcpPct: 100 }, P),
      quota: Object.assign({ mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner' }, P),
      ctp: Object.assign({ value: 5, holes: [4] }, P),
      junk: Object.assign({ gir: 1, sandy: 1, barkie: 2, polie: 1, arnie: 1, chipin: 2, rolo: 1, snake: 1, snakeParticipants: ids, snakeParticipantNames: nms }, P)
    };
    return g;
  };
  FX.stub = function (me) {
    saveGame = async () => true; gpsResolveMyId = () => me;
    try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
    try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
    try { _t2FetchFieldSkinMap = async () => ({}); } catch (e) {}
    try { loadTourneyScores = async () => []; } catch (e) {}
  };
  FX.wireEvent = function (T, rows, me) {
    t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => (T._tps || []);
    loadTourneyRawRounds = async () => rows; loadGame = async c => { const r = rows.find(r => r.code === c); return r ? r.data : null; };
    FX.stub(me);
    window._t2CrossGps = { tid: T.id, at: Date.now(), t: T, rows: rows };
  };
  FX.loadFixture = function (EV, code, me) {
    const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
    const rows = EV.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at }));
    rows.forEach(r => { delete r.data.finishedAt; });
    FX.wireEvent(T, rows, me);
    return { T, rows, g: rows.find(r => r.code === code).data };
  };
  // 24 players, 6 groups of 4, field Quota pool + CTP, each group with skins + nassau + a h2h quota, many cross bets
  FX.bigEvent = function (nP, nG, nX) {
    nP = nP || 24; nG = nG || 6; nX = nX || 30;
    const TID = '00000000-0000-4000-8000-00000000b1g0';
    const first = ['Tyler','Kevin','Larry','Steve','Gregory','Britt','Tommy','Michael','Rolo','Paul','Heath','Tim','Robert','Hoon','Rambo','Chris','Frank','Dave','Matt','Josh','Ryan','Sam','Nick','Ben','Joe','Dan','Jim','Bob'];
    const last = ['OConnor','Wells','Perkins','Miller','Jackson','Hogland','Hall','Smith','Castillo','Husebo','Stanley','Payne','Homan','Kim','Jones','Brown','Davis','Lee','Clark','Lewis','Young','King','Scott','Green','Adams','Baker','Hill','Ward'];
    const names = []; for (let i = 0; i < nP; i++) names.push(first[i % first.length] + ' ' + last[(i * 7) % last.length] + (i >= first.length ? i : ''));
    const per = Math.ceil(nP / nG); const rows = [];
    for (let gi = 0; gi < nG; gi++) {
      const code = 'BIG' + (gi + 1); const list = names.slice(gi * per, gi * per + per); if (!list.length) continue;
      const players = list.map((n, i) => ({ id: 'g' + (gi + 1) + String.fromCharCode(97 + i), name: n, hcp: (gi * 3 + i * 5) % 25, teeLabel: 'Blue' }));
      const scores = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => h < 12 ? par + ((h * 7 + i * 3 + gi) % 4) - 1 : null); });
      const ids = players.map(p => p.id), nms = players.map(p => p.name);
      const games = {
        ctp: { holes: [4, 8, 12, 17], value: 5, fieldOnly: true, fieldNames: names.slice(), participants: ids, participantNames: nms },
        quota: { net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020', _t2field: true, fieldNames: names.slice(), participants: ids, participantNames: nms, _t2fieldCount: nP }
      };
      const groupGames = {
        skins: { mode: 'perskin', value: 2, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids, participantNames: nms },
        nassau: { value: 5, net: true, format: 'stroke', segments: 'fbo', pair: nms, participants: ids, participantNames: nms, instances: [{ value: 5, net: true, format: 'stroke', segments: 'fbo', pair: nms, participants: ids, participantNames: nms }] },
        quota: { net: true, mode: 'perpoint', basis: 'auto', buyin: 0, value: 1, payout: 'winner', participants: ids.slice(0, 2), participantNames: nms.slice(0, 2) }
      };
      const ctpData = { '4': { pid: ids[gi % ids.length], ft: 5 + gi, in: 3 }, '8': { pid: ids[(gi + 1) % ids.length], ft: 12 + gi, in: 0 } };
      rows.push({ code, updated_at: new Date().toISOString(), data: { code, pars: PARS.slice(), sis: SIS.slice(), course: 'QA Big', courseId: 'qa-big', hcpRules: { pct: 100, set: true, basis: 'full', holes: 18 }, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }],
        t2: { day: 1, name: 'QA Big Event', group: gi + 1, format: 'stroke', dayGameKeys: ['ctp', 'quota'], tournamentId: TID }, players, scores, ctpData, games, groupGames, createdAt: Date.now() - 3 * 3600e3, updatedAt: Date.now() } });
    }
    const kinds = ['match', 'stroke', 'nassau', 'quota']; const xb = {};
    for (let i = 0; i < nX; i++) { const a = names[(i * 5) % nP], b = names[(i * 11 + 3) % nP]; if (a === b) continue; const k = kinds[i % 4];
      const nm = k === 'quota' ? [a, b, names[(i * 13 + 7) % nP]].filter((x, j, arr) => arr.indexOf(x) === j) : [a, b];
      xb['xb' + i] = { by: a, net: i % 2 === 0, per: false, kind: k, names: nm, value: 5 + i % 4 * 5, format: k === 'match' ? 'match' : 'stroke', savedAt: i + 1, segments: k === 'nassau' ? 'fbo' : 'o' }; }
    // make sure the viewer (g1a) is in a handful of cross bets
    for (let i = 0; i < 4; i++) xb['me' + i] = { by: names[0], net: true, per: false, kind: kinds[i], names: kinds[i] === 'quota' ? [names[0], names[5 + i], names[9 + i]] : [names[0], names[5 + i]], value: 10, format: kinds[i] === 'match' ? 'match' : 'stroke', savedAt: 100 + i, segments: kinds[i] === 'nassau' ? 'fbo' : 'o' };
    const settings = { type: 'oneday', dayGames: { 1: { ctp: { holes: [4, 8, 12, 17], value: 5, participantNames: names.slice() }, quota: { net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020', participantNames: names.slice() } } },
      hcpRules: { pct: 100, set: true, basis: 'full' }, startDate: '2026-12-02', crossBets: { 1: xb }, groupGames: {} };
    rows.forEach((r, i) => { settings.groupGames['g' + (i + 1)] = JSON.parse(JSON.stringify(r.data.groupGames)); });
    const T = { id: TID, name: 'QA Big Event', num_days: 1, status: 'active', settings, commissioner_id: 'u0' };
    T._tps = rows.flatMap(r => r.data.players.map(pl => ({ id: 'tp-' + pl.id, tournament_id: TID, user_id: null, display_name: pl.name, handicap: pl.hcp, team: 'A' })));
    FX.wireEvent(T, rows, 'g1a');
    return { T, rows, g: rows[0].data };
  };
  // the in-page measurer: wall time from the action until the page is quiet (no DOM mutation, no long task) for `quiet` ms
  FX.initPerf = function () {
    if (window.__P) return; const P = window.__P = { lt: [], lastMut: 0, muts: 0 };
    try { new PerformanceObserver(l => l.getEntries().forEach(e => P.lt.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
    new MutationObserver(r => { P.muts += r.length; P.lastMut = performance.now(); }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    window.addEventListener('error', e => { (P.errs = P.errs || []).push(String(e.message).slice(0, 200)); });
  };
  FX.measure = async function (fn, quiet, cap) {
    quiet = quiet || 400; cap = cap || 8000; const P = window.__P; const t0 = performance.now(); const lt0 = P.lt.length, m0 = P.muts; let err = null;
    try { await fn(); } catch (e) { err = String(e && e.message || e).slice(0, 200); }
    const tSync = performance.now(); let capped = false;
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
    while (true) {
      await new Promise(r => setTimeout(r, 50)); const now = performance.now();
      const lts = P.lt.slice(lt0); const ltEnd = lts.reduce((m, x) => Math.max(m, x[0] + x[1]), 0);
      const act = Math.max(P.lastMut, ltEnd, tSync); if (now - act > quiet) break; if (now - t0 > cap) { capped = true; break; }
    }
    const lts = P.lt.slice(lt0).filter(x => x[0] + x[1] >= t0); const ltEnd = lts.reduce((m, x) => Math.max(m, x[0] + x[1]), 0);
    const settle = Math.max(P.lastMut > t0 ? P.lastMut : tSync, ltEnd, tSync) - t0;
    return { sync: Math.round(tSync - t0), settle: Math.round(settle), lt: lts.length, ltMax: Math.round(lts.reduce((m, x) => Math.max(m, x[1]), 0)), tbt: Math.round(lts.reduce((s, x) => s + Math.max(0, x[1] - 50), 0)), muts: P.muts - m0, capped, err };
  };
  // count calls + total time of named global functions (wrapper) -- for the "who runs how often" view
  FX.wrap = function (names) {
    const C = window.__C = window.__C || {};
    names.forEach(n => { try { const f = window[n]; if (typeof f !== 'function' || f.__w) return; const w = function () { const c = C[n] || (C[n] = { n: 0, ms: 0 }); c.n++; const t = performance.now(); try { return f.apply(this, arguments); } finally { c.ms += performance.now() - t; } }; w.__w = 1; window[n] = w; } catch (e) {} });
  };
  FX.counts = function (reset) { const C = window.__C || {}; const o = {}; Object.keys(C).forEach(k => { if (C[k].n) o[k] = [C[k].n, Math.round(C[k].ms)]; }); if (reset) Object.keys(C).forEach(k => { C[k].n = 0; C[k].ms = 0; }); return o; };
  window.__FX = FX;
};
if (require.main === module) console.log('PASS  qa_v2179_speed_lib (library for the qa_v2179_speed_* tests)');
