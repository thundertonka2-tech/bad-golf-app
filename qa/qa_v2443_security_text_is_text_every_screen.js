'use strict';
/* qa_v2443_security_text_is_text_every_screen.js -- overnight full test 2026-12-27.
   Whatever a player types (a name like O'Brien, a course / team / event name, a note, a message, a picture link)
   must show on every other phone as plain text and nothing else.
   The fake cloud (qa/lib_mobile.js: busy account, live round, tournament, league, friends, message board) gets an
   awkward string added to EVERY text field and awkward values in every picture / link field. Then every screen in
   qa/mobile_surfaces.js is opened and the page is checked:
     - none of the text turned into page markup (a tag, an extra attribute);
     - no button's built-in action was changed or broken by it;
     - no link or picture points anywhere but a normal web address / picture;
     - nothing in the text ran.
   node qa/qa_v2443_security_text_is_text_every_screen.js golf-app.html [--only=text] [--v]      exit 0 = clean */
const L = require('./lib_mobile.js'); const { SURFACES, PRE, RESET, MARK_BOOT } = require('./mobile_surfaces.js');
const FILE = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'golf-app.html';
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : ''; }; const flag = n => process.argv.includes('--' + n);
const MARK = ' O\'Brien<i data-bgxss=1></i>"data-bgxssq=1 x="\'data-bgxssq=2 x=\'<img src=x onerror=__xh(1)>\');__xh(2);//\\\');__xh(3);//");__xh(4);//&lt;</script>';

/* runs in the page before the app starts: every text field of the fake cloud gets MARK, every picture/link field an awkward value */
const hostile = (MARK) => {
  window.__ran = []; window.__xh = f => { window.__ran.push(f); };
  const TEXT = /^(name|display_name|my_player|full_name|nickname|nick|firstName|lastName|first_name|last_name|course|course_name|courseName|title|note|notes|txt|text|body|message|msg|author|from_name|from|createdBy|team_a_name|team_b_name|label|teeLabel|city|place|venue|detail|address|caption|reason|contact|scoreLine|desc|description|house_rules|how_to_pay|location|players)$/;
  const LIST = /^(pair|participantNames|riders|adminNames|invitedNames)$/;
  const URLS = ['javascript:__xh(5)//', 'https://x.test/a.png" data-bgxssq="3" onerror="__xh(6)', 'data:image/png;base64,AAAA" data-bgxssq="4" x="', 'x\');" data-bgxssq="5" y="', 'https://x.test/b.png\'" data-bgxssq=6 onload=__xh(7) z=\''];
  const PID = ' "data-bgxssq=10 x="\');__xh(12);//';
  const H = s => (typeof s === 'string' && s && s.indexOf('data-bgxss') < 0) ? s + MARK : s;
  const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 12) return;
    if (Array.isArray(o)) { o.forEach(x => walk(x, d + 1)); return; }
    Object.keys(o).forEach(k => { const v = o[k];
      if (typeof v === 'string') { if (TEXT.test(k)) o[k] = H(v); }
      else if (Array.isArray(v) && LIST.test(k)) o[k] = v.map(H);
      else walk(v, d + 1); }); };
  const evil = D => { const U1 = '11111111-1111-4111-8111-111111111111', UK = '22222222-2222-4222-8222-222222222222', UH = '33333333-3333-4333-8333-333333333333', UB = '44444444-4444-4444-8444-444444444444';
    const T1 = 'aaaaaaaa-0000-4000-8000-000000000001', T2 = 'aaaaaaaa-0000-4000-8000-000000000002', now = Date.now(), X = 'Zed' + MARK;
    walk(D, 0);
    (D.league_members || []).forEach(m => { m.display_name_norm = String(m.display_name || '').toLowerCase(); });
    (D.profiles || []).forEach((p, i) => { if (p.id !== U1) { p.avatar = URLS[i % URLS.length]; p.nickname = 'Nick' + MARK; } p.full_name = p.display_name; });
    (D.tournaments || []).forEach((t, i) => { t.settings = Object.assign(t.settings || {}, { teamNames: { A: 'Aces' + MARK, B: 'Bogeys' + MARK }, team_names: { A: 'Aces' + MARK, B: 'Bogeys' + MARK }, adminNames: [X], location: 'Somewhere' + MARK,
      sponsors: [{ name: 'Sponsor' + MARK, url: URLS[0], logo: URLS[1] }], logoA: { img: URLS[2], bg: URLS[3], e: MARK }, logoB: { img: URLS[1], k: MARK, av: MARK }, logo: URLS[4], courseLogos: { 'buffalo-creek': URLS[1] }, teeConf: { 1: 'Conf' + MARK }, flights: [{ name: 'Flight' + MARK, max: 10 }, { name: 'B' + MARK, max: 54 }] }); });
    (D.leagues || []).forEach(l => { l.logo = { img: URLS[2], bg: URLS[3], e: MARK }; });
    (D.league_seasons || []).forEach(s => { s.settings = Object.assign(s.settings || {}, { house_rules: 'Rules' + MARK }); });
    (D.feedback || []).forEach((f, i) => { f.screenshots = [URLS[i % 2], URLS[1], 'https://x.test/c.png']; });
    (D.course_requests || []).forEach(c => { c.scorecard_url = URLS[0]; c.website = URLS[0]; c.note = X; c.requester_name = X; });
    (D.game_invites || []).forEach(g => { g.from_name = X; });
    (D.games || []).forEach(r => { const g = r.data; if (!g || typeof g !== 'object' || Array.isArray(g) || !Array.isArray(g.players)) return;
      g.players.forEach((p, i) => { if (i % 2) p.avatar = URLS[i % URLS.length]; p.nickname = 'Nick' + MARK; p.note = X; });
      g.chat = [{ id: 'c1', author: X, body: X, ts: now - 60000 }]; g.roundName = X; g.note = X; g.teamNames = { A: 'Aces' + MARK, B: 'Bogeys' + MARK }; g.createdByName = X;
      (g.tees || []).forEach(t => { t.name = t.label; });
      /* a player's id inside a round is text too (a scheduled round makes it from the typed name): same awkward tail on every id, everywhere the round uses it */
      if (!window.__qaPlainIds) { let js = JSON.stringify(g); g.players.forEach(p => { if (typeof p.id === 'string' && p.id) js = js.split(JSON.stringify(p.id)).join(JSON.stringify(p.id + PID)); }); r.data = JSON.parse(js); } });
    const ev = (id, o) => Object.assign({ id, name: 'Event' + MARK, date: new Date(now + 3 * 864e5).toISOString().slice(0, 10), time: '08:' + (10 + (id.length % 40)), course: 'Buffalo Creek Golf Club' + MARK, courseId: 'buffalo-creek', players: X + ', Kevin Wells' + MARK, notes: 'Notes' + MARK, status: 'scheduled', plannedCode: 'PLN' + id.length, createdBy: X, createdByUid: UH, createdAt: now - 864e5, updatedAt: now - 864e5, visibility: 'friends', invited: [U1], playersList: [{ name: X, uid: UH }, { name: 'IDrive Bombs' + MARK, uid: U1, status: 'invited' }] }, o || {});
    const add = (code, data) => { const i = D.games.findIndex(r => r.code === code); const row = { code, data, updated_at: new Date(now).toISOString(), type: code.split(':')[0] }; if (i >= 0) D.games[i] = row; else D.games.push(row); };
    add('shared:tourneys', [ev('tn-evil-1'), ev('tt-evil-2', { type: 'teetime', groupSize: 4 }), ev('tt-\');__xh(8);//"data-bgxssq=7 x="', { type: 'teetime', groupSize: 4, time: '09:10' }), ev('tn-open-3', { openRound: true, status: 'open', maxPlayers: 4 })]);
    const T3 = 'aaaaaaaa-0000-4000-8000-000000000003';   /* a finished event: the list draws its own picture beside the name */
    D.tournaments.push({ id: T3, name: 'Finished Cup' + MARK, commissioner_id: UK, num_days: 1, team_a_name: 'A' + MARK, team_b_name: 'B' + MARK, status: 'complete', join_code: 'QAFIN1', created_at: new Date(now - 30 * 864e5).toISOString(), updated_at: new Date(now - 29 * 864e5).toISOString(), settings: { type: 'oneday', dayCourses: { '1': 'buffalo-creek' } } });
    D.tournament_days.push({ id: 'dddddddd-0000-4000-8000-000000000009', tournament_id: T3, day_number: 1, play_date: new Date(now - 29 * 864e5).toISOString().slice(0, 10), format: 'stroke', settings: {}, status: 'complete', created_at: new Date(now - 30 * 864e5).toISOString() });
    D.tournament_players.push({ id: 'tpfin', tournament_id: T3, user_id: U1, display_name: 'IDrive Bombs' + MARK, team: null, handicap: 6, claimed: true, invite_token: 'tokfin', created_at: new Date(now - 30 * 864e5).toISOString() });
    add('shared:event-images', { [T1]: URLS[1], [T2]: URLS[3], [T3]: URLS[1], 'tn-evil-1': URLS[4], 'tt-evil-2': URLS[0], 'tn-open-3': URLS[2], 'qa-good-picture': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'qa-good-link': 'https://officialbadgolf.com/assets/event-pics/kerbo.jpg', 'qa-none': '' });
    add('shared:round-templates', { list: [{ id: 'rt1', name: 'Template' + MARK, course: 'Course' + MARK, createdBy: X, savedConfig: {} }], deleted: {} });
    add('shared:player-aliases', { ['Kevin Wells' + MARK]: X, [X]: 'Hoon Park' + MARK });
    add('shared:course-library-additions', [{ id: 'evil-course', name: 'Evil Links' + MARK, city: 'Nowhere' + MARK, st: 'TX', state: 'TX', addedBy: X, pars: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4], tees: [{ label: 'Tee' + MARK, name: 'Tee' + MARK, rating: 70, slope: 120, yards: 6000 }] },
      { id: 'evil2"data-bgxssq=9 x="\');__xh(11);//<i data-bgxss=2></i>', name: 'Evil Dunes' + MARK, city: 'Nowhere' + MARK, st: 'TX', state: 'TX', addedBy: X }]);
    const cb = { msgs: [{ id: 'mbx1', name: X, txt: 'Board' + MARK + ' https://x.test/"onmouseover="__xh(9)" data-bgxssq="8', email: 'x@x.test' + MARK, ts: now - 3600e3, replies: [{ id: 'r1', name: X, txt: X, ts: now - 1800e3 }] }, { id: 'mbx2', name: 'Kevin Wells' + MARK, txt: 'javascript:__xh(10)// www.x.test/' + MARK, ts: now - 7200e3 }], deleted: {} };
    add('shared:crew-board', cb); add('singleton:golf:crew-board', cb); try { localStorage.setItem('golf:crew-board', JSON.stringify(cb)); } catch (e) {}
    add('t2chat-' + T1, [{ id: 'm1', author: X, body: X, ts: now - 60000 }, { id: 'm2', kind: 'system', body: 'System' + MARK, ts: now - 50000 }]);
    D.course_logos = [{ course_id: 'buffalo-creek', img: URLS[1], updated_by: UH }]; D.course_contact = [{ course_id: 'buffalo-creek', phone: '555' + MARK, website: URLS[0], address: 'Addr' + MARK }];
    D.reactions = [{ id: 'rx1', author_id: UK, author_name: X, target_key: 'FIN1QA|1', emoji: '\uD83D\uDD25' + MARK, text: X, created_at: new Date(now).toISOString() }];
    D.event_photos = [{ id: 'ph1', kind: 't', event_id: T1, path: 't/x.jpg' + MARK, url: URLS[1], caption: X, by_uid: UH, by_name: X, created_at: new Date(now).toISOString() }];
  };
  /* the fake cloud file sets window.supabase and then adds the busy account; a microtask runs after that whole file and before the app's own script */
  let v, done = false; const go = () => { if (done) return; done = true; try { evil(window.__fakeDB); window.__evil = window.__qaSeedExtra ? 1 : 'the busy account was not there yet'; } catch (e) { window.__evil = 'failed: ' + e.message; } };
  Object.defineProperty(window, 'supabase', { configurable: true, get: () => v, set: x => { v = x; Promise.resolve().then(go); } });
};

/* runs in the page after a screen is open: what did the text turn into? */
const scan = () => { const out = [], cut = e => (e.outerHTML || '').replace(/\s+/g, ' ').slice(0, 260);
  document.querySelectorAll('[data-bgxss],[data-bgxssq]').forEach(e => out.push(['text became part of the page', cut(e.parentElement && e.hasAttribute('data-bgxss') ? e.parentElement : e)]));
  document.querySelectorAll('a[href],area[href],iframe[src],form[action],embed[src],object[data],button[formaction]').forEach(a => { const h = a.getAttribute('href') || a.getAttribute('src') || a.getAttribute('action') || a.getAttribute('data') || a.getAttribute('formaction') || ''; if (/^\s*(javascript|vbscript|data:text)/i.test(h)) out.push(['a link that is not a web address', cut(a)]); });
  const P = new Proxy(function () {}, { get: (t, k) => (k === Symbol.unscopables ? undefined : k === Symbol.toPrimitive ? () => '' : P), has: () => true, apply: () => P, construct: () => P, set: () => true });
  document.querySelectorAll('*').forEach(e => { for (const a of [...e.attributes]) { if (!/^on/i.test(a.name) || !/bgxss|__xh/.test(a.value)) continue;
    let ran = false, why = ''; const sc = new Proxy({}, { has: () => true, get: (t, k) => (k === Symbol.unscopables ? undefined : k === '__xh' ? () => { ran = true; } : P), set: () => true });
    try { new Function('s', 'with(s){' + a.value + '\n}').call(P, sc); } catch (x) { if (x instanceof SyntaxError) why = 'broken'; }
    if (ran) out.push(['a button would run the text', a.name + ' ' + cut(e)]); else if (why) out.push(['a button stopped working because of the text', a.name + ' ' + cut(e)]); } });
  (window.__ran || []).forEach(f => out.push(['the text ran', String(f)])); window.__ran = [];
  (window.__qaOpened || []).forEach(u => { if (/^\s*(javascript|vbscript|data:text)/i.test(u)) out.push(['opened a link that is not a web address', u.slice(0, 80)]); }); window.__qaOpened = [];
  return { out, shown: (document.body.innerText.match(/data-bgxss/g) || []).length }; };

module.exports = { MARK, hostile, scan };   /* qa_v2443_security_score_tap_awkward_id.js uses the same awkward data */
if (require.main === module) (async () => {
  const { srv, base } = await L.startServer(FILE); const b = await L.launch(); const vp = L.VIEWPORTS.main, only = arg('only'), t0 = Date.now();
  const hits = {}, notes = []; let page = null, dirty = false, visited = 0, shownOn = 0;
  const fresh = async nolive => { if (page) await page.context().close(); page = await L.newPage(b, base, vp, { ls: Object.assign({ 'golf:me-name': 'IDrive Bombs' + MARK }, nolive ? { '__qa_no_live': '1' } : {}) });
    await page.addInitScript(hostile, MARK); await L.boot(page, base); await page.evaluate(MARK_BOOT);
    const ok = await page.evaluate(() => window.__evil); if (ok !== 1) throw new Error('the fake cloud was not changed: ' + ok); };
  const look = async name => { let r; try { r = await page.evaluate(scan); } catch (e) { notes.push(name + ' -- could not look: ' + String(e.message).slice(0, 100)); dirty = true; return; }
    if (r.shown) shownOn++; r.out.forEach(x => { const k = x[0] + ' :: ' + x[1].replace(/ (data-pid|data-id|data-code|id|for)="[^"]*"/g, '').replace(/\d+/g, '#').slice(0, 200); (hits[k] = hits[k] || []).push(name); }); };
  try {
    await fresh(); await look('first screen after sign-in');
    for (const s of SURFACES) { if (only === 'links' || only === 'extras') break; if (only && !s.name.includes(only)) continue;
      if (s.fresh || s.nolive || dirty) { await fresh(s.nolive); dirty = !!(s.fresh || s.nolive); } else { try { await page.evaluate('(' + RESET.toString() + ')()'); } catch (e) { await fresh(); } }
      const pe0 = page.__errs.length;
      try { await page.evaluate('(async () => {' + PRE + ' document.querySelectorAll("#incoming-invite-modal,#friend-request-modal").forEach(m => m.classList.remove("show")); await (' + s.open.toString() + ')(); })()'); } catch (e) { notes.push(s.name + ' -- did not open: ' + String(e.message || e).split('\n')[0].slice(0, 120)); }
      await L.sleep(350); await look(s.name); visited++;
      const pe = page.__errs.slice(pe0); if (pe.length) notes.push(s.name + ' -- page error: ' + pe[0].slice(0, 160));
      if (flag('v')) console.log(s.name);
    }
    /* screens the list above does not reach with this data */
    const extra = async (name, f) => { try { await page.evaluate('(' + RESET.toString() + ')()'); } catch (e) { await fresh(); } try { await page.evaluate('(async () => {' + PRE + ' await (' + f.toString() + ')(); })()'); } catch (e) { notes.push(name + ' -- did not open: ' + String(e.message || e).split('\n')[0].slice(0, 120)); } await L.sleep(500); await look(name); visited++; };
    if (!only || only === 'extras') {
      await extra('tourneys list with other people\'s events', async () => { switchTab('tourneys'); await W(900); window.scrollTo(0, 9999); await W(300); });
      await extra('tee times with other people\'s tee times', async () => { switchTab('times'); await W(900); try { renderTimes(); } catch (e) {} await W(500); });
      await extra('a tee time somebody else made', async () => { switchTab('times'); await W(500); try { await timesOpenDetail('tt-evil-2'); } catch (e) {} await W(500); });
      await extra('a tee time with an awkward id', async () => { switchTab('times'); await W(500); try { await timesOpenDetail('tt-\');__xh(8);//"data-bgxssq=7 x="'); } catch (e) {} await W(500); });
      await extra('tournament chat', async () => { switchTab('tourneys'); await W(500); try { await openT2(T1); } catch (e) {} await W(900); try { await t2ChatToggle(T1); } catch (e) {} await W(700); });
      await extra('tournament home (someone else\'s)', async () => { switchTab('tourneys'); await W(500); try { await openT2(T2); } catch (e) {} await W(1200); });
      await extra('tourneys list with a finished event', async () => { switchTab('tourneys'); await W(600); try { await renderT2List(); } catch (e) {} await W(1500); document.querySelectorAll('#panel-tourneys .t2-crow, #panel-tourneys [data-t2-toggle]').forEach(b => { try { b.click(); } catch (e) {} }); await W(600); });
      await extra('a scheduled round somebody else made: its sheet', async () => { const l = await getTourneys(); const t = (l || []).find(x => x.id === 'tn-evil-1'); if (t) openTourneyActions(t); await W(1800); });
      await extra('an open round somebody else posted: its sheet', async () => { const l = await getTourneys(); const t = (l || []).find(x => x.id === 'tn-open-3'); if (t) openTourneyActions(t); await W(1800); });
      await extra('event picture on the tournament page', async () => { const h = document.createElement('div'); h.id = 't2-event-img'; document.body.appendChild(h); const u = await getEventImg(T1); const im = await getEventImgs(); h.setAttribute('data-n', Object.keys(im).length); h.innerHTML = u ? '<div style="background-image:url(\'' + u + '\')"></div>' : ''; await W(100); });
      /* the two boards anybody with the link can open, fed what the server would send for these rounds */
      await extra('public leaderboard link (a live round)', async () => { const D = window.__fakeDB, r0 = supa.rpc.bind(supa); supa.rpc = (n, a) => n === 'bg_round_board' ? Promise.resolve({ data: JSON.parse(JSON.stringify(D.games.find(r => r.code === 'MOB5QA').data)), error: null }) : n === 'bg_tv_board' ? Promise.resolve({ data: { id: T1, name: D.tournaments[0].name, num_days: 2, settings: D.tournaments[0].settings, rounds: D.games.filter(r => r.data && r.data.t2).map(r => JSON.parse(JSON.stringify(r.data))) }, error: null }) : r0(n, a); window.__rpc0 = r0;
        try { await bgLbOpen({ code: 'MOB5QA', key: 'k123456789012345' }); } catch (e) {} await W(2500); });
      await extra('public tournament board link (TV)', async () => { try { await bgTvOpen({ tid: T1, key: 'k123456789012345' }); } catch (e) {} await W(2500); try { if (window.__rpc0) supa.rpc = window.__rpc0; } catch (e) {} });
      await extra('round templates', async () => { try { await renderRoundTemplates(); } catch (e) {} switchTab('setup', { skipActivePrompt: true }); await W(700); });
      await extra('course search finds a course somebody added', async () => { switchTab('courses'); await W(700); const i = document.querySelector('#panel-courses input[type="search"], #panel-courses input[type="text"]'); if (i) { i.value = 'Evil'; i.dispatchEvent(new Event('input', { bubbles: true })); } await W(900); });
      await extra('admin: feedback inbox', async () => { try { await renderFeedbackInbox(); } catch (e) {} switchTab('admin'); await W(900); });
      await extra('admin: users', async () => { switchTab('admin'); await W(500); try { await renderAdminUserList(); } catch (e) {} await W(700); });
      await extra('home: live and invites', async () => { switchTab('home'); try { await renderHomeInvites(); } catch (e) {} try { await renderHomeLive(); } catch (e) {} try { await renderHomeBoard(); } catch (e) {} await W(700); });
      await extra('friends: leaderboard and recent', async () => { switchTab('crew'); await W(500); try { await renderCrewLeaderboard(); } catch (e) {} try { await renderCrewRecent(); } catch (e) {} try { await renderCrewLive(); } catch (e) {} await W(700); });
    }
    /* and the filter must not eat real pictures: a normal picture and one of our own logos still arrive from the cloud */
    if (!only || only === 'extras') { const r = await page.evaluate(async () => { try { _bgEvCloud = null; } catch (e) {} const c = await _bgEvImgsCloud(), m = await getEventImgs(); return { cloud: !!c, good: !!(m && /^data:image\/png;base64,iVBOR/.test(m['qa-good-picture'] || '')), link: !!(m && m['qa-good-link'] === 'https://officialbadgolf.com/assets/event-pics/kerbo.jpg'), bad: Object.keys(m || {}).filter(k => /x\.test|javascript:|data-bgxss|AAAA"/.test(String(m[k]))).length, n: Object.keys(m || {}).length }; }).catch(e => ({ err: String(e.message).slice(0, 120) }));
      if (!(r.cloud && r.good && r.link && r.bad === 0)) hits['event pictures: a real picture must still come through and an awkward value must not :: ' + JSON.stringify(r)] = ['the shared picture list']; }
    /* links: every ?name=value the app reads from the address, with an awkward value */
    if (!only || only === 'links') { const Q = encodeURIComponent('x<i data-bgxss=1></i>"data-bgxssq=1 x="\'data-bgxssq=2 x=\'<img src=x onerror=__xh(1)>\');__xh(2);//');
      for (const q of ['ev=' + Q + '&k=' + Q, 'tv=' + Q + '&k=' + Q, 'lb=' + Q + '&k=' + Q, 'tx=' + Q, 'treq=' + Q, 'tjoin=' + Q, 'tclaim=' + Q, 'join=' + Q + '&p=' + Q, 'claim=' + Q, 'lg=' + Q, 'lgs=' + Q, 'tt=' + Q, 'cal=' + Q]) {
        if (page) await page.context().close(); page = await L.newPage(b, base, vp, { ls: { 'golf:me-name': 'IDrive Bombs' + MARK } }); await page.addInitScript(hostile, MARK);
        try { await L.boot(page, base, '?' + q); await L.sleep(1500); } catch (e) { notes.push('link ?' + q.split('=')[0] + ' -- did not open: ' + String(e.message).slice(0, 100)); }
        await look('a link with ?' + q.split('=')[0] + '='); visited++; if (flag('v')) console.log('link ?' + q.split('=')[0]); } }
  } catch (e) { notes.push('TEST STOPPED: ' + String(e.message || e).slice(0, 300)); hits['the test could not finish :: ' + String(e.message || e).slice(0, 120)] = ['-']; }
  if (page) await page.context().close(); await b.close(); srv.close();
  const keys = Object.keys(hits);
  keys.forEach(k => { const w = [...new Set(hits[k])]; console.log('  x ' + k + '\n      first seen on: ' + w.slice(0, 3).join(' | ') + (w.length > 3 ? ' (+' + (w.length - 3) + ' later screens)' : '')); });
  if (flag('v') || process.env.DBG) notes.forEach(x => console.log('  note: ' + x));
  if (!only && shownOn < 60) { console.log('  x the awkward text showed on only ' + shownOn + ' screens: the test is not reaching the app'); keys.push('reach'); }
  console.log((keys.length ? 'FAIL ' + keys.length + ' problems' : 'PASS') + '  --  ' + visited + ' screens opened, the awkward text was on ' + shownOn + ' of them, ' + notes.length + ' notes, ' + Math.round((Date.now() - t0) / 1000) + 's');
  process.exit(keys.length ? 1 : 0);
})();
