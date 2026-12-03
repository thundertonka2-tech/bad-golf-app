// qa/qa_v2182_flows_guests.js -- v2182 Tyler decisions Q22-Q25 (signed out = guest; no network).
//  Q22 a round a guest starts on this phone is his: the real Start round flow records it; its Games sheet offers Reopen and
//      Delete even when the guest has no name / is not on the card; Reopen lands editable; Delete removes it from his list;
//      without the record (or signed in) the same round stays view only.
//  Q23 guest Home Friends card: "Sign in to see your friends" + a Sign in button that opens sign-in.
//  Q24 guest push switches: greyed out (off, disabled, .45) under "Sign in to turn on notifications"; signed in they are live.
//  Q25 Tee times lists only real scheduled tee times -- a played ad-hoc round from the history is not on it.
//   node qa/qa_v2182_flows_guests.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.accept().catch(() => {}));
    await p.addInitScript(FXSRC);
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate((d) => { if (d) document.documentElement.setAttribute('data-theme', 'dark'); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); try { localStorage.removeItem('golf:me-name'); } catch (e) {} }, dark);
    const tap = async (sel, w = 500) => { await p.locator(sel).first().click({ timeout: 5000 }); await p.waitForTimeout(w); };

    // ---- Q22a: the real Start round flow records the guest's round on this phone
    await p.evaluate(() => switchTab('setup')); await tap('#btn-new-game', 1200);
    await p.fill('#course-search', 'Buffalo'); await p.waitForTimeout(900); await tap('.course-list-row', 2200);
    await p.fill('#players-list .first-name', 'Kevin'); await p.fill('#players-list .last-name', 'Wells'); await p.fill('#players-list .player-hcp', '9');
    for (const sel of ['[data-preset="standard"]', '#btn-default-si']) { try { await p.locator(sel).first().click({ timeout: 1500 }); await p.waitForTimeout(300); } catch (e) {} }
    await tap('#btn-pick-roster', 900); await tap('#roster-add-new', 400);   // a second player, added the way a guest does
    await p.locator('#roster-add-first').click(); await p.waitForTimeout(150); await p.keyboard.type('Greg'); await p.locator('#roster-add-last').click(); await p.waitForTimeout(150); await p.keyboard.type('Jackson');
    await p.locator('#roster-add-hcp').click(); await p.keyboard.type('12'); await tap('#roster-add-save', 50);
    await p.waitForFunction(() => document.getElementById('roster-add-save').textContent === 'Save player', null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(400); await tap('#roster-done-top', 700);
    await tap('#btn-start-round', 300);
    await p.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.offsetParent && b.textContent.trim() === 'Start anyway'), null, { timeout: 8000 }).catch(() => {});
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === 'Start anyway'); if (b) b.click(); });
    await p.waitForFunction(() => document.querySelector('.panel.active').id === 'panel-score' && !/Prepping your round/.test(document.body.innerText), null, { timeout: 40000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const A = await p.evaluate(() => { let a = []; try { a = JSON.parse(localStorage.getItem('golf:created-here') || '[]'); } catch (e) {} return { code: state.game && state.game.code, list: a, signed: isSignedIn() }; });
    ok(A.code && A.list.indexOf(A.code) >= 0 && !A.signed, tag + ' Q22 Start round as a guest records the round as made on this phone', A);
    await p.evaluate(() => { try { if (window.gpsView && gpsView.close) gpsView.close(); } catch (e) {} document.querySelectorAll('#gps-overlay.open').forEach(o => o.classList.remove('open')); document.body.classList.remove('gps-open'); });

    // ---- Q22b: ownership on the Games sheet (phone offline from here: reads fail at once instead of ~7 s retries)
    await ctx.setOffline(true);
    const B = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      uiConfirm = async () => true; saveGame = async () => true;
      const mk = (code) => { const g = __FX.round4(18); g.code = code; g.players = g.players.slice(0, 2); g.players[0].name = 'Kevin Wells'; g.players[1].name = 'Greg Jackson'; g.createdBy = 'Kevin Wells'; g.createdByUid = null; g.finishedAt = Date.now() - 3600e3; g.games = {}; return g; };
      const store = {}; ['GST01', 'GST02', 'GST03'].forEach(c => { store[c] = mk(c); localStorage.setItem('game:' + c, JSON.stringify(store[c])); });
      loadGame = async c => store[c] ? JSON.parse(JSON.stringify(store[c])) : null;
      localStorage.setItem('golf:me-name', 'Tyler OConnor');   // the guest named himself, but is not on the card (he kept score)
      const sheet = async (c) => { document.querySelectorAll('.modal-overlay').forEach(m => { if (m.querySelector('#rb-body')) m.remove(); }); await openRoundBetsSheet(c, 'Buffalo Creek Golf Club'); await sleep(300); const bd = document.getElementById('rb-body'); return { reopen: !!bd.querySelector('#rb-reopen'), del: !!bd.querySelector('#rb-delete'), viewOnly: !!bd.querySelector('#rb-viewonly') }; };
      out.before = await sheet('GST01'); out.canBefore = await bgCanReopenRound(store.GST01);
      bgMarkCreatedHere('GST01'); bgMarkCreatedHere('GST02');
      out.after = await sheet('GST01'); out.canAfter = await bgCanReopenRound(store.GST01);
      // Reopen -> the guest's own editable round
      document.getElementById('rb-reopen').click(); await sleep(2500);
      out.reopened = { fin: !!(state.game && state.game.finishedAt), view: state.viewOnlyMode, code: state.game && state.game.code, tab: document.querySelector('.panel.active').id };
      try { if (window.gpsView && gpsView.close) gpsView.close(); } catch (e) {} document.querySelectorAll('#gps-overlay.open').forEach(o => o.classList.remove('open')); document.body.classList.remove('gps-open');
      // Delete (remove from my list)
      out.del2 = await sheet('GST02'); await sleep(1100); document.getElementById('rb-delete').click(); for (let i = 0; i < 40 && (getHiddenRounds() || []).indexOf('GST02') < 0; i++) await sleep(150); await sleep(300);
      out.hidden = (getHiddenRounds() || []).indexOf('GST02') >= 0; out.sheetGone = !document.getElementById('rb-body');
      // a round NOT made here stays view only
      out.other = await sheet('GST03');
      // signed in, the phone record does not grant anything
      const s0 = isSignedIn, a0 = _authUser; isSignedIn = () => true; _authUser = { id: '99999999-9999-4999-8999-999999999999' };
      out.signedCan = await bgCanReopenRound(store.GST01); out.signedAcc = await bgRoundViewerAccess(store.GST01);
      isSignedIn = s0; _authUser = a0;
      document.querySelectorAll('.modal-overlay').forEach(m => { if (m.querySelector('#rb-body')) m.remove(); });
      return out; });
    ok(B.before.viewOnly && !B.before.reopen && !B.before.del && !B.canBefore, tag + ' Q22 not made here: view only (as before)', B);
    ok(B.after.reopen && B.after.del && !B.after.viewOnly && B.canAfter, tag + ' Q22 made here: the guest gets Reopen and Delete', B);
    ok(B.reopened.code === 'GST01' && !B.reopened.fin && !B.reopened.view && B.reopened.tab === 'panel-score', tag + ' Q22 Reopen lands on an editable Score screen', B);
    ok(B.del2.del && B.hidden && B.sheetGone, tag + ' Q22 Delete removes the round from the guest\'s list', B);
    ok(B.other.viewOnly && !B.other.del, tag + ' Q22 a round not made here is still view only', B);
    ok(B.signedCan === false && !B.signedAcc.manage, tag + ' Q22 signed in, the phone record grants nothing', B);

    // ---- Q23: Home Friends card
    await p.evaluate(() => { state.game = null; state.viewOnlyMode = false; switchTab('home'); });
    await p.waitForTimeout(1500);
    const H = await p.evaluate(async () => {
      const c = document.getElementById('home-crew-card'), bd = document.getElementById('home-board'); const btn = bd.querySelector('#home-friends-signin');
      const out = { text: c.innerText.replace(/\s+/g, ' ').trim(), btn: !!btn, btnH: btn ? Math.round(btn.getBoundingClientRect().height) : 0, hl: document.getElementById('home-highlights').hidden };
      let clicked = false; const a = document.getElementById('btn-account-action'); const o = a.onclick; a.addEventListener('click', () => { clicked = true; }, { once: true, capture: true });
      if (btn) btn.click(); out.clicked = clicked;
      await renderHomeBoard(); out.again = document.querySelectorAll('#home-friends-signin').length;
      return out; });
    ok(/Friends Sign in to see your friends Sign in/.test(H.text) && H.btn && H.btnH >= 40 && H.hl, tag + ' Q23 guest Friends card: "Sign in to see your friends" + Sign in', H);
    ok(H.clicked && H.again === 1, tag + ' Q23 the Sign in button opens sign-in; repaints keep one button', H);

    // ---- Q24: push switches
    const P = await p.evaluate(async () => {
      window._notifPrefsWired = false; await wireNotifPrefs();
      const ids = ['np-friend-starts', 'np-friend-completes', 'np-event-pushes', 'np-teetime-preview'];
      const st = () => ids.map(id => { const el = document.getElementById(id); const lb = el.closest('label'); return { id, dis: el.disabled, on: el.checked, op: getComputedStyle(lb).opacity }; });
      const note = document.getElementById('np-signin-note'); const first = document.getElementById('np-friend-starts').closest('label');
      const out = { guest: st(), note: note && note.textContent, noteBefore: !!(note && note.nextElementSibling === first) };
      // sign in -> live switches, no note
      const s0 = isSignedIn, a0 = _authUser, f0 = supa.from; isSignedIn = () => true; _authUser = { id: '11111111-1111-4111-8111-111111111111' };
      supa.from = (t) => ({ select() { return this; }, eq() { return this; }, maybeSingle: async () => ({ data: { friend_starts: false }, error: null }), upsert: async () => ({ error: null }) });
      await wireNotifPrefs(); out.signed = st(); out.noteGone = !document.getElementById('np-signin-note');
      isSignedIn = s0; _authUser = a0; supa.from = f0; await wireNotifPrefs(); out.back = st();
      return out; });
    ok(P.guest.every(x => x.dis && !x.on && Math.abs(parseFloat(x.op) - 0.45) < 0.01) && P.note === 'Sign in to turn on notifications' && P.noteBefore, tag + ' Q24 guest push switches greyed out under "Sign in to turn on notifications"', P);
    ok(P.signed.every(x => !x.dis && parseFloat(x.op) === 1) && P.signed[0].on === false && P.signed[1].on === true && P.noteGone, tag + ' Q24 signed in: live switches from the account, no note', P);
    ok(P.back.every(x => x.dis), tag + ' Q24 signed out again: greyed out again', P);

    // ---- Q25: Tee times
    const T = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      const d = new Date(); const ymd = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      localStorage.setItem('golf:me-name', 'Tyler OConnor');
      localStorage.setItem(KEY_TOURNEYS, JSON.stringify([{ id: 'tt-9', type: 'teetime', date: ymd, time: '08:10', course: 'Buffalo Creek Golf Club', createdBy: 'Tyler OConnor', players: 'Tyler OConnor', groupSize: 4, visibility: 'private' }]));
      getRecent = async () => [{ code: 'ADHOC1', course: 'Woodbridge Golf Club', players: 'Tyler OConnor, Kevin Wells', createdBy: 'Tyler OConnor', createdAt: Date.now() - 3600e3, finishedAt: Date.now() - 600e3, scoreLine: 'Tyler 80' }];
      switchTab('times'); await renderTimes(); await sleep(300);
      return [...document.querySelectorAll('#times-cal .times-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim()); });
    ok(T.length === 1 && /Buffalo Creek/.test(T[0]) && !T.some(r => /Woodbridge|Played/.test(r)), tag + ' Q25 Tee times: the scheduled tee time only, no ad-hoc played round', T);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2182_flows_guests ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
