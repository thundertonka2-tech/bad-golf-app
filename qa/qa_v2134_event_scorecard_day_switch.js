require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2134_event_scorecard_day_switch.js -- Tyler 12/01: "yeah lets add this" (a Day 1 / Day 2 switch
// on the tournament leaderboard's Full scorecard tiles). Real Chromium, 390 light / 320 dark.
//   node qa/qa_v2134_event_scorecard_day_switch.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {}
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2]; const TID = '00000000-0000-4000-8000-000000002134';
      const mkRound = (code, day, grp, list, D, upTo) => { const players = list.map((x, i) => ({ id: 't2p' + i + '-' + code, name: x[0], firstName: x[0].split(' ')[0], lastName: x[0].split(' ')[1], hcp: x[1], rawHcp: x[1], baseHcp: x[1], teeLabel: 'Blue', t2pid: 'tp-' + x[0] }));
        const scores = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => h < upTo ? par + D[i][h % D[i].length] : null); });
        return { code, players, scores, pars: PARS, sis: SIS, course: 'QA', courseId: 'qa', tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, set: true, basis: 'full', hcp18: true, holes: 18 }, t2: { day, name: 'QA Weekend', dayId: 'd' + day, group: grp, format: 'stroke', groupId: 'g' + day + grp, managerIds: [], dayGameKeys: [], tournamentId: TID }, createdAt: Date.now() - (3 - day) * 86400e3, updatedAt: Date.now(), finishedAt: upTo === 18 ? Date.now() : null, games: {} }; };
      const A = [['Tyler OConnor', 5], ['Larry Perkins', 12], ['Gregory Jackson', 8], ['Steve Miller', 10]], B = [['Kevin Wells', 14], ['Britt Hogland', 7], ['Michael Wells', 34], ['Tommy Hall', 2]];
      const d1a = mkRound('QD1A', 1, 1, A, [[0,1,0],[1,0,1],[0,1,1],[1,1,0]], 18), d1b = mkRound('QD1B', 1, 2, B, [[1,1,0],[0,1,0],[2,2,1],[0,0,1]], 18);
      const d2a = mkRound('QD2A', 2, 1, A.concat(B.slice(0, 1)), [[0,0,1],[1,1,1],[0,1,0],[1,0,0],[1,1,1]], 11);
      const rounds = [d1a, d1b, d2a];
      const settings = { type: 'multiday', dayCourses: { 1: { id: 'qa', name: 'QA' }, 2: { id: 'qa', name: 'QA' } }, dayHcpRules: { 1: { pct: 100, basis: 'full' }, 2: { pct: 100, basis: 'full' } } };
      const T = { id: TID, name: 'QA Weekend', commissioner_id: 'u0', num_days: 2, status: 'active', settings };
      const tps = A.concat(B).map(x => ({ id: 'tp-' + x[0], tournament_id: TID, user_id: null, display_name: x[0], handicap: x[1], team: 'A' }));
      const list = A.concat(B).map(x => ({ name: x[0], first: x[0].split(' ')[0], gross: 150, net: 150 - 2 * x[1], toPar: 6, thru: 29, holes: 36, days: 2, finished: false }));
      t2Get = async () => T; t2GetPlayers = async () => tps; loadTourneyRawRounds = async () => rounds.map(g => ({ code: g.code, data: g })); loadGame = async (code) => rounds.find(g => g.code === code) || null; loadTourneyScores = async () => list.map(x => Object.assign({}, x));
      gpsResolveMyId = () => d2a.players[0].id; _bgScStand.open = {}; _bgScStand.seeded = {}; window.__T = T;
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    }, dark);
    const open = async () => { await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(m => { if (m.querySelector('.bg-evsc')) m.remove(); }); openEventLeaderboard(window.__T); }); await p.waitForFunction(() => !!document.querySelector('.bg-evsc-days') && !!document.querySelector('#rb-sc-tiles .bg-ss-card'), null, { timeout: 20000 }); await p.waitForTimeout(500); };
    const read = () => p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const bar = document.querySelector('.bg-evsc-days'); const chips = [...bar.querySelectorAll('.bg-evsc-day')]; const host = document.querySelector('#rb-sc-tiles'); const fs = document.querySelector('.bg-rb-fieldstd');
      const wr = document.querySelector('.bg-evsc').getBoundingClientRect();
      return { chips: chips.map(c => N(c.textContent)), on: chips.filter(c => c.classList.contains('is-on')).map(c => N(c.textContent)), sel: chips.filter(c => c.getAttribute('aria-selected') === 'true').length, barVis: getComputedStyle(bar).display !== 'none' && bar.getBoundingClientRect().height > 0,
        afterHead: bar.previousElementSibling && bar.previousElementSibling.id === 'rb-sc-head', cards: host.querySelectorAll('.bg-ss-card').length, names: [...host.querySelectorAll('.bg-ss-name')].map(e => N(e.textContent)), tilesVis: host.getBoundingClientRect().height > 0,
        table: document.querySelector('#rb-scorecard').getBoundingClientRect().height, sw: N((document.querySelector('#rb-sc-view') || {}).textContent), stand: fs && getComputedStyle(fs).display !== 'none',
        chipH: chips.map(c => Math.round(c.getBoundingClientRect().height)), clip: [...bar.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > wr.right + 1 || q.left < wr.left - 1); }).length, over: document.documentElement.scrollWidth > innerWidth }; });
    await open(); let R = await read();
    ok(R.chips.join('|') === 'Day 1|Day 2' && R.afterHead && R.barVis && R.chipH.every(h => h >= 30), 'A1 ' + tag + ' a Day 1 / Day 2 switch sits under the Full scorecard heading', R);
    ok(R.on.join() === 'Day 2' && R.sel === 1 && R.cards === 5 && R.names.includes('Kevin'), 'A2 ' + tag + ' opens on the day being played (Day 2, its 5 players)', R);
    ok(R.stand, 'A3 ' + tag + ' multi-day: the cumulative standings stay on screen', R);
    await p.evaluate(() => document.querySelector('.bg-evsc-day[data-day="1"]').click()); await p.waitForTimeout(400); R = await read();
    ok(R.on.join() === 'Day 1' && R.cards === 8 && R.names.includes('Britt'), 'B1 ' + tag + ' Day 1 shows the whole Day 1 field (both groups)', R);
    await open(); R = await read();
    ok(R.on.join() === 'Day 1' && R.cards === 8, 'B2 ' + tag + ' the pick sticks when the board repaints', R);
    await p.evaluate(() => document.querySelector('#rb-sc-view').click()); await p.waitForTimeout(400); R = await read();
    ok(!R.barVis && R.table > 0 && !R.tilesVis && R.sw === 'Tiles', 'C1 ' + tag + ' Standard: the classic card (every day) and no day switch', R);
    await p.evaluate(() => document.querySelector('#rb-sc-view').click()); await p.waitForTimeout(400); R = await read();
    ok(R.barVis && R.tilesVis && R.table === 0 && R.on.join() === 'Day 1', 'C2 ' + tag + ' back to Tiles: the switch comes back on the same day', R);
    ok(R.clip === 0 && !R.over, 'C3 ' + tag + ' nothing runs off the screen', R);
    if (W === 390) { try { await p.evaluate(() => document.querySelector('#rb-sc-head').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/v2134_days.png' }); } catch (e) {} }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
