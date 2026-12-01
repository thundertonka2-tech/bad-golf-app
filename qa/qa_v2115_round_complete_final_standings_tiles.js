// qa/qa_v2115_round_complete_final_standings_tiles.js -- real Chromium, phone widths, light and dark.
// Tyler 11/30 06:39 (round-complete Final standings): "Give this section the modern look as well."
//   node qa/qa_v2115_round_complete_final_standings_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1000) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; try { localStorage.removeItem('bg_rb_sc_view'); localStorage.removeItem('bg_sum_sc_view'); } catch (e) {}
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2]; const TID = '00000000-0000-4000-8000-000000002104';
      const mkRound = (code, grp, list, D) => { const players = list.map((x, i) => ({ id: 't2p' + i + '-' + code, name: x[0], firstName: x[0].split(' ')[0], lastName: x[0].split(' ')[1], hcp: x[1], rawHcp: x[1], baseHcp: x[1], teeLabel: 'Blue', t2pid: 'tp-' + code + '-' + i }));
        const scores = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => h < 12 ? par + D[i][h] : null); });
        return { code, players, scores, pars: PARS, sis: SIS, course: 'QA', courseId: 'qa', tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], hcpRules: { pct: 100, set: true, basis: 'full', hcp18: true, holes: 18 }, t2: { day: 1, name: 'QA Cross', dayId: 'd1', group: grp, format: 'stroke', groupId: 'g' + grp, managerIds: [], dayGameKeys: [], tournamentId: TID }, createdAt: Date.now() - 3 * 3600e3, updatedAt: Date.now(), games: {} }; };
      const g1 = mkRound('QXG1', 1, [['Tyler OConnor', 5], ['Larry Perkins', 12], ['Gregory Jackson', 8], ['Steve Miller', 10]], [[0,1,0,0,-1,1,0,0,1,0,0,-1,1,0,0,1,0,0],[1,0,1,0,1,1,0,1,1,0,1,0,1,0,1,1,0,1],[0,0,1,1,0,1,1,-1,0,1,0,0,1,0,1,0,1,0],[1,1,0,0,1,0,1,0,1,1,-1,1,0,1,0,1,0,1]]);
      const g2 = mkRound('QXG2', 2, [['Kevin Wells', 14], ['Britt Hogland', 7], ['Michael Wells', 34], ['Tommy Hall', 2]], [[1,0,1,1,0,2,0,1,0,1,1,1,0,1,1,0,0,1],[0,1,-1,0,0,1,1,0,0,1,0,0,1,0,1,0,-1,1],[2,2,2,1,2,3,1,1,2,2,2,1,2,2,2,3,1,2],[0,0,-1,0,0,1,0,-1,0,0,0,1,0,-1,0,0,0,1]]);
      const ids1 = g1.players.map(x => x.id), nm1 = g1.players.map(x => x.name); g1.groupGames = { quota: { mode: 'perpoint', net: true, basis: 'auto', value: 1, buyin: 0, payout: 'winner', participants: ids1, participantNames: nm1 } };
      const settings = { type: 'oneday', dayCourses: { 1: { id: 'qa', name: 'QA' } }, dayHcpRules: { 1: { pct: 100, basis: 'full' } }, groupGames: { g1: JSON.parse(JSON.stringify(g1.groupGames)) },
        crossBets: { 1: { xb1: { by: 'Tyler OConnor', net: false, per: false, kind: 'stroke', names: ['Tyler OConnor', 'Britt Hogland'], value: 40, format: 'stroke', savedAt: 1, segments: 'o' }, xb2: { by: 'Tyler OConnor', net: true, per: false, kind: 'match', names: ['Tyler OConnor', 'Kevin Wells'], value: 5, format: 'match', savedAt: 2, segments: 'o' }, xb3: { by: 'Tyler OConnor', net: true, per: false, kind: 'quota', names: ['Tyler OConnor', 'Larry Perkins', 'Britt Hogland'], value: 10, format: 'stroke', savedAt: 3, segments: 'o' }, xb4: { by: 'Kevin Wells', net: true, per: false, kind: 'nassau', names: ['Kevin Wells', 'Tommy Hall'], value: 5, format: 'stroke', savedAt: 4, segments: 'fbo' } } } };
      const T = { id: TID, name: 'QA Cross', commissioner_id: 'u0', num_days: 1, status: 'active', settings }; const rounds = [g1, g2];
      const tps = g1.players.concat(g2.players).map(pl => ({ id: pl.t2pid, tournament_id: TID, user_id: null, display_name: pl.name, handicap: pl.hcp, team: 'A' }));
      t2Get = async () => T; t2GetPlayers = async () => tps; loadTourneyRawRounds = async () => rounds.map(g => ({ code: g.code, data: g })); loadGame = async (code) => rounds.find(g => g.code === code) || null; try { loadTourneyScores = async () => []; } catch (e) {}
      gpsResolveMyId = () => ids1[0]; window._t2CrossGps = { tid: TID, at: Date.now(), t: T, rows: rounds.map(g => ({ code: g.code, data: g })) }; try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      _bgGT.openScore = {}; _bgGT.closedBoard = {}; _bgGT.openGps = {};
      state.game = g1; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      // an event pool so Tournament Summary has rows, and a casual round for the plain sheet
      settings.dayGames = { 1: { ctp: { value: 5, holes: [4] } } }; g1.ctpData = { '4': { pid: ids1[1], ft: 9, in: 3 } };
      const plain = JSON.parse(JSON.stringify(g1)); plain.code = 'QPLAIN'; delete plain.t2; delete plain.groupGames; plain.games = { quota: g1.groupGames.quota, skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids1, participantNames: nm1 } };
      // both carts finished, so the event has Final standings
      rounds.forEach(r => { r.players.forEach((pl, i) => { for (let h = 12; h < 18; h++) r.scores[pl.id][h] = r.pars[h] + ((i + h) % 2); }); r.finishedAt = Date.now(); });
      loadGame = async (code) => code === 'QPLAIN' ? plain : (rounds.find(g => g.code === code) || null);
      window.__Q = { g1, g2, plain, ids1 }; _bgScStand.open = {}; _bgScStand.seeded = {};
    }, dark);
    const A = await p.evaluate(async () => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const g = window.__Q.plain; g.players[1].name = 'Christopher-Alexander Perkins-Montgomery'; g.players[1].firstName = 'Christopher-Alexander'; g.players[1].lastName = 'Perkins-Montgomery';
      g.players.forEach((pl, i) => { for (let h = 12; h < 18; h++) g.scores[pl.id][h] = g.pars[h] + ((i + h) % 2); }); g.finishedAt = Date.now(); gpsResolveMyId = () => g.players[0].id; state.game = g;
      const el = document.getElementById('summary-content'); const ov = el.closest('.modal-overlay'); if (ov) ov.classList.add('show'); el.innerHTML = buildRoundSummary(g); bgSumTiles(g); await new Promise(r => setTimeout(r, 300)); const er = el.getBoundingClientRect();
      const list = el.querySelector('.bg-fs-list'); const rows = [...list.querySelectorAll('.bg-fs-row')]; const h3 = list.previousElementSibling;
      const ag = computeAllGameMoney(g), whole = bgNetsWhole(ag.combined, g.players), tot = calcTotals(g); const want = g.players.slice().sort((a, b) => (ag.combined[b.id] || 0) - (ag.combined[a.id] || 0));
      return { head: N(h3.textContent), n: rows.length, rows: rows.map((r, i) => { const a = r.querySelector('.bg-fs-amt'); const cs = getComputedStyle(a); return { strong: N(r.querySelector('strong').textContent), sub: N(r.querySelector('.small-text').textContent), amt: N(a.textContent), av: r.querySelectorAll('.bg-gt-av').length, radius: parseFloat(getComputedStyle(r).borderRadius), h: Math.round(r.getBoundingClientRect().height), px: parseFloat(cs.fontSize), col: cs.color, cls: a.className, last: r.lastElementChild === a, strongPx: parseFloat(getComputedStyle(r.querySelector('strong')).fontSize) }; }),
        want: want.map((p, i) => ({ strong: (i + 1) + '. ' + displayFull(p), sub: 'Gross ' + tot[p.id].gross + ' · Net ' + tot[p.id].net, amt: whole[p.id] })),
        clip: rows.reduce((a, c) => a + [...c.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > er.right + 1 || r.left < er.left - 1); }).length, 0), cut: rows.filter(r => r.querySelector('strong').scrollWidth > r.querySelector('strong').clientWidth + 1).length, over: document.documentElement.scrollWidth > innerWidth, gap: rows.length > 1 ? Math.round(rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().bottom) : 0 }; });
    const num = t => parseInt(String(t).replace('−', '-').replace('+', ''), 10);
    ok(/^Final standings$/.test(A.head) && A.n === 4 && A.rows.every(r => r.av === 1 && r.radius >= 12 && r.h >= 60 && r.px >= 20 && r.strongPx >= 14.5) && A.gap >= 6, 'A1 ' + tag + ' Final standings: a separate rounded tile per player with his circle, a bold name and the units as the big number', A.rows);
    ok(A.rows.every((r, i) => r.strong === A.want[i].strong && r.sub === A.want[i].sub && num(r.amt) === A.want[i].amt), 'A2 ' + tag + ' same order, same gross / net line, same units as before', { rows: A.rows.map(r => [r.strong, r.sub, r.amt]), want: A.want });
    const pos = A.rows.find(r => /pos/.test(r.cls)), neg = A.rows.find(r => /neg/.test(r.cls));
    ok(pos && neg && pos.col !== neg.col && num(pos.amt) > 0 && num(neg.amt) < 0, 'A3 ' + tag + ' ahead is green, behind is red', { pos: pos && [pos.amt, pos.col], neg: neg && [neg.amt, neg.col] });
    ok(A.rows.every(r => r.last), 'A4 ' + tag + ' (the units stay the last element of the row, as the other checks read it)');
    ok(A.clip === 0 && A.cut === 0 && !A.over, 'A5 ' + tag + ' a very long name wraps; nothing is cut off', { clip: A.clip, cut: A.cut, over: A.over });
    if (W === 390) { try { const e = await p.$('#summary-content .bg-fs-list'); if (e) await e.screenshot({ path: '/tmp/v2115_fs.png' }); } catch (e) {} }
    // a tournament round still shows its Quota block: same tile rows
    const B = await p.evaluate(() => { const g = window.__Q.g1; state.game = g; const el = document.getElementById('summary-content'); el.innerHTML = buildRoundSummary(g); const lists = [...el.querySelectorAll('.bg-fs-list')]; return { lists: lists.length, rows: lists.map(l => l.querySelectorAll('.bg-fs-row').length), old: el.innerHTML.indexOf('padding:9px 12px;') }; });
    ok(B.lists >= 1 && B.rows.every(n => n >= 1) && B.old < 0, 'B1 ' + tag + ' tournament round: every standings block on the screen uses the tile rows; none of the old rows left', B);
    await p.evaluate(() => { const ov = document.getElementById('summary-content').closest('.modal-overlay'); if (ov) ov.classList.remove('show'); document.getElementById('summary-content').innerHTML = ''; });
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
