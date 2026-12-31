// qa/qa_v2111_tournament_total_tiles.js -- real Chromium, phone widths, light and dark.
// Tyler 11/29 18:52 ("2 - Yes"): "Tournament total - every game, every group" on the Games sheet in the tile look.
//   node qa/qa_v2111_tournament_total_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1000) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; try { sessionStorage.removeItem('bg_rb_sc_view'); } catch (e) {}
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
      settings.dayGames = { 1: { ctp: { value: 5, holes: [4] } } }; settings.tourneySkins = { on: true, buyin: 5, net: false }; g1.ctpData = { '4': { pid: ids1[1], ft: 9, in: 3 } };
      const plain = JSON.parse(JSON.stringify(g1)); plain.code = 'QPLAIN'; delete plain.t2; delete plain.groupGames; plain.games = { quota: g1.groupGames.quota, skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids1, participantNames: nm1 } };
      // both carts finished, so the event has Final standings
      rounds.forEach(r => { r.players.forEach((pl, i) => { for (let h = 12; h < 18; h++) r.scores[pl.id][h] = r.pars[h] + ((i + h) % 2); }); r.finishedAt = Date.now(); });
      loadGame = async (code) => code === 'QPLAIN' ? plain : (rounds.find(g => g.code === code) || null);
      window.__Q = { g1, g2, plain, ids1 }; _bgScStand.open = {}; _bgScStand.seeded = {};
    }, dark);
    await p.evaluate(async () => { await openRoundBetsSheet(window.__Q.g1.code, 'QA', {}); }); await p.waitForFunction(() => !!document.querySelector('#bg-et-total'), null, { timeout: 15000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rb-tabs button')].find(b => /tourn/i.test(b.textContent)); if (b) b.click(); }); await p.waitForTimeout(700);
    const R = await p.evaluate(async () => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const box = document.getElementById('bg-et-total'); const body = document.getElementById('rb-scope-event'); const br = body.getBoundingClientRect();
      const rows = [...box.querySelectorAll('.bg-et-row')]; const grp = [...document.querySelectorAll('#bg-et-groups .bg-et-grp')];
      const pay = await t2ComputeCombinedPayouts(await t2Get(window.__Q.g1.t2.tournamentId)); const want = {}; bgEventTotalRows(pay).forEach(r => { want[r.name] = signed((typeof r.whole === 'number') ? r.whole : r.net); });
      const num = t => parseInt(String(t).replace('−', '-').replace('+', ''), 10) || 0;
      return { vis: box.getBoundingClientRect().height > 0, n: rows.length, rows: rows.map(r => ({ pos: N(r.querySelector('.bg-et-pos').textContent), nm: N(r.querySelector('.bg-et-nm').textContent), amt: N(r.querySelector('.bg-et-amt').textContent), av: r.querySelectorAll('.bg-gt-av').length, h: Math.round(r.getBoundingClientRect().height), radius: parseFloat(getComputedStyle(r).borderRadius), px: parseFloat(getComputedStyle(r.querySelector('.bg-et-amt')).fontSize), col: getComputedStyle(r.querySelector('.bg-et-amt')).color })),
        want, nums: rows.map(r => num(r.querySelector('.bg-et-amt').textContent)), heading: /Tournament total/.test(N(box.previousElementSibling.textContent)),
        grp: grp.map(g => ({ hd: N(g.querySelector('.bg-et-ghd').textContent).slice(0, 50), rows: g.querySelectorAll('.bg-et-row').length, av: g.querySelectorAll('.bg-gt-av').length, radius: parseFloat(getComputedStyle(g).borderRadius), txt: N(g.textContent).slice(0, 120) })),
        clip: rows.concat(grp).reduce((a, c) => a + [c].concat([...c.querySelectorAll('*')]).filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > br.right + 1 || r.left < br.left - 1); }).length, 0), over: document.documentElement.scrollWidth > innerWidth, sheetOver: body.scrollWidth > body.clientWidth + 1 }; });
    ok(R.vis && R.heading && R.n === Object.keys(R.want).length && R.n >= 4 && R.rows.every(r => r.av === 1 && r.radius >= 12 && r.px >= 20 && r.h >= 56 && r.pos), 'A1 ' + tag + ' Tournament total: a rounded tile per player with place, circle, name and a big units number', R.rows);
    const ORD = await p.evaluate(() => { const b = document.getElementById('rb-scope-event'), a = b.querySelector('#rb-pot-event'), t = b.querySelector('#bg-et-total'); return { has: !!a && !!t, sum: !!a && /Tournament summary/i.test(a.textContent), before: !!a && !!t && !!(a.compareDocumentPosition(t) & 4), n: (b.textContent.match(/Tournament summary/g) || []).length }; });
    ok(ORD.has && ORD.sum && ORD.before && ORD.n === 1, 'A3 ' + tag + ' v2481: the Tournament summary sits above the Tournament total, once', ORD);
    ok(R.rows.every(r => R.want[r.nm] === r.amt), 'A2 ' + tag + ' every figure is the event total engine\'s own', { rows: R.rows.map(r => [r.nm, r.amt]), want: R.want });
    ok(R.nums.every((v, i) => i === 0 || R.nums[i - 1] >= v) && /^T?1$/.test(R.rows[0].pos), 'A3 ' + tag + ' best first, places numbered (ties marked T)', { nums: R.nums, pos: R.rows.map(r => r.pos) });
    const pos = R.rows.find(r => /^\+/.test(r.amt)), neg = R.rows.find(r => /^[−-]/.test(r.amt));
    ok(!pos || !neg || pos.col !== neg.col, 'A4 ' + tag + ' ahead and behind are different colours', { pos: pos && pos.col, neg: neg && neg.col });
    ok(R.grp.length >= 1 && R.grp.every(g => g.radius >= 12 && (g.rows === 0 || g.av === g.rows)), 'A5 ' + tag + ' Each group\'s own games: a rounded tile per group, its players inside with circles', R.grp);
    ok(R.clip === 0 && !R.over && !R.sheetOver, 'A6 ' + tag + ' nothing is cut off or runs off the sheet', { clip: R.clip, over: R.over, sheet: R.sheetOver });
    if (W === 390) { try { await p.locator('#bg-et-total').screenshot({ path: '/tmp/v2111_total.png' }); const e = await p.$('#bg-et-groups'); if (e) await e.screenshot({ path: '/tmp/v2111_groups.png' }); } catch (e) {} }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
