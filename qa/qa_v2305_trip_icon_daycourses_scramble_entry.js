// qa/qa_v2305_trip_icon_daycourses_scramble_entry.js -- Tyler 12/19 on v2304:
// Trips icon (illustrated), a course for every day in quick setup, 2-man scramble never shows the "one team" box,
// tourney entry -> trip expense (read-only, tagged, on top of the cost-per-player estimate).
//   node qa/qa_v2305_trip_icon_daycourses_scramble_entry.js golf-app.html [shotDir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); _authUser = { id: 'U' }; });

  // ---------- 1) Trips icon ----------
  await p.evaluate(() => { BG_TRIPS.list = []; BG_TRIPS.at = Date.now() + 1e9; supa = { rpc: async () => ({ data: null }), from: () => { const o = { select: () => o, eq: () => o, in: () => o, order: () => o, limit: () => o, then: (r) => Promise.resolve({ data: [], error: null }).then(r) }; return o; } }; supaReady = true;
    let host = document.getElementById('trips-body'); if (!host) { host = document.createElement('div'); host.id = 'trips-body'; } document.body.prepend(host); host.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#0f1720;padding:10px'; renderTripsTab(); });
  await p.waitForTimeout(800);
  const I = await p.evaluate(() => { const im = document.querySelector('.bgtrip-empty-card img.bgtrip-gic'); return { has: !!im, src: im && im.getAttribute('src'), w: im && im.naturalWidth, svg: !!document.querySelector('.bgtrip-empty-card svg'), box: im && im.getBoundingClientRect().width }; });
  ok(I.has && I.src === 'assets/game-icons/trip.webp' && I.w === 128 && !I.svg && I.box === 72, 'empty Trips card uses the illustrated icon (128px file, 72px shown)', I);
  await p.screenshot({ path: SHOT + '/v2305_icon.png', clip: { x: 0, y: 0, width: 390, height: 180 } });
  await p.evaluate(() => { const h = document.getElementById('trips-body'); h.innerHTML = ''; h.style.cssText = ''; });

  // ---------- 2) Quick setup: course for every day ----------
  await p.evaluate(() => {
    window.__created = null;
    t2OpenCoursePicker = (o) => { window.__lastPick = o; const names = { 'c-rw': 'Rockwall Golf and Athletic Club', 'c-bc': 'Buffalo Creek Golf Club', 'c-hr': 'Heritage Ranch Golf Club' }; const cid = window.__nextCid; setTimeout(() => o.onPick(cid), 0); };
    _bgQsCourseName = async (cid) => ({ 'c-rw': 'Rockwall Golf and Athletic Club', 'c-bc': 'Buffalo Creek Golf Club', 'c-hr': 'Heritage Ranch Golf Club' }[cid] || cid);
    t2Create = async (o) => ({ id: 'TQ', settings: {}, _t2Adopted: false });
    t2Update = async (id, patch) => { window.__created = patch; return true; };
    t2SetDays = async () => null; t2AddPlayer = async () => true;
    openT2Create();
    Object.assign(_bgQs, { step: 4, fmt: 'group', name: 'Trip test', days: 5, date: '2027-04-08', course: { id: 'c-rw', name: 'Rockwall Golf and Athletic Club' }, same: true });
    _bgQsRender();
  });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.querySelectorAll('.t2qs-dayc').length === 0 && !!document.getElementById('t2qs-same').checked), 'same course on: one course card', 0);
  await p.click('#t2qs-same'); await p.waitForTimeout(300);
  const D = await p.evaluate(() => Array.from(document.querySelectorAll('.t2qs-dayc')).map(x => x.innerText.replace(/\s+/g, ' ').trim()));
  ok(D.length === 5 && /^Rockwall Golf and Athletic Club Day 1 · Thu, Apr 8/.test(D[0]) && D.slice(1).every((x, i) => new RegExp('^Pick the course Day ' + (i + 2)).test(x)), 'same course off: a tile for each of the 5 days', D);
  await p.screenshot({ path: SHOT + '/v2305_days.png' });
  await p.evaluate(() => { window.__nextCid = 'c-bc'; }); await p.click('.t2qs-dayc[data-day="2"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => window.__lastPick.title === 'Day 2 course'), 'picker says which day', 0);
  await p.evaluate(() => { window.__nextCid = 'c-hr'; }); await p.click('.t2qs-dayc[data-day="4"]'); await p.waitForTimeout(400);
  await p.evaluate(() => { window.__nextCid = 'c-bc'; }); await p.click('.t2qs-dayc[data-day="1"]'); await p.waitForTimeout(400);
  const D2 = await p.evaluate(() => Array.from(document.querySelectorAll('.t2qs-dayc')).map(x => x.innerText.replace(/\s+/g, ' ').trim().split(' Day ')[0]));
  ok(D2.join('|') === 'Buffalo Creek Golf Club|Buffalo Creek Golf Club|Pick the course|Heritage Ranch Golf Club|Pick the course', 'each day keeps its own pick (day 1 changed too)', D2);
  await p.screenshot({ path: SHOT + '/v2305_days2.png' });
  await p.evaluate(async () => { await _bgQsCreate(_bgQs); });
  const DC = await p.evaluate(() => window.__created && window.__created.settings && window.__created.settings.dayCourses);
  ok(DC && DC[1].id === 'c-bc' && DC[2].id === 'c-bc' && !DC[3] && DC[4].id === 'c-hr' && !DC[5], 'created tourney saves each day\u2019s course', DC);
  await p.evaluate(() => { _bgQs.same = true; return _bgQsCreate(_bgQs); });
  const DC2 = await p.evaluate(() => window.__created.settings.dayCourses);
  ok([1, 2, 3, 4, 5].every(d => DC2[d] && DC2[d].id === 'c-bc'), 'same course on: every day gets day 1\u2019s course', DC2);
  await p.evaluate(() => { try { _bgQsClose(); } catch (e) {} });

  // ---------- 3) Scramble box follows the picker ----------
  const SC = await p.evaluate(() => {
    const out = {};
    const sel = document.getElementById('scramble-teamfmt'), box = document.getElementById('scramble-oneteam');
    const list = document.getElementById('players-list');
    const setPlayers = k => { list.innerHTML = ''; for (let i = 0; i < k; i++) { const r = document.createElement('div'); r.className = 'player-row'; r.dataset.puid = 'p' + i; r.innerHTML = '<input class="first-name" value="P' + 'abcdefgh'[i] + '"><input class="last-name" value="Test">'; list.appendChild(r); } };
    setPlayers(4); sel.value = '2man'; toggleScrambleTeamFmt(); updateGameVisibilityForPlayerCount();
    out.four = { v: sel.value, box: box.style.display };
    setPlayers(0); updateGameVisibilityForPlayerCount();     // the empty beat while the screen rebuilds
    out.empty = { v: sel.value, box: box.style.display };
    setPlayers(4); updateGameVisibilityForPlayerCount();
    out.back = { v: sel.value, box: box.style.display };
    // a stale box left on screen by an earlier draw is cleared on the next update
    box.style.display = ''; updateGameVisibilityForPlayerCount(); out.stale = box.style.display;
    setPlayers(3); updateGameVisibilityForPlayerCount();
    out.three = { v: sel.value, box: box.style.display, txt: box.innerText };
    setPlayers(0); sel.value = '4man'; toggleScrambleTeamFmt(); out.zero4 = box.innerText;
    return out;
  });
  ok(SC.four.v === '2man' && SC.four.box === 'none', '2-man with 4 players: no one-team box', SC.four);
  ok(SC.empty.v === '2man' && SC.empty.box === 'none', 'empty list for a beat does not flip to one team', SC.empty);
  ok(SC.back.v === '2man' && SC.back.box === 'none' && SC.stale === 'none', 'stays 2-man; a stale box is cleared', SC);
  ok(SC.three.v === '4man' && SC.three.box === '' && /One team of 3 — tracking only/.test(SC.three.txt) && !/🏌/.test(SC.three.txt), '3 players: one team of 3 (no emoji)', SC.three);
  ok(/One team — everyone together/.test(SC.zero4) && !/of 4|All 0/.test(SC.zero4), 'no players: never says "team of 4" / "All 0 of you"', SC.zero4);

  // ---------- 4) Tourney entry expense: tagged, read-only, on top of the estimate ----------
  await p.evaluate(() => {
    const t = { id: 'T1', name: 'Myrtle 2027', created_by: 'U', tournament_id: 'TT', money_flow: 'commissioner', cost_per_player: 1200, admins: [] };
    const mem = [{ id: 'a', user_id: 'U', display_name: 'Tyler OConnor', tp_id: 'x1' }, { id: 'b', user_id: 'K', display_name: 'Kevin Wells', tp_id: 'x2' }, { id: 's', user_id: null, display_name: 'Spouse Guest', trip_only: true }];
    const ex = [{ id: 'E1', trip_id: 'T1', kind: 'expense', amount_cents: 10000, title: 'Tourney entry', category: 'Tourney fee', split_type: 'pick', split: { members: ['a', 'b'], auto: 'entry', per: 5000 }, created_by: 'U', created_at: '2026-12-19T10:00:00Z', day: 'before' }];
    BG_TRIPS.list = [t]; BG_TRIPS.members = { T1: mem }; BG_TRIPS.expenses = { T1: ex }; BG_TRIPS.payments = { T1: [] }; BG_TRIPS.tplayers = { TT: [] };
    BG_TRIPS.tourneys = { TT: { id: 'TT', name: 'Myrtle Invitational', commissioner_id: 'U', settings: {} } };
    BG_TRIPS.calc = { T1: bgTxCalc(t, mem, ex, [], {}) }; BG_TRIPS.at = Date.now() + 1e9;
    bgTxOpen('T1');
  });
  await p.waitForTimeout(400);
  const EN = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { txt: s.innerText, row: (s.querySelector('.bgtx-erow') || {}).innerText || '' }; });
  ok(/Trip total\s*\$3,700/.test(EN.txt) && /estimate until expenses are added/.test(EN.txt), 'hub: $1,200 x 3 estimate + $100 entry = $3,700, still an estimate', EN.txt.slice(0, 500));
  ok(/Tourney entry/.test(EN.row) && /FROM THE TOURNEY|From the tourney/i.test(EN.row), 'entry row tagged From the tourney', EN.row);
  await p.screenshot({ path: SHOT + '/v2305_entry_hub.png', fullPage: false });
  await p.click('.bgtx-erow'); await p.waitForTimeout(300);
  const EV = await p.evaluate(() => { const s = document.querySelector('.bgtrip-sheet'); return { txt: s.innerText, edit: !!s.querySelector('#bgtx-amt, .bgtx-amt'), del: !!s.querySelector('.bgtx-edel') }; });
  ok(!EV.edit && !EV.del && /change it on the tourney/.test(EV.txt) && /Tyler OConnor\s*\$50/.test(EV.txt) && /Kevin Wells\s*\$50/.test(EV.txt) && !/Spouse/.test(EV.txt), 'entry opens read-only, $50 each, trip-only guest not charged', EV);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
