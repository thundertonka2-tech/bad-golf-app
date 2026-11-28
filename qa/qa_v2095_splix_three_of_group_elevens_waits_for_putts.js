// qa/qa_v2095_splix_three_of_group_elevens_waits_for_putts.js -- real Chromium, phone size, real taps.
// Tyler, Kerbo Saturday 11/28:
//  A. Kevin's cart of 4 could not play Splix 6's "with just the three of them" -- the tile was greyed for a cart that
//     is not exactly 3. A cart of 3+ is now offered it (and Niners) and picks its three.
//  B. With putts tracked, the 11's keep / toss sheet popped on the last score, before the putts were in. It now waits
//     for the rest of the hole, and always opens on Next.
//   node qa/qa_v2095_splix_three_of_group_elevens_waits_for_putts.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const mk = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, geolocation: { latitude: 32.9, longitude: -96.4 }, permissions: ['geolocation'] }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.evaluate(() => { ['auth-modal', 'new-round-confirm-modal'].forEach(id => { const m = document.getElementById(id); if (m) m.style.display = 'none'; }); window.__toasts = []; const _s = showToast; showToast = function (m) { window.__toasts.push(String(m)); }; }); return p; };

  // ================= A. three-player games in a bigger cart =================
  let p = await mk();
  const R = await p.evaluate(() => ({
    splix: [2, 3, 4, 5].map(nn => [t2GameFits('splix-sixes', nn, 'group'), bgWhyNoFit('splix-sixes', nn, 'group')]),
    niners: [2, 3, 4, 5].map(nn => [t2GameFits('niners', nn, 'group'), bgWhyNoFit('niners', nn, 'group')]),
    sixes: [3, 4, 5].map(nn => [t2GameFits('sixes', nn, 'group'), bgWhyNoFit('sixes', nn, 'group')]),
    ryder: [4, 5].map(nn => t2GameFits('ryder-cup', nn, 'group')),
    dayLevel: [t2GameFits('splix-sixes', 9, 'day'), bgWhyNoFit('splix-sixes', 9, 'day')],
    spec: PARTICIPANT_GAME_KEYS.filter(s => s.key === 'splix-sixes' || s.key === 'niners').map(s => s.key + ':' + s.min + '-' + s.max) }));
  ok(R.splix[0][0] === false && /Needs 3 players in the group/.test(R.splix[0][1]) && R.splix.slice(1).every(x => x[0] === true && x[1] === ''), 'A1 Splix 6\'s: a cart of 3, 4 or 5 is offered it; a cart of 2 is told it needs 3', R.splix);
  ok(R.niners[0][0] === false && R.niners.slice(1).every(x => x[0] === true && x[1] === ''), 'A2 Niners: the same', R.niners);
  ok(R.sixes[0][0] === false && R.sixes[1][0] === true && R.sixes[2][0] === false && /exactly 4/.test(R.sixes[2][1]) && R.ryder.join() === 'true,false', 'A3 6\'s and Ryder Cup still need a cart of exactly 4 (unchanged)', { sixes: R.sixes, ryder: R.ryder });
  ok(R.spec.join() === 'splix-sixes:3-3,niners:3-3', 'A4 both games still take exactly three names in their picker', R.spec);
  // the cart's own games screen, 4 players
  const open = await p.evaluate(async () => {
    const players = [['Kevin', 'Wells', 14], ['Britt', 'Hogland', 7], ['Michael', 'Wells', 34], ['Tommy', 'Hall', 2]].map((x, i) => ({ id: 'grp' + i, name: x[0] + ' ' + x[1], hcp: x[2] }));
    state._t2GroupGamesConfig = { tid: 't1', gid: 'g2', dayNumber: 1 }; state._t2GroupSeeded = new Set(); state._t2GroupCount = players.length; state._t2GroupConfig = 'g2'; state._t2FieldLongPutt = true; state._t2GroupScramble = false; state._t2DayConfig = null; state.editingLiveRound = false; state.game = null;
    switchTab('setup', { skipActivePrompt: true }); document.getElementById('setup-no-game').style.display = 'none'; document.getElementById('setup-with-game').style.display = 'block';
    document.body.classList.add('t2-day-config'); document.body.classList.add('t2-group-config');
    await Promise.race([setupNewGameForm({ course: 'QA', pars: STANDARD_PARS.slice(), sis: DEFAULT_SI.slice(), tees: [], players: players.map(pl => ({ name: pl.name, hcp: pl.hcp })), games: {}, hcpRules: { basis: 'full', pct: 100 } }), new Promise(r => setTimeout(r, 6000))]);
    document.querySelectorAll('input[type="checkbox"][id^="game-"]').forEach(cb => { if (cb.checked) { cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true })); } });
    t2FilterGroupConfigGames(true); await new Promise(r => setTimeout(r, 300));
    const tile = (k) => { const cb = document.getElementById('game-' + k); const card = cb && cb.closest('.game-toggle'); return { shown: !!card && getComputedStyle(card).display !== 'none', disabled: !!cb.disabled, locked: !!card && /locked|gated/.test(card.className), why: card ? (card.querySelector('.bg-gate-why, .gate-why, .locked-why') || {}).innerText || '' : '', cls: card ? card.className : '' }; };
    return { n: getCurrentSetupPlayers().length, splix: tile('splix-sixes'), niners: tile('niners'), sixes: tile('sixes') };
  });
  ok(open.n === 4 && open.splix.shown && !open.splix.disabled && !/exactly 3/.test(open.splix.why), 'A5 on a cart of 4\'s own games screen the Splix 6\'s tile is open (it was greyed "needs exactly 3")', open);
  ok(open.niners.shown && !open.niners.disabled, 'A6 ...and so is Niners', open.niners);
  // tick it, pick three
  await p.evaluate(() => { const cb = document.getElementById('game-splix-sixes'); cb.closest('.game-toggle').scrollIntoView({ block: 'center' }); });
  await p.evaluate(() => { const cb = document.getElementById('game-splix-sixes'); cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(500);
  const pk = () => p.evaluate(() => { const pp = document.querySelector('#opts-splix-sixes .participant-picker'); return { picker: !!pp, label: pp ? (pp.querySelector('.pp-label') || {}).innerText.replace(/\s+/g, ' ') : '', chips: pp ? pp.querySelectorAll('.participant-chip').length : 0, on: Array.from((state.gameParticipants && state.gameParticipants['splix-sixes']) || []), toasts: window.__toasts.slice(-2) }; });
  let K = await pk();
  ok(K.picker && K.chips === 4 && K.on.length === 0 && /pick at least 3/.test(K.label), 'A7 ticking it shows all four names with nobody picked yet ("pick at least 3")', K);
  const tapChip = async (nm) => { await p.evaluate((nm) => { const c = document.querySelector('#opts-splix-sixes .participant-chip[data-name="' + nm + '"]'); c.scrollIntoView({ block: 'center' }); }, nm); await p.locator('#opts-splix-sixes .participant-chip[data-name="' + nm + '"]').tap(); await p.waitForTimeout(420); };
  await tapChip('Kevin Wells'); await tapChip('Britt Hogland'); K = await pk();
  ok(K.on.length === 2 && /need 1 more/.test(K.label), 'A8 two picked: "need 1 more"', K);
  const early = await p.evaluate(() => { window.__toasts = []; const s = gatherSetup(); return { saved: !!s, toasts: window.__toasts.slice() }; });
  ok(!early.saved && early.toasts.length >= 1, 'A9 it will not save with two', early);
  await tapChip('Tommy Hall'); K = await pk();
  ok(K.on.slice().sort().join() === 'Britt Hogland,Kevin Wells,Tommy Hall' && /3 selected/.test(K.label) && /✓/.test(K.label), 'A10 three picked: Kevin, Britt and Tommy are in, Michael is out', K);
  await p.evaluate(() => { window.__toasts = []; }); await tapChip('Michael Wells'); K = await pk();
  ok(K.on.length === 3 && K.toasts.some(t => /max 3/.test(t)), 'A11 a fourth name is refused ("max 3 players. Remove one first.")', K);
  const saved = await p.evaluate(() => { window.__toasts = []; const s = gatherSetup(); if (!s) return { none: true, toasts: window.__toasts }; const c = s.games.splixSixes; return { has: !!c, names: (c && c.participantNames) || null, parts: c && c.participants ? c.participants.length : null, players: s.players.length }; });
  ok(saved.has && saved.parts === 3 && saved.players === 4 && (saved.names || []).slice().sort().join() === 'Britt Hogland,Kevin Wells,Tommy Hall', 'A12 Save keeps Splix 6\'s for exactly those three of the four', saved);
  // and it scores: three in the game, the fourth untouched, points 6 a hole
  const calc = await p.evaluate(() => {
    const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4]; const players = ['Kevin Wells', 'Britt Hogland', 'Michael Wells', 'Tommy Hall'].map((nm, i) => ({ id: 'q' + i, name: nm, firstName: nm.split(' ')[0], hcp: 0 }));
    const scores = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => par + ((h + i) % 4 === 0 ? -1 : (h + i) % 3 === 0 ? 1 : 0)); });
    const g = { code: 'SPX95', players, scores, pars: PARS, sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], hcpRules: { pct: 100, holes: 18, noHandicaps: true }, games: { splixSixes: { mode: 'perpoint', net: false, value: 1, buyin: 0, payout: 'winner', participants: ['q0', 'q1', 'q3'], participantNames: ['Kevin Wells', 'Britt Hogland', 'Tommy Hall'] } } };
    const r = calcSplixSixes(g); if (!r) return { none: true };
    const m = r.money || {}; return { money: players.map(pl => Math.round((m[pl.id] || 0) * 100) / 100), sum: Math.round(players.reduce((a, pl) => a + (m[pl.id] || 0), 0) * 100) / 100, pts: r.points ? players.map(pl => r.points[pl.id] || 0) : null };
  });
  ok(!calc.none && calc.money[2] === 0 && Math.abs(calc.sum) < 0.01 && calc.money.some(v => v !== 0) && (!calc.pts || (calc.pts[2] === 0 && calc.pts[0] + calc.pts[1] + calc.pts[3] === 108)), 'A13 the round scores it for the three (6 points a hole between them, money adds to zero) and leaves the fourth at 0', calc);
  ok(p._errs.length === 0, 'A14 no page errors', p._errs);
  await p.context().close();

  // ================= B. the 11's sheet waits for the putts =================
  const start = (p, opt) => p.evaluate(async (opt) => {
    const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
    const players = ['Larry Perkins', 'Tyler OConnor', 'Gregory Jackson', 'Steve Miller'].map((nm, i) => ({ id: 'e' + i, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ')[1], hcp: [12, 5, 8, 10][i], rawHcp: [12, 5, 8, 10][i] }));
    const scores = {}, putts = {}; players.forEach((pl, i) => { scores[pl.id] = PARS.map((par, h) => h < 4 ? par + ((h + i) % 3 === 0 ? 1 : 0) : null); putts[pl.id] = PARS.map((par, h) => h < 4 ? 2 : null); });
    const g = { code: 'ELP95' + (opt.tag || ''), players, scores, puttsData: putts, pars: PARS, sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], hcpRules: { pct: 100, basis: 'full', holes: 18 }, games: { elevens: { net: true, mode: 'pool', value: 10, hcpPct: 100, payout: 'winner' } }, trackPutts: !!opt.putts, createdAt: Date.now() - 3600e3 };
    try { g.elevensData = {}; for (let h = 1; h <= 4; h++) { const G0 = bgElevensGames(g)[0]; G0.sides.forEach(sd => { const c = bgElevensCard(g, G0.cfg, sd, false); const r = c.byHole[h]; if (r && r.st === 'pending' && !r.forced) (g.elevensData[sd.key] = g.elevensData[sd.key] || {})[h] = { v: 'k', at: Date.now() - (20 - h) * 60000 }; }); } } catch (e) {}
    saveGame = async () => true; gpsResolveMyId = () => 'e1'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
    state.game = g; state.currentHole = 5; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 500));
    ['auth-modal', 'new-round-confirm-modal'].forEach(id => { const m = document.getElementById(id); if (m) m.style.display = 'none'; });
  }, opt);
  const sheet = (p) => p.evaluate(() => !!document.getElementById('bg-el-sheet'));
  const tapSel = async (p, sel, nth) => { await p.evaluate((a) => { const e = document.querySelectorAll(a[0])[a[1]]; if (e) e.scrollIntoView({ block: 'center' }); }, [sel, nth || 0]); await p.locator(sel).nth(nth || 0).tap({ timeout: 4000 }); await p.waitForTimeout(420); };
  const scoreAll = async (p) => { for (let i = 0; i < 4; i++) await tapSel(p, '#panel-score .sg[data-set="4"][data-pid="e' + i + '"]'); };
  // putts tracked: scores first
  p = await mk(); await start(p, { putts: true, tag: 'A' });
  await scoreAll(p);
  const sc = await p.evaluate(() => state.game.players.map(pl => state.game.scores[pl.id][4]));
  await p.waitForTimeout(2600);
  ok(sc.join() === '4,4,4,4' && !(await sheet(p)), 'B1 putts tracked: after the LAST score the keep / toss sheet does not pop while putts are still missing', { sc, sheet: await sheet(p) });
  const card = await p.evaluate(() => { const c = document.querySelector('#game-banners .bg-el-card'); return c ? c.innerText.replace(/\s+/g, ' ').slice(0, 200) : ''; });
  ok(/Keep|Toss|keep|toss/.test(card), 'B2 ...the 11\'s card on the Score screen still offers Keep / Toss for anyone who wants to answer now', card);
  // putts for the first three: still nothing
  const puttBtn = (i) => '#panel-score button[data-putt="inc"][data-pid="e' + i + '"]';
  for (let i = 0; i < 3; i++) { await tapSel(p, puttBtn(i)); await p.waitForTimeout(380); await tapSel(p, puttBtn(i)); }
  await p.waitForTimeout(2200);
  let pv = await p.evaluate(() => state.game.players.map(pl => state.game.puttsData[pl.id][4]));
  ok(pv.slice(0, 3).every(v => v != null) && pv[3] == null && !(await sheet(p)), 'B3 three players\' putts in, one to go: still no sheet', { pv, sheet: await sheet(p) });
  await tapSel(p, puttBtn(3)); await p.waitForTimeout(380); await tapSel(p, puttBtn(3));
  await p.waitForFunction(() => !!document.getElementById('bg-el-sheet'), null, { timeout: 5000 }).catch(() => {});
  pv = await p.evaluate(() => state.game.players.map(pl => state.game.puttsData[pl.id][4]));
  ok(pv.every(v => v != null) && (await sheet(p)), 'B4 once the last putt is in, the sheet opens by itself', { pv, sheet: await sheet(p) });
  ok(p._errs.length === 0, 'B5 no page errors', p._errs);
  await p.context().close();
  // putts tracked: Next before the putts
  p = await mk(); await start(p, { putts: true, tag: 'B' });
  await scoreAll(p); await p.waitForTimeout(2200);
  ok(!(await sheet(p)), 'B6 (again no sheet on the last score)');
  await p.evaluate(() => { window._bgAdvanceNextHole(); }); await p.waitForTimeout(500);
  const g1 = await p.evaluate(() => ({ sheet: !!document.getElementById('bg-el-sheet'), hole: state.currentHole }));
  ok(g1.sheet && g1.hole === 5, 'B7 tapping Next with putts still missing opens the sheet and stays on the hole', g1);
  await p.context().close();
  // putts tracked and already in before the last score
  p = await mk(); await start(p, { putts: true, tag: 'C' });
  await p.evaluate(() => { state.game.players.forEach(pl => { state.game.puttsData[pl.id][4] = 2; }); renderScoreEntry(); }); await p.waitForTimeout(300);
  await scoreAll(p);
  await p.waitForFunction(() => !!document.getElementById('bg-el-sheet'), null, { timeout: 5000 }).catch(() => {});
  ok(await sheet(p), 'B8 putts already entered: the sheet opens right after the last score, as before');
  await p.context().close();
  // putts not tracked: unchanged
  p = await mk(); await start(p, { putts: false, tag: 'D' });
  await scoreAll(p);
  await p.waitForFunction(() => !!document.getElementById('bg-el-sheet'), null, { timeout: 5000 }).catch(() => {});
  ok(await sheet(p), 'B9 a round that does not track putts: the sheet still opens after the last score');
  ok(p._errs.length === 0, 'B10 no page errors', p._errs);
  await p.context().close();
  await b.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + path.basename(FILE) + '  ' + (n - fails.length) + '/' + n);
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
