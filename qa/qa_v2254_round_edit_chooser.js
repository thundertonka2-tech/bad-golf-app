// qa/qa_v2254_round_edit_chooser.js -- Tyler 12/11: "add an option when you click edit during the round that if you are an
// admin for the round, it has two buttons, edit group, and edit tournament ... On the tournament edit screen we need to add
// a back button that takes them back to the scoring screen where they started."
//   - commissioner / event admin: Edit (score pencil, Board, GPS gear) opens Edit my group | Edit tournament
//   - anyone else: straight to his group, as before
//   - the tournament editor opened from a round says "Back to scoring" and lands on the same hole; Save does too;
//     opened from the Tournaments list it keeps its plain Back
//   - phone widths, light + dark, no sideways scroll, rows look like the tournament editor's rows
//   node qa/qa_v2254_round_edit_chooser.js golf-app.html [shotsPrefix]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures_v2253_bunker86.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, true], [320, false], [820, false]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 860 }, isMobile: W < 700, hasTouch: true, deviceScaleFactor: SH ? 3 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const setup = async (mgr) => p.evaluate(async (o) => {
      if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
      const g = JSON.parse(JSON.stringify(o.G));
      _authUser = { id: o.mgr ? '577b3347-c4ca-4a07-bba1-ff5a7174c3e4' : '96c81a63-a969-483f-acd4-887758ee1053', email: 'qa@x' };
      isAdmin = () => false;
      saveGame = async () => true; gpsResolveMyId = () => 't2p1-1797015294758-ze9s';
      window.__calls = [];
      openT2GroupSideBets = async (code) => { window.__calls.push('group:' + code); };
      const T = { id: 'dbebe150-acc7-4dc9-ae66-42ea1bc7e036', name: 'Bad Golf Friday', status: 'live', num_days: 1, commissioner_id: '577b3347-c4ca-4a07-bba1-ff5a7174c3e4', settings: { type: 'individual', hcpRules: { pct: 100, basis: 'lowest' } } };
      t2Get = async () => JSON.parse(JSON.stringify(T)); t2GetDays = async () => [{ id: 'D1', day_number: 1, play_date: '2026-12-11' }]; t2GetPlayers = async () => [];
      try { bgT2IsQuick = () => false; } catch (e) {}
      _t2Current = null; _t2HubReturn = null;
      document.querySelectorAll('#t2-settings-hub,#bg-redit-ov').forEach(x => x.remove());
      state.game = g; state.currentHole = 12; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => { if (m.id !== 'bg-redit-ov') m.classList.remove('show'); });
    }, { G, mgr, dark });
    // ---- manager, score pencil
    await setup(true);
    await p.evaluate(() => { const b = document.getElementById('btn-edit-settings-score'); b.style.display = ''; b.click(); });
    await p.waitForTimeout(300);
    const C = await p.evaluate(() => {
      const ov = document.getElementById('bg-redit-ov'); if (!ov) return null;
      const m = ov.querySelector('.modal').getBoundingClientRect();
      const rows = [...ov.querySelectorAll('.bg-redit-b')];
      const clip = [...ov.querySelectorAll('.modal *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > m.right + 1 || r.left < m.left - 1); }).length;
      return { rows: rows.map(r => r.querySelector('.t2-step-lbl').childNodes[0].textContent.trim()), h: rows.map(r => Math.round(r.getBoundingClientRect().height)), where: ov.querySelector('.bg-redit-where').textContent, sameLook: rows.every(r => r.classList.contains('t2-step-btn')), clip, over: document.documentElement.scrollWidth > innerWidth, fits: m.width <= innerWidth && m.bottom <= innerHeight };
    });
    ok(C && C.rows.join('|') === 'Edit my group|Edit tournament|Cross games', tag + ': the commissioner gets Edit my group / Edit tournament / Cross games (v2263)', C);
    if (C) {
      ok(C.sameLook && C.h.every(h => h >= 56), tag + ': rows are the tournament editor\'s tiles, big enough to tap', C.h);
      ok(/Bad Golf Friday · Group 1/.test(C.where), tag + ': says which event and group', C.where);
      ok(C.clip === 0 && !C.over && C.fits, tag + ': fits the screen, nothing cut off', C);
    }
    if (SH && W < 700) await p.locator('#bg-redit-ov .modal').screenshot({ path: SH + '_chooser_' + W + (dark ? '_dark' : '') + '.png' });
    // Edit my group -> the group editor
    await p.locator('#bg-redit-ov [data-act="group"]').tap(); await p.waitForTimeout(200);
    const C2 = await p.evaluate(() => ({ calls: window.__calls.slice(), gone: !document.getElementById('bg-redit-ov') }));
    ok(C2.gone && C2.calls.join() === 'group:BUNKER86', tag + ': Edit my group opens this group\'s editor', C2);
    // Edit tournament -> hub with Back to scoring
    await p.evaluate(() => document.getElementById('btn-edit-settings-score').click()); await p.waitForTimeout(250);
    await p.locator('#bg-redit-ov [data-act="event"]').tap(); await p.waitForTimeout(700);
    const H = await p.evaluate(() => { const hub = document.getElementById('t2-settings-hub'); const bk = hub && hub.querySelector('#t2sh-back'); const vis = bk ? [...bk.querySelectorAll('span')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.textContent).join('') : ''; return hub ? { back: bk.textContent.trim(), vis: vis, oneLine: bk.getBoundingClientRect().height < 64 && bk.scrollWidth <= bk.clientWidth + 1, fullLbl: innerWidth >= 360 ? vis === 'Back to scoring' : vis === 'Scoring', rows: hub.querySelectorAll('.t2sh-b').length, over: document.documentElement.scrollWidth > innerWidth } : null; });
    ok(H && /^← Back to scoring/.test(H.back) && H.fullLbl && H.oneLine && H.rows > 10 && !H.over, tag + ': Edit tournament opens the tournament editor with "Back to scoring"', H);
    if (SH && W < 700) await p.locator('#t2-settings-hub .modal').screenshot({ path: SH + '_hub_' + W + (dark ? '_dark' : '') + '.png' });
    await p.evaluate(() => { state.currentHole = 3; });   // the editor never moves the card; prove Back puts it back
    await p.locator('#t2sh-back').tap(); await p.waitForTimeout(600);
    const B1 = await p.evaluate(() => ({ hub: !!document.getElementById('t2-settings-hub'), tab: (document.querySelector('.panel.active') || {}).id, hole: state.currentHole, code: state.game && state.game.code, flag: _t2HubReturn }));
    ok(!B1.hub && B1.tab === 'panel-score' && B1.hole === 12 && B1.code === 'BUNKER86' && !B1.flag, tag + ': Back to scoring lands on the same card and hole', B1);
    // round trip through one of the editor's own screens keeps the way back
    await p.evaluate(() => document.getElementById('btn-edit-settings-score').click()); await p.waitForTimeout(250);
    await p.locator('#bg-redit-ov [data-act="event"]').tap(); await p.waitForTimeout(700);
    await p.evaluate(async () => { try { switchTab('tourneys'); } catch (e) {} await renderT2SettingsHub(_t2Current); });   // what a sub-screen does on its way back
    await p.waitForTimeout(400);
    const B2 = await p.evaluate(() => document.querySelector('#t2-settings-hub #t2sh-back').textContent.trim());
    ok(/^← Back to scoring/.test(B2), tag + ': after one of its own screens the editor still offers Back to scoring', B2);
    await p.locator('#t2sh-save').tap(); await p.waitForTimeout(600);
    const B3 = await p.evaluate(() => ({ hub: !!document.getElementById('t2-settings-hub'), tab: (document.querySelector('.panel.active') || {}).id, hole: state.currentHole }));
    ok(!B3.hub && B3.tab === 'panel-score' && B3.hole === 12, tag + ': Save also lands back on the card', B3);
    // from the Tournaments list: plain Back
    await p.evaluate(async () => { _t2HubReturn = null; await renderT2SettingsHub(_t2Current); });
    await p.waitForTimeout(300);
    const B4 = await p.evaluate(() => document.querySelector('#t2-settings-hub #t2sh-back').textContent.trim());
    ok(B4 === '← Back', tag + ': opened from Tournaments the editor keeps its plain Back', B4);
    await p.evaluate(() => document.querySelectorAll('#t2-settings-hub').forEach(x => x.remove()));
    // Cancel closes, nothing opens
    await p.evaluate(() => { window.__calls = []; document.getElementById('btn-edit-settings-score').click(); }); await p.waitForTimeout(250);
    await p.locator('#bg-redit-cancel').tap(); await p.waitForTimeout(200);
    const X = await p.evaluate(() => ({ ov: !!document.getElementById('bg-redit-ov'), calls: window.__calls.length, hub: !!document.getElementById('t2-settings-hub') }));
    ok(!X.ov && !X.calls && !X.hub, tag + ': Cancel just closes', X);
    // Board's Edit settings uses the same sheet
    const BD = await p.evaluate(async () => { try { switchTab('board'); } catch (e) {} await new Promise(r => setTimeout(r, 700)); const bb = document.getElementById('btn-board-edit-settings'); if (!bb || !bb.onclick) return 'no button'; bb.onclick(); await new Promise(r => setTimeout(r, 300)); const has = !!document.getElementById('bg-redit-ov'); try { document.getElementById('bg-redit-ov').remove(); } catch (e) {} try { switchTab('score'); } catch (e) {} return has; });
    ok(BD === true, tag + ': the Board\'s Edit settings asks the same question', BD);
    // ---- not a manager: straight to his group
    await setup(false);
    await p.evaluate(() => { const b = document.getElementById('btn-edit-settings-score'); b.style.display = ''; b.click(); });
    await p.waitForTimeout(300);
    const N = await p.evaluate(() => { const ov = document.getElementById('bg-redit-ov'); const r = { ov: !!ov, calls: window.__calls.slice(), rows: ov ? [...ov.querySelectorAll('.bg-redit-b')].map(x => x.querySelector('.t2-step-lbl').childNodes[0].textContent.trim()).join('|') : '' }; if (ov) ov.remove(); return r; });
    ok(N.ov && N.calls.length === 0 && N.rows === 'Edit my group|Cross games', tag + ': a player who does not run the event gets Edit my group + Cross games, no Edit tournament (v2263)', N);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2254_round_edit_chooser on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2254_round_edit_chooser on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
