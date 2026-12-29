require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2133_sched_history_leaderboard_tiles.js -- real Chromium, phone widths, light and dark.
// Tyler 12/01: "we need to make this a tile as well [Scheduled Rounds] and we need to make these same
// updates to the tournament leaderboard and the Game History screen."
//   node qa/qa_v2133_sched_history_leaderboard_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {} supa = null; });

    // ---------- A. Scheduled rounds ----------
    const A = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const host = document.createElement('div'); host.id = 'qa-host'; host.className = 'panel active'; host.style.cssText = 'padding:12px'; document.body.innerHTML = ''; document.body.appendChild(host);
      const c1 = renderTourneyCard({ id: 'tt1', name: 'Buffalo Creek', course: 'Buffalo Creek', date: '2026-12-05', time: '08:10', status: 'scheduled', players: 'Tyler OConnor, Kevin Wells, Gregory Jackson' }, 'row');
      const c2 = _bgSchedT2RowEl({ tid: 'qa-t', name: 'QA Cup', day: 1, date: '2026-12-06', tee: '9:30 AM', course: 'Tour 18', grp: 2, who: 'Tyler OConnor, Larry Perkins' });
      let opened = null; bgOpenT2Event = (id) => { opened = id; };
      host.appendChild(c1); host.appendChild(c2);
      const hr = host.getBoundingClientRect();
      const info = el => ({ px: parseFloat(getComputedStyle(el.querySelector('.bg-rt-gn')).fontSize), w: Math.round(el.getBoundingClientRect().width), cls: el.className, green: !!(el.matches('.bg-rt--t') || el.querySelector('.bg-rt--t')), big: N((el.querySelector('.bg-rt-gn') || {}).textContent), lbl: N((el.querySelector('.bg-rt-gl') || {}).textContent), date: !!el.querySelector('.bg-rt-date'), crs: N((el.querySelector('.bg-rt-crs') || {}).textContent), radius: parseFloat(getComputedStyle(el.querySelector('.bg-rt') || el).borderRadius), role: el.getAttribute('role'), tab: el.tabIndex,
        clip: [...el.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > hr.right + 1 || r.left < hr.left - 1); }).length });
      const r = { c1: info(c1), c2: info(c2) };
      c2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); r.opened = opened; r.over = document.documentElement.scrollWidth > innerWidth;
      return r;
    });
    ok(/bg-rt/.test(A.c1.cls + ' ' + A.c1.big) && A.c1.big === '8:10' && A.c1.lbl === 'AM' && A.c1.date && /Buffalo Creek/.test(A.c1.crs) && A.c1.radius >= 12 && A.c1.w > 200 && A.c1.px <= 22 && A.c2.px <= 22, 'A1 ' + tag + ' a scheduled round is a round tile: date block, course, tee time big', A.c1);
    ok(A.c2.green && !A.c1.green, 'A2 ' + tag + ' the tournament day is the green tournament tile; the casual round is not', A);
    ok(A.c2.big === '9:30' && A.c2.lbl === 'AM' && /QA Cup/.test(A.c2.crs) && /Day 1/.test(A.c2.crs) && A.c2.date && A.c2.role === 'button' && A.c2.tab === 0, 'A3 ' + tag + ' an upcoming tournament day is a tile too, my tee time big', A.c2);
    ok(/bg-rt--sched/.test(A.c1.cls) && /bg-rt--sched/.test(A.c2.cls), 'A2b ' + tag + ' v2185: both scheduled tiles on the Rounds tab carry the blue tint', [A.c1.cls, A.c2.cls]);
    ok(A.opened === 'qa-t', 'A4 ' + tag + ' Enter on the tournament-day tile opens the event', A.opened);
    ok(A.c1.clip === 0 && A.c2.clip === 0 && !A.over, 'A5 ' + tag + ' nothing runs off the screen', A);

    // ---------- B. Game history ----------
    await p.evaluate(async () => {
      getPlayerRoster = async () => { throw new Error('offline'); };
      _bgFriendsFoesData = async () => null; bgPastRoundHasSheet = (c) => !!c; window.__open = null; bgOpenPastRound = (c) => { window.__open = c; };
      window._betHistStore = { qa: { name: 'Tyler OConnor', total: 23.5, rounds: [
        { date: '2026-11-28', course: 'Buffalo Creek Golf Club', gameCode: 'G1', gross: 84, money: 31, whole: 31 },
        { date: '2026-11-21', course: 'Tour 18 Dallas', gameCode: 'G2', gross: 88, money: -12.5, whole: -12 },
        { date: '2026-11-14', course: 'Old American', gameCode: '', gross: 90, money: 5, whole: 5, pending: true } ] } };
      await openBetHistory('qa', null);
    });
    await p.waitForTimeout(500);
    const B = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const m = document.getElementById('bet-hist-modal'); const box = m.querySelector('.modal'); const br = box.getBoundingClientRect();
      const tiles = [...m.querySelectorAll('.bg-rt')];
      const r = { n: tiles.length, t: tiles.map(t => ({ big: N((t.querySelector('.bg-rt-gn') || {}).textContent), lbl: N((t.querySelector('.bg-rt-gl') || {}).textContent), col: getComputedStyle(t.querySelector('.bg-rt-gn')).color, px: parseFloat(getComputedStyle(t.querySelector('.bg-rt-gn')).fontSize), tap: !!t.querySelector('.bh-row'), radius: parseFloat(getComputedStyle(t).borderRadius) })),
        tot: N((m.querySelector('.bg-bh-tot') || {}).textContent), clip: [...box.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > br.right + 1 || q.left < br.left - 1); }).length };
      const t0 = m.querySelector('.bh-row[data-i="0"]'); if (t0) t0.click(); r.open = window.__open; return r;
    });
    ok(B.n === 3 && B.t.every(t => t.radius >= 12), 'B1 ' + tag + ' Game history: one round tile per round', B);
    ok(B.t[0].big === '+31' && B.t[0].lbl === 'Units' && /^−12$|^-12$/.test(B.t[1].big) && B.t[2].big === 'Pending' && B.t[2].lbl === 'Units' && B.t[2].px < B.t[0].px, 'B2 ' + tag + ' units big on the right, Pending for a round still waiting', B.t);
    ok(B.t[0].col !== B.t[1].col, 'B3 ' + tag + ' won and lost units are different colours', B.t.map(t => t.col));
    ok(B.t[0].tap && !B.t[2].tap && B.open === 'G1', 'B4 ' + tag + ' tapping a played round opens it', { tap: B.t.map(t => t.tap), open: B.open });
    ok(/Lifetime total/.test(B.tot) && B.clip === 0, 'B5 ' + tag + ' lifetime total stays; nothing is cut off', B);
    await p.evaluate(() => { const m = document.getElementById('bet-hist-modal'); if (m) m.remove(); });

    // ---------- C. Tournament leaderboard ----------
    await p.reload(); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {}
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2]; const TID = '00000000-0000-4000-8000-000000002133';
      const mkRound = (code, grp, list, D) => { const players = list.map((x, i) => ({ id: 't2p' + i + '-' + code, name: x[0], firstName: x[0].split(' ')[0], lastName: x[0].split(' ')[1], hcp: x[1], rawHcp: x[1], baseHcp: x[1], teeLabel: 'Blue', t2pid: 'tp-' + code + '-' + i }));
        const scores = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => par + D[i][h % D[i].length]); });
        return { code, players, scores, pars: PARS, sis: SIS, course: 'QA', courseId: 'qa', tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, set: true, basis: 'full', hcp18: true, holes: 18 }, t2: { day: 1, name: 'QA Cup', dayId: 'd1', group: grp, format: 'stroke', groupId: 'g' + grp, managerIds: [], dayGameKeys: [], tournamentId: TID }, createdAt: Date.now() - 5 * 3600e3, updatedAt: Date.now(), finishedAt: Date.now(), games: {} }; };
      const g1 = mkRound('QLB1', 1, [['Tyler OConnor', 5], ['Larry Perkins', 12], ['Gregory Jackson', 8], ['Steve Miller', 10]], [[0,1,0],[1,0,1],[0,1,1],[1,1,0]]);
      const g2 = mkRound('QLB2', 2, [['Kevin Wells', 14], ['Britt Hogland', 7], ['Michael Wells', 34], ['Tommy Hall', 2]], [[1,1,0],[0,1,0],[2,2,1],[0,0,1]]);
      const ids1 = g1.players.map(x => x.id), nm1 = g1.players.map(x => x.name); g1.groupGames = { quota: { mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner', participants: ids1, participantNames: nm1 } };
      const settings = { type: 'oneday', dayCourses: { 1: { id: 'qa', name: 'QA' } }, dayHcpRules: { 1: { pct: 100, basis: 'full' } }, groupGames: { g1: JSON.parse(JSON.stringify(g1.groupGames)) }, dayGames: { 1: { ctp: { value: 5, holes: [4] } } } };
      g1.ctpData = { '4': { pid: ids1[1], ft: 9, in: 3 } };
      const T = { id: TID, name: 'QA Cup', commissioner_id: 'u0', num_days: 1, status: 'active', settings }; const rounds = [g1, g2];
      const tps = g1.players.concat(g2.players).map(pl => ({ id: pl.t2pid, tournament_id: TID, user_id: null, display_name: pl.name, handicap: pl.hcp, team: 'A' }));
      const parT = PARS.reduce((a, c) => a + c, 0);
      const list = rounds.flatMap(g => g.players.map(pl => { const gross = g.scores[pl.id].reduce((a, c) => a + c, 0); return { name: pl.name, first: pl.firstName, gross, net: gross - pl.hcp, toPar: gross - parT, thru: 18, holes: 18, finished: true }; }));
      t2Get = async () => T; t2GetPlayers = async () => tps; loadTourneyRawRounds = async () => rounds.map(g => ({ code: g.code, data: g })); loadGame = async (code) => rounds.find(g => g.code === code) || null; loadTourneyScores = async () => list.map(x => Object.assign({}, x));
      gpsResolveMyId = () => ids1[0]; _bgScStand.open = {}; _bgScStand.seeded = {}; window.__T = T; window.__list = list;
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    }, dark);
    await p.evaluate(async () => { openEventLeaderboard(window.__T); });
    await p.waitForFunction(() => !!document.querySelector('.bg-fst-list') && !!document.querySelector('#rb-sc-tiles'), null, { timeout: 20000 }); await p.waitForTimeout(800);
    const C = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const st = document.querySelector('.bg-fst-list'); const lb = st.closest('.bg-rb-fieldstd'); const body = st.closest('.bg-rb-tiles') || document.querySelector('.bg-evsc').parentElement;
      const scT = document.querySelector('#rb-sc-tiles'); const sw = document.querySelector('#rb-sc-view');
      const aw = [...document.querySelectorAll('h3')].find(h => /^(Awards|Unit totals)$/.test(N(h.textContent)));   // v2182 Tyler decision Q11: the heading is now "Unit totals"
      let awList = aw; while (awList && !(awList.classList && awList.classList.contains('bg-et-tiles'))) awList = awList.nextElementSibling;
      const cards = [...scT.querySelectorAll('.bg-ss-card')];
      return { stRows: st.querySelectorAll('.bg-fst-row').length, stHidden: getComputedStyle(lb).display === 'none', scVis: scT.getBoundingClientRect().height > 0, cards: cards.length,
        names: cards.map(c => N((c.querySelector('.bg-ss-name') || {}).textContent)), sw: sw && N(sw.textContent), table: document.querySelector('#rb-scorecard').getBoundingClientRect().height,
        aw: !!aw, awRows: awList ? awList.querySelectorAll('.bg-et-row').length : 0, awAv: awList ? awList.querySelectorAll('.bg-gt-av').length : 0, oldRows: document.querySelectorAll('.lb-row').length };
    });
    ok(C.scVis && C.cards === 8 && C.names.every(Boolean), 'C1 ' + tag + ' Full scorecard: a player tile for everyone in the field (both groups)', C);
    ok(C.sw === 'Standard' && C.table === 0, 'C2 ' + tag + ' Standard switch on the heading; the classic card is tucked away', C);
    ok(C.stRows === 8 && C.stHidden, 'C3 ' + tag + ' one-day event: the scorecard tiles are the standings, the standings tiles step aside (Games-sheet rule)', C);
    ok(C.aw && C.awRows >= 4 && C.awAv === C.awRows && C.oldRows === 0, 'C4 ' + tag + ' Awards are tiles with a circle per player; no old board rows left', C);
    await p.evaluate(() => document.querySelector('#rb-sc-view').click()); await p.waitForTimeout(400);
    const D = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const st = document.querySelector('.bg-fst-list'); const lb = st.closest('.bg-rb-fieldstd'); const br = document.querySelector('.bg-evsc').getBoundingClientRect();
      const rows = [...st.querySelectorAll('.bg-fst-row')]; const host = st.getBoundingClientRect();
      return { stVis: getComputedStyle(lb).display !== 'none', sw: N(document.querySelector('#rb-sc-view').textContent), table: document.querySelector('#rb-scorecard').getBoundingClientRect().height, view: sessionStorage.getItem('bg_rb_sc_view'),
        rows: rows.map(r => ({ rk: N(r.querySelector('.bg-et-pos').textContent), nm: N(r.querySelector('strong').textContent), big: N(r.querySelector('.bg-fs-amt').textContent), lbl: N(r.querySelector('.bg-fst-big small').textContent), sub: N(r.querySelector('.small-text').textContent), av: r.querySelectorAll('.bg-gt-av').length, radius: parseFloat(getComputedStyle(r).borderRadius), nmH: r.querySelector('strong').getBoundingClientRect().height, wb: getComputedStyle(r.querySelector('strong')).wordBreak + '/' + getComputedStyle(r.querySelector('strong')).overflowWrap })),
        clip: [...st.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > host.right + 1 || q.left < host.left - 1); }).length, over: document.documentElement.scrollWidth > innerWidth };
    });
    ok(D.sw === 'Tiles' && D.table > 0 && D.view === 'standard', 'D1 ' + tag + ' Standard brings back the classic field card and remembers it', D);
    ok(D.stVis && D.rows.length === 8 && D.rows.every(r => r.av === 1 && r.radius >= 12 && r.lbl === 'Net' && /^Gross \d+ \([^)]+\) · Finished$/.test(r.sub)), 'D2 ' + tag + ' Standings: a tile per player, net to par big, gross and Finished underneath', D.rows);
    const tps = D.rows.map(r => parseInt(r.big.replace('E', '0').replace('−', '-'), 10));
    ok(tps.every((v, i) => i === 0 || tps[i - 1] <= v) && /^T?1$/.test(D.rows[0].rk), 'D3 ' + tag + ' ranked best net first, ties marked T', D.rows.map(r => [r.rk, r.nm, r.big]));
    ok((W < 375 || D.rows.every(r => r.nmH < 24)) && D.rows.every(r => r.wb === 'normal/normal') && D.clip === 0 && !D.over, 'D4 ' + tag + ' full names (one line at 390; whole words only when they wrap), nothing runs off the screen', { clip: D.clip, over: D.over, nmH: D.rows.map(r => r.nmH), wb: D.rows.map(r => r.wb) });
    if (W === 390) { try { await p.locator('.bg-fst-list').screenshot({ path: '/tmp/v2133_standings.png' }); } catch (e) {} }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
