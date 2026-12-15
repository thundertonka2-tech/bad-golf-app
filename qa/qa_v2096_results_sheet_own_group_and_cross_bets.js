// qa/qa_v2096_results_sheet_own_group_and_cross_bets.js -- real Chromium, phone size.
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
      crossBets: { 1: { xb1: { by: 'Tyler OConnor', net: false, per: false, kind: 'stroke', names: ['Tyler OConnor', 'Britt Hogland'], value: 40, format: 'stroke', savedAt: 1, segments: 'o' }, xb2: { by: 'Tyler OConnor', net: true, per: false, kind: 'match', names: ['Tyler OConnor', 'Kevin Wells'], value: 0, format: 'match', savedAt: 2, segments: 'o' } } }, groupGames: { g1: JSON.parse(JSON.stringify(g1.groupGames)) } };
    const T = { id: TID, name: 'QA Kerbo', commissioner_id: 'u0', num_days: 1, status: 'complete', settings };
    const tps = g1.players.concat(g2.players).map(pl => ({ id: pl.t2pid, tournament_id: TID, user_id: null, display_name: pl.name, handicap: pl.hcp, team: 'A' }));
    const rounds = [g1, g2]; window.__R = { T, rounds, tps };
    t2Get = async () => T; t2GetPlayers = async () => tps; loadTourneyRawRounds = async () => rounds.map(g => ({ code: g.code, data: g })); loadGame = async (code) => rounds.find(g => g.code === code) || null;
    try { loadTourneyScores = async () => []; } catch (e) {}
    try { t2GetDays = async () => [{ id: 'd1', day_number: 1, format: 'stroke' }]; t2GetGroups = async () => [{ id: 'g1', group_number: 1, game_code: 'QAG1' }, { id: 'g2', group_number: 2, game_code: 'QAG2' }]; } catch (e) {}
    showToast = () => {};
    let pay = null, err = null; try { pay = await t2ComputeCombinedPayouts(T); } catch (e) { err = String(e); }
    return { err, sum: pay ? Math.round((pay.rows || []).reduce((a, r) => a + (r.net || 0), 0) * 100) / 100 : null, xb: pay ? bgPotRowsForCross(pay) : null, own: bgPotRowsForRound(g1).map(r => r.pot), rowsN: pay ? (pay.rows || []).length : 0 };
  });
  ok(!setup.err && setup.rowsN === 8 && Math.abs(setup.sum) < 0.01, 'S1 the fixture event (2 groups, Saturday games, 2 cross games) settles and adds to zero', setup);
  const xb = setup.xb || [];
  const st = xb.find(r => /Stroke play: Tyler v Britt/.test(r.pot)), mt = xb.find(r => /Match: Tyler v Kevin/.test(r.pot));
  ok(xb.length === 2 && !!st && !!mt, 'A1 one who-won-what row per cross game', xb.map(r => r.pot));
  ok(!!st && /Tyler OConnor|Britt Hogland/.test(st.winner) && st.wins === 40 && /\+40/.test(st.detail) && /−40/.test(st.detail) && /Tyler/.test(st.detail) && /Britt/.test(st.detail), 'A2 the 40 stroke-play game names the winner by full name, shows 40, and each side\'s +40 / −40', st);
  ok(!!mt && /Tyler OConnor|Kevin Wells/.test(mt.winner) && mt.wins === 0 && /no units/.test(mt.note || '') && /up|&|dormie|won|lost/i.test(mt.detail), 'A3 the 0-unit match still names who won and how, and says there were no units on it', mt);
  ok(await p.evaluate(() => bgPotRowsForCross(null).length === 0 && bgPotRowsForCross({ byGame: [] }).length === 0 && bgPotRowsForCross({ byGame: [{ key: 'Cross-group games', items: [{ label: 'Match: A v B', people: [{ key: 'a', first: 'A' }, { key: 'b', first: 'B' }], money: { a: 0, b: 0 }, marks: {}, notes: { a: 'all square', b: 'all square' } }] }] })[0].winner === 'All square'), 'A4 no cross bets: no rows; a halved game reads "All square"');
  // the real sheet
  const open = async (code) => { await p.evaluate(async (code) => { ['rb-pot-cross', 'rb-pot-own', 'rb-pot-others'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); }); await openRoundBetsSheet(code, 'QA', {}); }, code); await p.waitForFunction(() => !!document.querySelector('#rb-pot-own, #rb-pot-others, #rb-pot-cross'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
    return p.evaluate(() => { const txt = id => { const e = document.getElementById(id); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }; const order = ['rb-pot-cross', 'rb-pot-own', 'rb-pot-others'].map(id => { const e = document.getElementById(id); return e ? Math.round(e.getBoundingClientRect().top + window.scrollY + (e.closest('.modal') ? e.closest('.modal').scrollTop : 0)) : null; }); const o = document.getElementById('rb-pot-own'); return { cross: txt('rb-pot-cross'), own: txt('rb-pot-own'), others: txt('rb-pot-others'), order, wide: o ? (o.scrollWidth <= o.clientWidth + 1 && o.getBoundingClientRect().right <= window.innerWidth + 1) : null }; }); };
  const S1 = await open('QAG1');
  ok(!!S1.own && /Group 1’s games — who won what/.test(S1.own) && /11.s/.test(S1.own) && /P3\/Greenie/.test(S1.own) && !/your group/i.test(S1.own) && /Tyler OConnor|Larry Perkins|Gregory Jackson|Steve Miller/.test(S1.own), 'B1 Tyler\'s group card lists ITS OWN games (11\'s and P3/Greenie) with who won', S1.own);
  ok(!!S1.cross && /Cross games — who won what/.test(S1.cross) && /Stroke play: Tyler v Britt/.test(S1.cross) && /Match: Tyler v Kevin/.test(S1.cross) && /40/.test(S1.cross), 'B2 ...and the cross games, with who won and the 40', S1.cross);
  ok(!!S1.others && /Other groups/.test(S1.others) && /Nassau — Group 2/.test(S1.others) && !/11.s/.test(S1.others), 'B3 the other group\'s Nassau is still listed under Other groups, and this group\'s games are not repeated there', S1.others);
  ok(S1.order.every(v => v != null) && S1.order[0] < S1.order[1] && S1.order[1] < S1.order[2] && S1.wide === true, 'B4 order: cross games, this group, other groups; nothing runs off a phone screen', S1);
  const S2 = await open('QAG2');
  ok(!!S2.own && /Group 2’s games/.test(S2.own) && /Nassau/.test(S2.own) && !!S2.others && /11.s — Group 1/.test(S2.others) && /P3\/Greenie — Group 1/.test(S2.others) && !!S2.cross && /Tyler v Britt/.test(S2.cross), 'B5 Kevin\'s group card: its own Nassau first, Group 1\'s 11\'s and greenies under Other groups, the same cross games', S2);
  ok(errs.length === 0, 'B6 no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + path.basename(FILE) + '  ' + (n - fails.length) + '/' + n);
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
