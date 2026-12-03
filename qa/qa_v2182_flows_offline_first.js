// qa/qa_v2182_flows_offline_first.js -- v2182 Tyler decision Q17: with the cloud not answering (requests held open, the
// golf-course case) the round you're playing shows the phone's copy at once and refreshes quietly when the cloud answers.
//   A Games sheet of the live round paints from state.game in < 1.5 s (was: never, while the network hung); a NEWER cloud
//     row adopted by pollGameOnce redraws it; an OLDER cloud row is refused -- the sheet and the round keep the newer
//     scores (never stale over newer); nothing new -> the sheet is not touched.
//   B Tee times paints from the phone's stored schedule in < 1 s; the full pass paints over it when it lands; an older
//     render never paints over a newer one.
//   C Tournament home of the live round's event: last good copy at once (inert, "Showing this phone's copy"), the real
//     render replaces it; reads failing -> the copy stays with an "Offline" line (not an emptied home); a newer good
//     render becomes the next copy; ✕ during the wait is kept.
//   node qa/qa_v2182_flows_offline_first.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
    const held = []; await ctx.route(/supabase\.co/, r => { held.push(r); });   // the cloud never answers
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.accept().catch(() => {}));
    await p.addInitScript(FXSRC);
    await p.goto('file://' + FILE, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); }, dark);

    // ---------------- A. Games sheet ----------------
    const A = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {}; const _safeGet0 = safeGet;
      const g = __FX.round4(12); __FX.stub('T'); g.teeYards = { Blue: Array(18).fill(380) }; g.updatedAt = Date.now() - 60000;
      state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await sleep(400);
      const painted = async () => { const t0 = performance.now(); openRoundBetsSheet(g.code, 'QA'); while (performance.now() - t0 < 6000) { const bd = document.getElementById('rb-body'); if (bd && !bd.querySelector('.bg-inline-load') && bd.innerText.length > 40) break; await sleep(40); } return Math.round(performance.now() - t0); };
      const closeAll = () => document.querySelectorAll('.modal-overlay').forEach(m => { if (m.querySelector('#rb-body')) m.remove(); });
      // A1: the network hangs (no stub on pollGameOnce): paint fast, no redraw
      out.ms1 = await painted(); const ov1 = document.getElementById('rb-body'); await sleep(1500);
      out.same1 = document.getElementById('rb-body') === ov1; out.txt1 = ov1.innerText.length; closeAll();
      // A2: the cloud answers with a NEWER row (another phone scored hole 13) -> adopted -> the sheet redraws
      const newer = JSON.parse(JSON.stringify(g)); newer.scores.G[12] = 9; newer.scores.S[12] = 4; newer.scores.T[12] = 4; newer.scores.L[12] = 5; newer.updatedAt = Date.now();
      safeGet = async (k) => (k === 'game:' + g.code) ? JSON.stringify(newer) : null;
      out.ms2 = await painted(); const b2 = document.getElementById('rb-body'); const ov2 = b2.closest('.modal-overlay'); ov2.scrollTop = 40; await sleep(1200);
      const b2b = document.getElementById('rb-body');
      out.redrawn = b2b !== b2 && document.querySelectorAll('#rb-body').length === 1; out.adopted = state.game.scores.G[12] === 9 && state.game !== g;
      out.has13 = /\b13\b/.test(b2b.closest('.modal-overlay').innerText); closeAll();
      // A3: the cloud answers with an OLDER row (missing hole 13 + 12) -> refused: the round and the sheet keep the newer scores
      const cur = state.game; const older = JSON.parse(JSON.stringify(cur)); older.scores.G[12] = null; older.scores.G[11] = null; older.updatedAt = cur.updatedAt - 50000;
      safeGet = async (k) => (k === 'game:' + cur.code) ? JSON.stringify(older) : null;
      out.ms3 = await painted(); const b3 = document.getElementById('rb-body'); await sleep(1200);
      out.kept = state.game === cur && state.game.scores.G[12] === 9 && state.game.scores.G[11] != null; out.same3 = document.getElementById('rb-body') === b3; closeAll();
      safeGet = _safeGet0; return out; });
    ok(A.ms1 < 1500 && A.txt1 > 40, tag + ' A1 Games sheet of the live round paints from the phone in < 1.5 s while the cloud hangs', A);
    ok(A.same1, tag + ' A1 no answer -> the sheet is left alone', A);
    ok(A.ms2 < 1500 && A.redrawn && A.adopted, tag + ' A2 a newer cloud row is adopted and the sheet redraws once', A);
    ok(A.ms3 < 1500 && A.kept && A.same3, tag + ' A3 an older cloud row is refused: newer scores kept, the sheet not redrawn', A);

    // ---------------- B. Tee times ----------------
    const B = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const d = new Date(); const ymd = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      localStorage.setItem('golf:me-name', 'Tyler OConnor');
      localStorage.setItem(KEY_TOURNEYS, JSON.stringify([{ id: 'tt-1', type: 'teetime', date: ymd, time: '08:10', course: 'Buffalo Creek Golf Club', createdBy: 'Tyler OConnor', players: 'Tyler OConnor, Kevin Wells', groupSize: 4, visibility: 'private' }]));
      switchTab('home'); await sleep(200);
      let t0 = performance.now(); switchTab('times'); await renderTimes(); out.ms = Math.round(performance.now() - t0);
      out.rows = [...document.querySelectorAll('#times-cal .times-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim());
      // the full pass lands later (friends + a newer schedule) and paints over the quick one
      _timesEnsureFriends = async () => { await sleep(900); return []; };
      const later = JSON.parse(localStorage.getItem(KEY_TOURNEYS)); later.push({ id: 'tt-2', type: 'teetime', date: ymd, time: '09:30', course: 'Woodbridge', createdBy: 'Tyler OConnor', players: 'Tyler OConnor', groupSize: 4, visibility: 'private' });
      getTourneys = async () => { await sleep(1200); return later; };
      t0 = performance.now(); await renderTimes(); out.ms2 = Math.round(performance.now() - t0); out.rowsQuick = document.querySelectorAll('#times-cal .times-row').length;
      await sleep(3600); out.rowsFull = document.querySelectorAll('#times-cal .times-row').length;
      // an older render never paints over a newer one: r1 slow (2 rows), r2 fast (1 row) -> 1 row stays
      let k = 0; getTourneys = async () => { k++; if (k === 1) { await sleep(1500); return later; } return later.slice(0, 1); }; _timesEnsureFriends = async () => [];
      const r1 = renderTimes(); await sleep(100); const r2 = renderTimes(); await r2; await sleep(2200);
      out.order = document.querySelectorAll('#times-cal .times-row').length;
      return out; });
    ok(B.ms < 1000 && B.rows.length === 1 && /Buffalo Creek/.test(B.rows[0]), tag + ' B Tee times paints the stored tee time in < 1 s while the cloud hangs', B);
    ok(B.ms2 < 1000 && B.rowsQuick === 1 && B.rowsFull === 2, tag + ' B the full pass paints over the phone copy when it lands', B);
    ok(B.order === 1, tag + ' B an older (slower) render never paints over a newer one', B);

    // ---------------- C. Tournament home ----------------
    const C = await p.evaluate(async (EV) => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      const X = __FX.loadFixture(EV, 'PINE27', 'g1b'); const T = X.T;
      state.game = X.g; state.viewOnlyMode = false; switchTab('score'); await sleep(200);
      const players = (EV.rounds || []).flatMap(r => r.data.players.map(pl => ({ id: 'tp-' + pl.id, tournament_id: T.id, user_id: null, display_name: pl.name, handicap: pl.hcp, team: 'A' })));
      const good = (label, v) => async () => { const r = await _bgRead(async () => ({ data: v, error: null }), label); return r.ok ? r.data : []; };
      const bad = (label) => async () => { const r = await _bgRead(async () => ({ data: null, error: new Error('offline') }), label); return r.ok ? r.data : []; };
      const wire = (mode, pl) => {
        t2EnsureFreshSession = async () => {};
        t2GetX = mode === 'bad' ? (async () => { const r = await _bgRead(async () => ({ data: null, error: new Error('offline') }), 't2Get'); return { ok: false, data: null }; }) : (async () => ({ ok: true, data: T }));
        t2GetPlayers = mode === 'bad' ? bad('t2GetPlayers') : good('t2GetPlayers', pl);
        t2GetDays = mode === 'bad' ? bad('t2GetDays') : good('t2GetDays', [{ id: 'd1', tournament_id: T.id, day_number: 1, play_date: '2026-12-02' }]);
        t2GetGroups = mode === 'bad' ? bad('t2GetGroups') : good('t2GetGroups', []);
        t2GetGroupMembers = mode === 'bad' ? bad('t2GetGroupMembers') : good('t2GetGroupMembers', []);
        t2GetMatches = async () => [];
      };
      const body = () => document.getElementById('t2-home-body'), modal = () => document.getElementById('t2-home-modal');
      const closeHome = () => { modal().classList.remove('show'); };
      // C1: first open online -> real render, kept as the phone's copy
      wire('good', players); await openT2Home(T.id); await sleep(300);
      out.firstShown = modal().classList.contains('show'); out.firstLen = body().innerText.length; out.snap1 = !!_bgT2SnapGet(T.id); out.hasName = body().innerText.indexOf(players[0].display_name) >= 0;
      closeHome();
      // C2: the cloud hangs -> the copy at once, inert, "updating"
      let release; const gate = new Promise(r => { release = r; });
      wire('good', players); t2GetX = async () => { await gate; return { ok: true, data: T }; };
      const t0 = performance.now(); const pOpen = openT2Home(T.id); await sleep(50);
      out.c2ms = Math.round(performance.now() - t0); out.c2shown = modal().classList.contains('show');
      const sn = body().querySelector(':scope > .bg-t2-snap'); out.c2snap = !!sn; out.c2inert = !!(sn && sn.hasAttribute('inert')); out.c2note = (body().querySelector('.bg-t2-snap-note') || {}).textContent || '';
      out.c2name = body().innerText.indexOf(players[0].display_name) >= 0;
      // the cloud answers with a NEWER roster (a late add) -> the real render replaces the copy, and becomes the next copy
      const pl2 = players.concat([{ id: 'tp-new', tournament_id: T.id, user_id: null, display_name: 'Zed Newguy', handicap: 9, team: 'A' }]);
      t2GetPlayers = good('t2GetPlayers', pl2); release(); await pOpen; await sleep(300);
      out.c2real = !body().querySelector('.bg-t2-snap') && body().innerText.indexOf('Zed Newguy') >= 0; out.c2snapNew = ((_bgT2SnapGet(T.id) || {}).html || '').indexOf('Zed Newguy') >= 0;
      closeHome();
      // C3: offline (every event read fails) -> the NEWEST copy stays, with the Offline line, not an emptied home
      wire('bad'); await openT2Home(T.id); await sleep(300);
      out.c3shown = modal().classList.contains('show'); out.c3snap = !!body().querySelector(':scope > .bg-t2-snap'); out.c3off = !!body().querySelector('.bg-t2-snap-note.is-off');
      out.c3new = body().innerText.indexOf('Zed Newguy') >= 0; out.c3retry = !!_bgT2SnapRetry;
      // C4: back online -> the retry gets through (call the tick directly instead of waiting 30 s)
      wire('good', pl2); window.dispatchEvent(new Event('online')); await sleep(800);
      out.c4real = !body().querySelector('.bg-t2-snap') && body().innerText.indexOf('Zed Newguy') >= 0;
      // C5: ✕ while the copy is up -> stays closed when the slow read lands
      closeHome(); await sleep(50); let rel2; const gate2 = new Promise(r => { rel2 = r; }); t2GetX = async () => { await gate2; return { ok: true, data: T }; };
      const p5 = openT2Home(T.id); await sleep(50); out.c5up = modal().classList.contains('show');
      document.getElementById('t2-home-close').click(); await sleep(50); rel2(); await p5; await sleep(300);
      out.c5closed = !modal().classList.contains('show');
      // C6: not the live round's event -> no copy shown
      state.game = null; wire('good', pl2); t2GetX = async () => { await sleep(400); return { ok: true, data: T }; }; closeHome();
      const p6 = openT2Home(T.id); await sleep(60); out.c6none = !body().querySelector('.bg-t2-snap'); await p6; closeHome();
      await sleep(31000 * 0); out.timerLeft = !!_bgT2SnapRetry;
      return out; }, EV);
    ok(C.firstShown && C.snap1 && C.hasName, tag + ' C1 a good Tournament home render is kept as the phone copy', C);
    ok(C.c2ms < 300 && C.c2shown && C.c2snap && C.c2inert && /phone/.test(C.c2note) && C.c2name, tag + ' C2 hanging cloud: the phone copy shows at once, inert, "updating"', C);
    ok(C.c2real && C.c2snapNew, tag + ' C2 the real render replaces the copy and becomes the next copy', C);
    ok(C.c3shown && C.c3snap && C.c3off && C.c3new && C.c3retry, tag + ' C3 offline: the newest phone copy stays with the Offline line (no emptied home), retry armed', C);
    ok(C.c4real, tag + ' C4 back online: the retry replaces the copy with the real home', C);
    ok(C.c5up && C.c5closed, tag + ' C5 a ✕ tap while the copy is up is kept when the slow read lands', C);
    ok(C.c6none, tag + ' C6 an event that is not the round being played gets no copy', C);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2182_flows_offline_first ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
