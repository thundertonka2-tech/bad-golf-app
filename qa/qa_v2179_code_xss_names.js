// qa/qa_v2179_code_xss_names.js -- v2179 overnight code review: player names, course / tee names and event names arrive
// from OTHER phones (the shared round blob, cloud profiles, the event row), so every screen that paints them must escape
// them. Each field gets a marker payload in TEXT form (<i data-bgxss="field">) and in ATTRIBUTE form (" data-bgxssq="field)
// plus a real onerror payload; the test renders Score (every game on), Board, game tiles, Round complete, every tab, and
// the event fixture, then fails if ANY marker became a live element/attribute or any payload ran.
//   node qa/qa_v2179_code_xss_names.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const zsrc = fs.readFileSync(path.join(__dirname, 'qa_v2177_zero_dollar.js'), 'utf8');
  const LIBSRC = zsrc.slice(zsrc.indexOf('const LIB = () => {') + 'const LIB = '.length, zsrc.indexOf('\n  const ctx = await')).trim().replace(/;$/, '');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 2500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.goto(process.env.QA_URL || ('file://' + FILE)); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate('window.__LIB = (' + LIBSRC + ')();');
  const R = await p.evaluate(async ([EV, DBG]) => {
    window.__xssRan = []; window.__XSSDBG = DBG; window.__xssHit = id => window.__xssRan.push(id);
    const X = f => 'Ev<i data-bgxss="' + f + '"></i>"' + ' data-bgxssq="' + f + '" x="<img src=x onerror=__xssHit(\'' + f + '\')>';
    const found = new Map(); const where = {};
    const scan = (label) => { document.querySelectorAll('[data-bgxss],[data-bgxssq]').forEach(el => { const k = (el.getAttribute('data-bgxss') || el.getAttribute('data-bgxssq')) + (el.hasAttribute('data-bgxss') ? ' (html)' : ' (attr)');
      let host = el; let trail = []; for (let i = 0; i < 6 && host; i++) { trail.push((host.id ? '#' + host.id : '') + (host.className && typeof host.className === 'string' ? '.' + host.className.split(' ')[0] : host.tagName)); host = host.parentElement; }
      const sig = k.replace(/\d+/, '#') + ' @ ' + trail.slice(1).join(' < '); if (!found.has(sig)) found.set(sig, label + (window.__XSSDBG ? ' :: ' + (el.closest('.sub,.game-result,div') || el).outerHTML.replace(/\s+/g, ' ').slice(0, 300) : '')); }); };
    const { mk, cat } = window.__LIB; const g = mk(); g.code = 'XSS' + Math.floor(Math.random() * 1e5);
    Object.keys(cat).filter(k => k !== 'scramble').forEach(k => { g.games[k] = JSON.parse(JSON.stringify(cat[k][0])); });
    g.players.forEach((pl, i) => { pl.name = X('name' + i); if (i === 0) { delete pl.firstName; delete pl.lastName; } else { pl.firstName = X('first' + i); pl.lastName = X('last' + i); } pl.teeLabel = X('tee' + i); });
    ['nassau', 'match', 'stroke', 'skins'].forEach(k => { if (g.games[k] && g.games[k].participantNames) g.games[k].participantNames = g.players.map(pl => pl.name); });
    g.course = X('course'); g.tees[0].label = X('teelabel'); g.houseRules = X('houserules'); g.notes = X('notes');
    saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
    const W = ms => new Promise(r => setTimeout(r, ms));
    state.game = g; state.currentHole = 13; state.viewOnlyMode = false;
    for (const h of [1, 4, 13, 18]) { state.currentHole = h; try { switchTab('score'); renderScoreEntry(); } catch (e) {} await W(250); document.querySelectorAll('[data-gt-toggle], .bg-gt-row').forEach(x => { try { x.click(); } catch (e) {} }); await W(150); scan('score hole ' + h); }
    try { switchTab('board'); renderBoard(); bgGtPaint(true); } catch (e) {} await W(500); scan('board');
    try { document.querySelectorAll('#panel-board .bg-gt-row, #panel-board [data-ss-toggle]').forEach(x => x.click()); } catch (e) {} await W(300); scan('board opened');
    try { const el = document.getElementById('summary-content'), md = document.getElementById('summary-modal'); g.finishedAt = Date.now(); el.innerHTML = buildRoundSummary(g); try { bgSumTiles(g); bgSumGamesPaint(g); } catch (e) {} md.classList.add('show'); try { await fillSummaryPayoutBoard(g); } catch (e) {} await W(600); scan('round complete'); md.classList.remove('show'); } catch (e) {}
    try { addToRecent(g); } catch (e) {}
    for (const t of ['home', 'rounds', 'stats', 'crew', 'bets', 'tourneys', 'times', 'profile']) { try { switchTab(t); } catch (e) {} await W(400); scan('tab ' + t); }
    // event: names + event name + pot names
    const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: X('eventname'), num_days: 1, status: 'active', settings: JSON.parse(JSON.stringify(EV.settings)), commissioner_id: 'u0' };
    const rows = EV.rounds.map(r => { const d = JSON.parse(JSON.stringify(r.data)); d.players.forEach((pl, i) => { pl.name = X('ev' + d.code + i); }); d.course = X('evcourse'); return { code: d.code, data: d, updated_at: r.updated_at }; });
    t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
    gpsResolveMyId = () => 'g1b'; try { _t2FetchFieldSkinMap = async () => ({}); _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
    const eg = rows.find(r => r.code === 'PINE27').data; state.game = eg; try { switchTab('board'); renderBoard(); bgFieldLive(eg); } catch (e) {} await W(800); scan('event board');
    try { switchTab('score'); renderScoreEntry(); } catch (e) {} await W(500); scan('event score');
    try { eg.finishedAt = Date.now(); const el = document.getElementById('summary-content'), md = document.getElementById('summary-modal'); el.innerHTML = buildRoundSummary(eg); bgSumTiles(eg); bgSumGamesPaint(eg); md.classList.add('show'); await fillSummaryPayoutBoard(eg); await W(900); scan('event round complete'); md.classList.remove('show'); } catch (e) {}
    try { switchTab('tourneys'); await openT2Home(T.id); } catch (e) {} await W(1500); scan('event home');
    return { found: [...found.entries()], ran: window.__xssRan.slice(0, 40) };
  }, [EV, !!process.env.XSS_DEBUG]);
  if (process.env.SW_LOG) { const sw = await p.evaluate(() => window.__SW || []); fs.writeFileSync(process.env.SW_LOG + '.xss.json', JSON.stringify(sw, null, 1)); console.log('swallowed exceptions:', sw.length); }
  ok(!R.ran.length, 'no name/course/event payload executed', R.ran);
  ok(!R.found.length, 'no name/course/event marker became live HTML or an attribute', R.found);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_code_xss_names ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
