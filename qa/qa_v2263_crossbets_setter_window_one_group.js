// qa_v2263_crossbets_setter_window_one_group.js -- real Chromium, phone sizes, real taps. Base: v2265.
// Tyler 12/12 15:35:
//  W. "whoever set a cross bet can remove it for a short window even if he is not in it" -- 15 minutes, remove only.
//     The server decides; the screen shows Remove + the minutes left only on a bet this account set, is not in, and
//     that carries the server's window stamp (setterUntil). No stamp (server change not applied / older bet) = today's
//     screen. When the server says the window has passed, plain words and the bet stays.
//  G. A tournament day with ONE group: no Cross bets row on the Edit sheet, no Cross bets button on the details card.
// The fake cloud answers like migrations/02_setter_remove_window.sql; tests/sql/run_sql_tests.sh proves the real SQL.
//   node qa_v2263_crossbets_setter_window_one_group.js golf-app.html [shotsDir]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const FX = [path.join(__dirname, 'fixtures_v2253_bunker86.json'), __dirname + '/fixtures_v2253_bunker86.json'].find(f => fs.existsSync(f));
  const G = JSON.parse(fs.readFileSync(FX, 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); return !!c; };
  const sect = async (name, fn) => { try { await fn(); } catch (e) { ok(false, name + ': section stopped: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); } };
  const mk = async (W, theme) => { const ctx = await b.newContext({ viewport: { width: W, height: W === 320 ? 568 : 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 2 : 1 }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' }); await p.evaluate((t) => { document.documentElement.setAttribute('data-theme', t); window.__toasts = []; showToast = (m) => { window.__toasts.push(String(m)); }; }, theme); return p; };
  const shot = async (p, name, sel) => { if (!SH) return; try { fs.mkdirSync(SH, { recursive: true }); await p.locator(sel).first().screenshot({ path: path.join(SH, name + '.jpg'), type: 'jpeg', quality: 82 }); } catch (e) {} };

  const install = (p, o) => p.evaluate((o) => {
    const names = ['Tyler OConnor', 'Gregory Jackson', 'Hunter Montgomery', 'Christopher Wellington', 'Kevin Wells', 'Bo Peterson', 'Britt Hogland', 'Kevin Brewer'];
    const pl = names.map((nm, i) => ({ id: 'p' + i, display_name: nm, handicap: 8 + i, user_id: 'u' + i }));
    const me = o.me || 'u1';   // Gregory Jackson
    const now = Date.now(), MIN = 60000;
    const bet = (nm, by, o2) => Object.assign({ kind: 'stroke', names: nm, value: 5, net: true, per: false, format: 'stroke', segments: 'o', by: pl.find(x => x.user_id === by).display_name, byUid: by }, o2);
    const bets = {
      a: bet(['Tyler OConnor', 'Britt Hogland'], 'u1', { savedAt: now - 3 * MIN, setterUntil: now + 12 * MIN - 5000 }),          // mine, 12 min left
      b: bet(['Hunter Montgomery', 'Kevin Brewer'], 'u1', { savedAt: now - 16 * MIN, setterUntil: now - MIN }),                 // mine, window over
      c: bet(['Tyler OConnor', 'Kevin Wells'], 'u1', { savedAt: now - 2 * MIN }),                                               // mine, no stamp (server change not applied)
      d: bet(['Bo Peterson', 'Christopher Wellington'], 'u0', { savedAt: now - 2 * MIN, setterUntil: now + 13 * MIN }),         // someone else's
      e: bet(['Gregory Jackson', 'Bo Peterson'], 'u1', { savedAt: now - 2 * MIN, setterUntil: now + 13 * MIN }),                // mine AND I am in it
      f: bet(['Christopher Wellington', 'Kevin Wells'], 'u1', { savedAt: now - 20 * MIN, setterUntil: now + 5 * MIN, _srvPassed: true })   // this phone's clock is slow: the server says the window passed
    };
    const SRV = window.__srv = { T: { id: 't1', name: 'QA Classic', num_days: 1, status: 'live', commissioner_id: 'org', settings: { crossBets: { 1: bets } } }, mode: o.server || 'new' };
    const K = s => String(s || '').trim().toLowerCase();
    t2GetPlayers = async () => pl; t2GetDays = async () => [{ id: 'd1', day_number: 1 }];
    t2GetGroups = async () => [{ id: 'g1', group_number: 1, game_code: 'C1' }, { id: 'g2', group_number: 2, game_code: 'C2' }];
    t2GetMembersForGroups = async () => ({ g1: pl.slice(0, 4).map(x => ({ tournament_player_id: x.id })), g2: pl.slice(4).map(x => ({ tournament_player_id: x.id })) });
    t2Get = async () => JSON.parse(JSON.stringify(SRV.T)); t2CanManage = () => me === 'org'; _authUser = { id: me }; isAdmin = () => false; uiConfirm = async () => true;
    window.__rpc = [];
    supa = { rpc: async (fn, a) => {
      if (fn !== 'bg_t2_crossbets_remove') return { data: null, error: { message: 'offline' } };
      window.__rpc.push([fn, a.p_id]);
      const bt = SRV.T.settings.crossBets[1][a.p_id]; if (!bt) return { data: { ok: false, reason: 'no_bet' }, error: null };
      const mine = pl.filter(x => x.user_id === me).map(x => K(x.display_name));
      if (me !== 'org' && !bt.names.map(K).some(k => mine.indexOf(k) >= 0)) {
        if (SRV.mode === 'old' || bt.byUid !== me) return { data: { ok: false, reason: 'not_yours' }, error: null };
        if (bt._srvPassed || Date.now() > bt.savedAt + 15 * 60000) return { data: { ok: false, reason: 'window_passed' }, error: null };
      }
      bt.off = true; return { data: { ok: true }, error: null };
    } };
    window.__toasts = []; window.__t = JSON.parse(JSON.stringify(SRV.T));
  }, o || {});
  const open = p => p.evaluate(async () => { document.querySelectorAll('#t2-xbets-ov').forEach(x => x.remove()); await openT2CrossBetsEditor(window.__t, 1, null, { from: 'hub' }); await new Promise(r => setTimeout(r, 500)); return !!document.getElementById('t2-xbets-ov'); });
  const rows = p => p.evaluate(() => { const o = {}; document.querySelectorAll('#t2-xbets-ov #t2xb-list .bg-xb-bet').forEach(x => { const t = x.innerText.replace(/\s+/g, ' ').trim(); const m = t.match(/([A-Z][a-z]+) v ([A-Z][a-z]+)/); const s = x.querySelector('.bg-xb-setter'); o[m ? m[1] + '-' + m[2] : t] = { rm: !!x.querySelector('.t2xb-rm'), ed: !!x.querySelector('.t2xb-ed'), line: s ? s.textContent.trim() : '' }; }); return o; });
  const tapRm = async (p, who) => { await p.evaluate((who) => { const x = [...document.querySelectorAll('#t2-xbets-ov #t2xb-list .bg-xb-bet')].find(e => e.innerText.replace(/\s+/g, ' ').indexOf(who) >= 0); x.querySelector('.t2xb-rm').setAttribute('data-qa', 'go'); x.scrollIntoView({ block: 'center' }); }, who); await p.locator('#t2-xbets-ov .t2xb-rm[data-qa="go"]').tap({ timeout: 4000 }); await p.waitForTimeout(450); };

  // ================= W. the setter's 15 minutes =================
  for (const [W, theme] of [[390, 'light'], [320, 'dark']]) await sect('W @' + W, async () => {
    const tag = '@' + W + ' ' + theme; const p = await mk(W, theme);
    await install(p, {}); ok(await open(p), 'W1 ' + tag + ' the Cross games screen opens for a player');
    let R = await rows(p);
    ok(R['Tyler-Britt'] && R['Tyler-Britt'].rm && !R['Tyler-Britt'].ed && R['Tyler-Britt'].line === 'You set this — you can remove it for 12 more min', 'W2 ' + tag + ' a game he set 3 minutes ago between two other players: Remove is there (no Change), with "you can remove it for 12 more min"', R['Tyler-Britt']);
    ok(R['Hunter-Kevin'] && !R['Hunter-Kevin'].rm && !R['Hunter-Kevin'].ed && !R['Hunter-Kevin'].line, 'W3 ' + tag + ' a game he set 16 minutes ago: nothing', R['Hunter-Kevin']);
    ok(R['Tyler-Kevin'] && !R['Tyler-Kevin'].rm && !R['Tyler-Kevin'].line, 'W4 ' + tag + ' a game with no window stamp from the server (change not applied yet / older game): nothing, as today', R['Tyler-Kevin']);
    ok(R['Bo-Christopher'] && !R['Bo-Christopher'].rm && !R['Bo-Christopher'].line, 'W5 ' + tag + ' someone else\'s fresh bet: nothing', R['Bo-Christopher']);
    ok(R['Gregory-Bo'] && R['Gregory-Bo'].rm && R['Gregory-Bo'].ed && !R['Gregory-Bo'].line, 'W6 ' + tag + ' a game he set AND is in: his usual Change + Remove, no countdown line', R['Gregory-Bo']);
    const L = await p.evaluate(() => { const ov = document.getElementById('t2-xbets-ov'), m = ov.querySelector('.modal').getBoundingClientRect(); const s = ov.querySelector('.bg-xb-setter'); if (!s) return null; s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(), rm = s.closest('.bg-xb-bet').querySelector('.t2xb-rm').getBoundingClientRect(); return { in: r.left >= m.left - 1 && r.right <= m.right + 1 && rm.right <= m.right + 1, rmW: Math.round(rm.width), rmH: Math.round(rm.height), fs: parseFloat(getComputedStyle(s).fontSize), over: document.documentElement.scrollWidth > innerWidth + 1, sc: document.getElementById('t2xb-scroll').scrollWidth > document.getElementById('t2xb-scroll').clientWidth + 1 }; });
    ok(L && L.in && L.rmW >= 44 && L.rmH >= 44 && L.fs >= 12 && !L.over && !L.sc, 'W7 ' + tag + ' the line and the 44px Remove sit inside the sheet; nothing drags sideways', L);
    if (W === 390) { await p.evaluate(() => { document.getElementById('t2xb-scroll').scrollTop = 0; }); await shot(p, '10_setter_can_remove_for_15_min_after', '#t2-xbets-ov .modal'); }
    // the server says the window has passed (this phone's clock is slow)
    await tapRm(p, 'Christopher v Kevin'); R = await rows(p); let T = await p.evaluate(() => window.__toasts.slice(-1)[0]);
    ok(/15 minutes to remove a game you set are up/.test(T || '') && R['Christopher-Kevin'], 'W8 ' + tag + ' the server refuses (window passed): plain words, the game stays on the list', { T, there: !!R['Christopher-Kevin'] });
    // inside the window: removed
    await tapRm(p, 'Tyler v Britt'); R = await rows(p); const srv = await p.evaluate(() => ({ off: window.__srv.T.settings.crossBets[1].a.off === true, rpc: window.__rpc.slice() }));
    ok(!R['Tyler-Britt'] && srv.off && srv.rpc.some(x => x[1] === 'a'), 'W9 ' + tag + ' inside the window Remove takes the game off', { srv, left: Object.keys(R) });
    if (W === 390) {
      // the minutes run out while the screen is open
      await install(p, {}); await open(p);
      await p.evaluate(() => { const _n = Date.now.bind(Date); const jump = 13 * 60000; Date.now = () => _n() + jump; });
      await p.waitForTimeout(21500); R = await rows(p);
      ok(R['Tyler-Britt'] && !R['Tyler-Britt'].rm && !R['Tyler-Britt'].line, 'W10 ' + tag + ' when the 15 minutes run out with the screen open, the line and the button go away on their own', R['Tyler-Britt']);
      // the server change is not applied: no bet carries the stamp -> exactly today's screen, no errors
      await p.evaluate(() => { Date.now = Date.now; });
    }
    ok(p._errs.length === 0, 'W11 ' + tag + ' no page errors', p._errs);
    await p.context().close();
  });
  await sect('W organizer', async () => {
    const p = await mk(390, 'light'); await install(p, { me: 'org' }); await open(p); const R = await rows(p);
    ok(Object.keys(R).length === 6 && Object.values(R).every(x => x.rm && x.ed && !x.line), 'W12 the organizer: Change + Remove on every game as before, no countdown line', R);
    await p.context().close();
  });

  // ================= G. one group that day =================
  const PLY = '96c81a63-a969-483f-acd4-887758ee1053', MGR = '577b3347-c4ca-4a07-bba1-ff5a7174c3e4';
  const round = (p, o) => p.evaluate(async (o) => {
    const g = JSON.parse(JSON.stringify(o.G));
    _authUser = { id: o.uid, email: 'qa@x' }; isAdmin = () => false; saveGame = async () => true; gpsResolveMyId = () => 't2p1-1797015294758-ze9s';
    window.__calls = []; openT2GroupSideBets = async (code) => { window.__calls.push('group:' + code); };
    try { _bgT2OneGrpMemo = {}; } catch (e) {}
    t2GetDays = async () => [{ id: 'D1', day_number: 1 }];
    t2GetGroups = async () => { if (o.groups === 'fail') throw new Error('offline'); return o.groups === 1 ? [{ id: 'g1', group_number: 1, game_code: 'BUNKER86' }, { id: 'g2', group_number: 2, game_code: null }] : [{ id: 'g1', group_number: 1, game_code: 'BUNKER86' }, { id: 'g2', group_number: 2, game_code: 'X2' }]; };
    t2GetMembersForGroups = async () => (o.groups === 1 ? { g1: [{ tournament_player_id: 'a' }, { tournament_player_id: 'b' }], g2: [] } : { g1: [{ tournament_player_id: 'a' }], g2: [{ tournament_player_id: 'c' }] });
    _t2Current = null; _t2HubReturn = null; document.querySelectorAll('#t2-settings-hub,#bg-redit-ov,#t2-xbets-ov').forEach(x => x.remove());
    state.game = g; state.currentHole = 12; state.viewOnlyMode = false; switchTab('score'); try { renderScoreEntry(); } catch (e) {} await new Promise(r => setTimeout(r, 800));
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    const b = document.getElementById('btn-edit-settings-score'); b.style.display = ''; b.click(); await new Promise(r => setTimeout(r, 1700));
    const ov = document.getElementById('bg-redit-ov');
    const r = { sheet: !!ov, rows: ov ? [...ov.querySelectorAll('.bg-redit-b')].map(x => x.querySelector('.t2-step-lbl').childNodes[0].textContent.trim()).join('|') : '', calls: window.__calls.slice() };
    if (ov) ov.remove(); return r;
  }, Object.assign({ G }, o));
  await sect('G sheet', async () => {
    const p = await mk(390, 'light');
    let r = await round(p, { uid: PLY, groups: 1 });
    ok(!r.sheet && r.calls.join() === 'group:BUNKER86', 'G1 one group that day, a player taps Edit: straight to his group editor (no sheet, no Cross games)', r);
    r = await round(p, { uid: MGR, groups: 1 });
    ok(r.sheet && r.rows === 'Edit my group|Edit tournament', 'G2 one group that day, the organizer: Edit my group + Edit tournament only', r);
    r = await round(p, { uid: PLY, groups: 2 });
    ok(r.sheet && r.rows === 'Edit my group|Cross games', 'G3 two groups: the player still gets Edit my group + Cross games', r);
    r = await round(p, { uid: MGR, groups: 2 });
    ok(r.sheet && r.rows === 'Edit my group|Edit tournament|Cross games', 'G4 two groups: the organizer still gets all three', r);
    r = await round(p, { uid: PLY, groups: 'fail' });
    ok(r.sheet && r.rows === 'Edit my group|Cross games', 'G5 the groups could not be read (no signal): the option stays', r);
    ok(p._errs.length === 0, 'G6 no page errors', p._errs);
    await p.context().close();
  });
  for (const [W, theme] of [[390, 'light'], [320, 'dark']]) await sect('G card @' + W, async () => {
    const tag = '@' + W + ' ' + theme; const p = await mk(W, theme);
    const card = (groups, withBets) => p.evaluate(async (o) => {
      try { _bgT2OneGrpMemo = {}; } catch (e) {}
      const names = ['Tyler OConnor', 'Gregory Jackson', 'Hunter Montgomery', 'Christopher Wellington'];
      const ev = { id: 't1', name: 'QA Classic', num_days: 1, status: 'setup', commissioner_id: 'org', settings: { dayGames: { 1: {} }, crossBets: o.withBets ? { 1: { x: { kind: 'match', names: ['Tyler OConnor', 'Bo Peterson'], value: 5, net: true, by: 'Tyler OConnor', byUid: 'u0', savedAt: 5 } } } : {} } };
      t2GetDays = async () => [{ id: 'd1', day_number: 1 }];
      t2GetGroups = async () => (o.groups === 1 ? [{ id: 'g1', group_number: 1 }] : [{ id: 'g1', group_number: 1 }, { id: 'g2', group_number: 2 }]);
      t2GetMembersForGroups = async () => (o.groups === 1 ? { g1: [{ tournament_player_id: 'p0' }] } : { g1: [{ tournament_player_id: 'p0' }], g2: [{ tournament_player_id: 'p4' }] });
      t2GetPlayers = async () => names.map((nm, i) => ({ id: 'p' + i, display_name: nm, handicap: 9, user_id: 'u' + i })); t2GetGroupMembers = async () => []; getCourseScorecard = async () => null;
      t2CanManage = () => false; _authUser = { id: 'u1' };
      bgOpenT2Details({ course: 'QA Course', t2Det: { ev, dayId: 'd1', dayNum: 1, date: '2026-12-19', myGid: 'g1', grp: 1 }, t2Tile: { name: 'QA Classic', tee: '9:10 AM', grp: 1, nGroups: o.groups, who: names.join(', ') } });
      await new Promise(r => setTimeout(r, 700));
      const sec = document.querySelector('#bg-rd-ov .bg-rd-betsec'); const xb = sec.querySelector('.bg-rd-xb');
      return { xb: !!xb && xb.getBoundingClientRect().height > 0, none: !!sec.querySelector('.bg-rd-xbnone'), heads: [...sec.querySelectorAll('.bg-rd-h')].map(x => x.textContent), bets: sec.querySelectorAll('.bg-rd-bet').length, over: document.documentElement.scrollWidth > innerWidth + 1 };
    }, { groups, withBets });
    let D = await card(1, false);
    ok(!D.xb && !D.none && D.heads.indexOf('Cross games') < 0 && !D.over, 'G7 ' + tag + ' details card, one group that day: no Cross games button, no empty Cross games section', D);
    D = await card(1, true);
    ok(!D.xb && D.bets === 1 && D.heads.indexOf('Cross games') >= 0, 'G8 ' + tag + ' one group, but a game is already on the event: it stays listed, still no button', D);
    D = await card(2, false);
    ok(D.xb && D.none && D.heads.indexOf('Cross games') >= 0, 'G9 ' + tag + ' two groups: the Cross games button is there as before', D);
    ok(p._errs.length === 0, 'G10 ' + tag + ' no page errors', p._errs);
    await p.context().close();
  });

  await b.close();
  console.log((fails.length ? (fails.length + ' FAILED of ' + n) : ('ALL ' + n + ' CHECKS PASSED')) + '  (qa_v2263_crossbets_setter_window_one_group on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
