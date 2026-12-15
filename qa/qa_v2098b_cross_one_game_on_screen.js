// qa/qa_v2098b_cross_one_game_on_screen.js (fixture from qa_v2096) -- a 3-way Quota and a 4-way 0-unit Stroke play game on the real payouts, results sheet and Cross bets screen.
// was: qa_v2096_results_sheet_own_group_and_cross_bets.js -- real Chromium, phone size.
// Tyler (Kerbo Saturday 11/28, results sheet): "Why doesn't this list the group games we had with Larry, me, Steve and
// Gregory? ... I see Nassau from Kevin's group but nothing for my group and nothing for the cross bets."
// The event half of a round's results sheet now lists, in the same one-row-per-game table: the event's pools, the cross
// bets, THIS card's group games, then the other groups' games.
//   node qa/qa_v2096_results_sheet_own_group_and_cross_bets.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const setup = await p.evaluate(async () => {
    ['auth-modal', 'new-round-confirm-modal'].forEach(id => { const m = document.getElementById(id); if (m) m.style.display = 'none'; });
    const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const TID = '00000000-0000-4000-8000-000000002096';
    const mkRound = (code, grp, list, D) => { const players = list.map((x, i) => ({ id: 't2p' + i + '-' + code, name: x[0], firstName: x[0].split(' ')[0], lastName: x[0].split(' ')[1], hcp: x[1], rawHcp: x[1], baseHcp: x[1], teeLabel: 'Blue', t2pid: 'tp-' + code + '-' + i }));
      const scores = {}, putts = {}, gir = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => par + D[i][h]); putts[pl.id] = PARS.map(() => 2); gir[pl.id] = PARS.map((par, h) => (scores[pl.id][h] - 2) <= par - 2 ? true : null); });
      return { code, players, scores, puttsData: putts, girData: gir, pars: PARS, sis: SIS, course: 'QA', courseId: 'qa', tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, set: true, basis: 'full', hcp18: true, holes: 18 }, trackPutts: true, trackGirs: true,
        t2: { day: 1, name: 'QA Kerbo', dayId: 'd1', group: grp, format: 'stroke', groupId: 'g' + grp, managerIds: [], dayGameKeys: ['ctp', 'longPutt'], tournamentId: TID }, createdAt: Date.now() - 5 * 3600e3, finishedAt: Date.now() - 600e3,
        games: { ctp: { mode: 'pool', holes: [17], value: 1, fieldOnly: true }, longPutt: { value: 0, fieldOnly: true } } }; };
    const g1 = mkRound('QAG1', 1, [['Tyler OConnor', 5], ['Larry Perkins', 12], ['Gregory Jackson', 8], ['Steve Miller', 10]], [[0,1,0,0,-1,1,0,0,1,0,0,-1,1,0,0,1,0,0],[1,0,1,0,1,1,0,1,1,0,1,0,1,0,1,1,0,1],[0,0,1,1,0,1,1,-1,0,1,0,0,1,0,1,0,1,0],[1,1,0,0,1,0,1,0,1,1,-1,1,0,1,0,1,0,1]]);
    const ids1 = g1.players.map(x => x.id), nm1 = g1.players.map(x => x.name);
    g1.groupGames = { elevens: { net: true, mode: 'pool', value: 10, hcpPct: 100, payout: 'winner', participants: ids1, participantNames: nm1 }, p3greenie: { value: 5, bfValue: 5, bfEnabled: true, ignore3Putt: false, birdieOverride: true, participants: ids1, participantNames: nm1 } };
    g1.p3greenieData = { 4: { winners: [ids1[0]], threePutts: [], at: 1 }, 8: { winners: [ids1[2]], threePutts: [], at: 2 }, 12: { winners: [ids1[0]], threePutts: [], at: 3 }, 17: { winners: [ids1[0]], threePutts: [], at: 4 } };
    g1.ctpData = { 17: { pid: ids1[2], ft: 23, in: 8, at: 5 } }; g1.longPuttData = { pid: ids1[1], ft: 20, in: 0, at: 6 };
    try { g1.elevensData = {}; for (let h = 1; h <= 17; h++) { const G0 = bgElevensGames(g1)[0]; G0.sides.forEach((sd, si) => { const c = bgElevensCard(g1, G0.cfg, sd, false); const r = c.byHole[h]; if (r && r.st === 'pending' && !r.forced) (g1.elevensData[sd.key] = g1.elevensData[sd.key] || {})[h] = { v: (r.v <= 0 && !((si === 0 || si === 2) && c.kept >= 10)) ? 'k' : 'x', at: h }; }); } } catch (e) {}
    const g2 = mkRound('QAG2', 2, [['Kevin Wells', 14], ['Britt Hogland', 7], ['Michael Wells', 34], ['Tommy Hall', 2]], [[1,0,1,1,0,2,0,1,0,1,1,1,0,1,1,0,0,1],[0,1,-1,0,0,1,1,0,0,1,0,0,1,0,1,0,-1,1],[2,2,2,1,2,3,1,1,2,2,2,1,2,2,2,3,1,2],[0,0,-1,0,0,1,0,-1,0,0,0,1,0,-1,0,0,0,1]]);
    const ids2 = g2.players.map(x => x.id);
    g2.games.nassau = { net: true, value: 10, format: 'stroke', segments: 'fbo', carry: false, pair: ['Kevin Wells', 'Britt Hogland', 'Tommy Hall'], participants: [ids2[0], ids2[1], ids2[3]], participantNames: ['Kevin Wells', 'Britt Hogland', 'Tommy Hall'], instances: [{ net: true, value: 10, format: 'stroke', segments: 'fbo', carry: false, pair: ['Kevin Wells', 'Britt Hogland', 'Tommy Hall'], participants: [ids2[0], ids2[1], ids2[3]], participantNames: ['Kevin Wells', 'Britt Hogland', 'Tommy Hall'] }] };
    g2.ctpData = { 17: { pid: ids2[1], ft: 30, in: 0, at: 5 } };
    const settings = { type: 'oneday', dayCourses: { 1: { id: 'qa', name: 'QA' } }, dayHcpRules: { 1: { pct: 100, basis: 'full' } }, dayTracking: { 1: { girs: true, putts: true } }, tourneySkins: { on: true, mode: 'buyin', ties: 'carry', value: 5, hcpPct: 80, require: 'net' }, tourneyLongPutt: { on: true, mode: 'buyin', value: 1 }, tourneySidePots: { girs: { on: true, value: 1 }, putts: { on: true, value: 1 }, lowNet: { on: true, value: 1 } }, dayGames: { 1: { ctp: { mode: 'pool', holes: [17], value: 1 } } },
      crossBets: { 1: { xb1: { by: 'Tyler OConnor', net: false, per: false, kind: 'stroke', names: ['Tyler OConnor', 'Britt Hogland'], value: 40, format: 'stroke', savedAt: 1, segments: 'o' }, xb2: { by: 'Tyler OConnor', net: true, per: false, kind: 'match', names: ['Tyler OConnor', 'Kevin Wells'], value: 0, format: 'match', savedAt: 2, segments: 'o' }, xb3: { by: 'Tyler OConnor', net: true, per: false, kind: 'quota', names: ['Tyler OConnor', 'Larry Perkins', 'Britt Hogland'], value: 10, format: 'stroke', savedAt: 3, segments: 'o' }, xb4: { by: 'Tyler OConnor', net: false, per: false, kind: 'stroke', names: ['Gregory Jackson', 'Steve Miller', 'Kevin Wells', 'Tommy Hall'], value: 0, format: 'stroke', savedAt: 4, segments: 'o' } } }, groupGames: { g1: JSON.parse(JSON.stringify(g1.groupGames)) } };
    const T = { id: TID, name: 'QA Kerbo', commissioner_id: 'u0', num_days: 1, status: 'complete', settings };
    const tps = g1.players.concat(g2.players).map(pl => ({ id: pl.t2pid, tournament_id: TID, user_id: null, display_name: pl.name, handicap: pl.hcp, team: 'A' }));
    const rounds = [g1, g2]; window.__R = { T, rounds, tps };
    t2Get = async () => T; t2GetPlayers = async () => tps; loadTourneyRawRounds = async () => rounds.map(g => ({ code: g.code, data: g })); loadGame = async (code) => rounds.find(g => g.code === code) || null;
    try { loadTourneyScores = async () => []; } catch (e) {}
    try { t2GetDays = async () => [{ id: 'd1', day_number: 1, format: 'stroke' }]; t2GetGroups = async () => [{ id: 'g1', group_number: 1, game_code: 'QAG1' }, { id: 'g2', group_number: 2, game_code: 'QAG2' }]; } catch (e) {}
    showToast = () => {};
    let pay = null, err = null; try { pay = await t2ComputeCombinedPayouts(T); } catch (e) { err = String(e); }
    let X = null; try { X = t2ComputeCrossGroupMatches(T, rounds.map(g => ({ code: g.code, data: g }))); } catch (e) { err = 'X ' + e; }
    window.__X = X;
    return { ng: X ? X.nassauGroups.map(G => ({ xkind: G.xkind, settled: G.settled, money: G.players.map(pl => [pl.first, Math.round(G.money[pl.key] * 100) / 100]), tot: G.totals, win: G.segments[0] && G.segments[0].winners.length, st: G.segments[0] && G.segments[0].status })) : null, err, sum: pay ? Math.round((pay.rows || []).reduce((a, r) => a + (r.net || 0), 0) * 100) / 100 : null, xb: pay ? bgPotRowsForCross(pay) : null, own: bgPotRowsForRound(g1).map(r => r.pot), rowsN: pay ? (pay.rows || []).length : 0 };
  });
  ok(!setup.err && setup.rowsN === 8 && Math.abs(setup.sum) < 0.01, 'S1 the event with a 3-way Quota and a 4-way Stroke play game settles and adds to zero', setup);
  const q = (setup.ng || []).find(G => G.xkind === 'quota'), s4 = (setup.ng || []).find(G => G.xkind === 'stroke');
  ok(!!q && q.settled && q.money.length === 3 && Math.abs(q.money.reduce((a, m) => a + m[1], 0)) < 0.011 && q.money.filter(m => m[1] > 0).length >= 1 && q.money.filter(m => m[1] === -10).length >= 1, 'S2 the Quota game is ONE game of three: losers pay 10 each to the winner(s), zero-sum', q);
  ok(!!s4 && s4.settled && s4.money.length === 4 && s4.money.every(m => m[1] === 0), 'S3 the 0-unit Stroke play game of four settles with no money', s4);
  const xb = setup.xb || [];
  const rq = xb.find(r => /^Quota: Tyler, Larry, Britt/.test(r.pot)), rs = xb.find(r => /^Stroke play: Gregory, Steve, Kevin, Tommy/.test(r.pot));
  ok(xb.length === 4 && !!rq && !!rs && !xb.some(r => /^Nassau/.test(r.pot)), 'A1 who-won-what: one row per game, named Quota / Stroke play (not Nassau)', xb.map(r => r.pot));
  const qWinAmt = q ? Math.max.apply(null, q.money.map(m => m[1])) : null;
  ok(!!rq && rq.winner && rq.wins === qWinAmt && /−10/.test(rq.detail), 'A2 the Quota row names the winner(s) and what each made or lost', rq);
  ok(!!rs && rs.winner && rs.wins === 0 && /no units/.test(rs.note || ''), 'A3 the 0-unit Stroke play row still names who won', rs);
  const open = async (code) => { await p.evaluate(async (code) => { ['rb-pot-cross', 'rb-pot-own', 'rb-pot-others'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); }); await openRoundBetsSheet(code, 'QA', {}); }, code); await p.waitForFunction(() => !!document.querySelector('#rb-pot-cross'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
    return p.evaluate(() => { const e = document.getElementById('rb-pot-cross'); return { cross: e ? e.innerText.replace(/\s+/g, ' ').trim() : null, wide: e ? e.scrollWidth <= e.clientWidth + 1 : null, over: document.documentElement.scrollWidth > innerWidth }; }); };
  const S1 = await open('QAG1');
  ok(!!S1.cross && /Quota: Tyler, Larry, Britt/.test(S1.cross) && /Stroke play: Gregory, Steve, Kevin, Tommy/.test(S1.cross) && S1.wide && !S1.over, 'B1 the results sheet lists both games and fits a phone', S1);
  // the money lands in the event totals: the Quota winner's row carries it under Cross-group games
  const tot = await p.evaluate(async () => { const pay = await t2ComputeCombinedPayouts(window.__R.T); const cg = (pay.byGame || []).find(x => x.key === 'Cross-group games'); const G = window.__X.nassauGroups.find(g => g.xkind === 'quota'); const out = {}; G.players.forEach(pl => { out[pl.first] = [Math.round(G.money[pl.key] * 100) / 100, cg && cg.totals ? cg.totals[pl.key] : null]; }); return { out, keys: cg ? Object.keys(cg) : null }; });
  ok(!!tot && Object.keys(tot.out).length === 3, 'B2 the three Quota players are in the cross-group totals', tot);
  // the event Matches card models
  const mm = await p.evaluate(async () => { try { const fn = (typeof t2EventMatchModels === 'function') ? t2EventMatchModels : null; if (!fn) return { skip: true }; const r = await fn(window.__R.T, window.__R.rounds.map(g => ({ code: g.code, data: g }))); const arr = Array.isArray(r) ? r : (r && r.models) || []; const g3 = arr.filter(m => m && m.kind === 'nassauGroup'); return { n: arr.length, groups: g3.map(m => ({ xkind: m.xkind, players: (m.players || []).length, cells: (m.players || []).map(pl => (pl.cells || []).filter(Boolean).length), segs: (m.segs || []).map(s => s.name + ':' + s.text) })) }; } catch (e) { return { err: String(e) }; } });
  ok(mm.skip || (!mm.err && mm.groups.length === 2 && mm.groups.every(g => g.xkind && g.cells.every(c => c === 18))), 'B3 the event Matches card builds a hole-by-hole row for every player in both games', mm);
  ok(errs.length === 0, 'B4 no page errors', errs);

  // ---- the Cross bets screen ----
  const mk = async (W, H) => { const c2 = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true }); await c2.route(/supabase\.co/, r => r.abort()); const p2 = await c2.newPage(); p2._errs = []; p2.on('pageerror', e => p2._errs.push(String(e).slice(0, 200))); await p2.goto('file://' + FILE); await p2.waitForTimeout(2300); return p2; };
  const openXb = (p, slow) => p.evaluate(async (slow) => {
    const names = ['Tyler OConnor','Gregory Jackson','Hunter Montgomery','Christopher Wellington','Kevin Wells','Bo Peterson','Britt Hogland','Kevin Brewer'];
    const pl = names.map((nm, i) => ({ id: 'p' + i, display_name: nm, handicap: 8 + i, user_id: 'u' + i }));
    t2GetPlayers = async () => pl; t2GetDays = async () => [{ id: 'd1', day_number: 1 }]; t2GetGroups = async () => [{ id: 'g1', group_number: 1 }, { id: 'g2', group_number: 2 }];
    t2GetMembersForGroups = async () => ({ g1: pl.slice(0, 4).map(x => ({ tournament_player_id: x.id })), g2: pl.slice(4).map(x => ({ tournament_player_id: x.id })) });
    t2CanManage = () => true; _authUser = { id: 'u0' };
    window.__rpc = []; let seq = 0; window.__rmOk = true;
    supa = { rpc: async (fn, args) => { window.__rpc.push([fn, JSON.parse(JSON.stringify(args || {}))]);
      if (fn === 'bg_t2_crossbets_add') { const bets = {}; (args.p_bets || []).forEach(bt => { bets['nb' + (++seq)] = Object.assign({ byUid: 'u0' }, bt); }); return { data: { ok: true, bets, skipped: [] }, error: null }; }
      if (fn === 'bg_t2_crossbets_remove') { await new Promise(r => setTimeout(r, slow || 0)); return window.__rmOk ? { data: { ok: true }, error: null } : { data: { ok: false, reason: 'not_yours' }, error: null }; }
      return { data: { ok: true }, error: null }; } };
    uiConfirm = async () => true;
    window.__t = { id: 't1', name: 'QA', num_days: 1, status: 'setup', settings: { crossBets: { 1: { xb1: { kind: 'match', names: ['Tyler OConnor', 'Britt Hogland'], value: 5, net: true, by: 'Tyler OConnor', byUid: 'u0' }, xb2: { kind: 'stroke', names: ['Gregory Jackson', 'Kevin Wells'], value: 2, net: true, by: 'Gregory Jackson', byUid: 'u1' } } } } };
    await openT2CrossBetsEditor(window.__t, 1, null, { from: 'hub' }); await new Promise(r => setTimeout(r, 450));
    return !!document.getElementById('t2-xbets-ov');
  }, slow);
  for (const W of [390, 320]) {
    const p2 = await mk(W, 844), tag = W + 'px';
    ok(await openXb(p2, 0), 'C0 ' + tag + ' the screen opens');
    const st = () => p2.evaluate(() => { const ov = document.getElementById('t2-xbets-ov'), q = s => ov.querySelector(s); const vis = e => !!e && e.getBoundingClientRect().height > 0;
      return { kind: q('#t2xb-kind').value, sum: q('#t2xb-count').innerText, btn: q('#t2xb-save').innerText, dis: q('#t2xb-save').disabled, pay: vis(q('#t2xb-pay-wrap')), lbl: q('#t2xb-val-lbl').innerText, over: document.documentElement.scrollWidth > innerWidth, list: [...ov.querySelectorAll('#t2xb-list .t2xb-rm')].length, listTxt: q('#t2xb-list').innerText.replace(/\s+/g, ' ') }; });
    const tick = async nm => { const l = p2.locator('#t2-xbets-ov .bg-xb-pl', { hasText: nm }).first(); await l.scrollIntoViewIfNeeded(); await l.tap(); await p2.waitForTimeout(120); };
    const optTap = async v => { const o = p2.locator('#t2-xbets-ov .bg-xb-opts[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="' + v + '"]'); await o.scrollIntoViewIfNeeded(); await o.tap(); await p2.waitForTimeout(450); };
    await optTap('quota'); await tick('Kevin Wells');
    let S = await st();
    ok(S.kind === 'quota' && /^1 game: Tyler v Kevin/.test(S.sum) && S.pay && /each pair/.test(S.lbl), 'C1 ' + tag + ' Quota with two: the pair game, Pays offered', S);
    await tick('Bo Peterson'); await tick('Britt Hogland');
    S = await st();
    ok(/^One Quota game, winner takes: Tyler v Bo v Britt v Kevin/.test(S.sum) && /^Add 1 game/.test(S.btn) && !S.dis && !S.pay && /each player gives the winner/.test(S.lbl) && !S.over, 'C2 ' + tag + ' Quota with four ticked: ONE game, Pays hidden (flat), the units label says who pays', S);
    await p2.locator('#t2xb-save').scrollIntoViewIfNeeded(); await p2.locator('#t2xb-save').tap(); await p2.waitForTimeout(700);
    const R = await p2.evaluate(() => window.__rpc.filter(r => r[0] === 'bg_t2_crossbets_add'));
    ok(R.length === 1 && R[0][1].p_bets.length === 1 && R[0][1].p_bets[0].kind === 'quota' && R[0][1].p_bets[0].names.length === 4 && R[0][1].p_bets[0].per === false, 'C3 ' + tag + ' one game with four names is sent', R[0] && R[0][1].p_bets);
    S = await st();
    ok(S.list === 3 && /Tyler v Bo v Britt v Kevin/.test(S.listTxt) && /from each player/.test(S.listTxt), 'C4 ' + tag + ' it shows in Set so far as one game', S.listTxt.slice(0, 400));
    ok(p2._errs.length === 0, 'C5 ' + tag + ' no page errors', p2._errs);
    await p2.context().close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + path.basename(FILE) + '  ' + (n - fails.length) + '/' + n);
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
