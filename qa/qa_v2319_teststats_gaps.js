// qa/qa_v2319_teststats_gaps.js -- v2319: TEST event rounds out of stats/badges; full-setup tourney from a trip links;
// Ryder Cup off Configure Day for two-team cups; banker name keeps its case; welcome pop-up gone.
//   node qa/qa_v2319_teststats_gaps.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 600)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  let X = await p.evaluate(() => [bgIsTestStat({ gameCode: 'MI26D5G4' }), bgIsTestStat({ gameCode: 'PH26D1G12' }), bgIsTestStat({ gameCode: 'X', t2Name: 'TEST \u2014 Pinehurst 2026' }),
    bgIsTestStat({ gameCode: 'ELM24' }), bgIsTestStat({ gameCode: 'ALBATROSS80', t2Name: 'Kerbo Group' }), bgIsTestStat({ date: 1, course: 'Testa Ranch' }), bgIsTestStat(null)]);
  ok(X.join() === 'true,true,true,false,false,false,false', 'test-round rule', X);
  X = await p.evaluate(async () => {
    localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify([{ name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', scoreHistory: [{ gameCode: 'MI26D5G4', gross: 80 }, { gameCode: 'ELM24', gross: 88 }, { gameCode: 'Q1', t2Name: 'TEST \u2014 Scottsdale 2026' }] },
      { name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', scoreHistory: [{ gameCode: 'PINE79', gross: 90 }] }]));
    try { invalidatePlayerRosterCache(); } catch (e) {}
    const r = await getPlayerRoster();
    return r.map(x => x.name + ':' + (x.scoreHistory || []).map(s => s.gameCode).join('|')).join(' ; ');
  });
  ok(X === 'Tyler OConnor:ELM24 ; Kevin Wells:PINE79', 'roster read drops TEST event rounds, keeps real ones', X);
  X = await p.evaluate(() => { const pl = [{ id: 'a', name: 'Tyler OConnor', scores: Array(18).fill(4) }];
    return [Object.keys(bgBadgesFromGame({ code: 'MI26D5G4', testRound: true, finishedAt: Date.now(), players: pl, holes: 18 }, 'tyler oconnor')).length]; });
  ok(X[0] === 0, 'a TEST round earns no badges', X);
  X = await p.evaluate(() => { const el = document.createElement('span'); el.className = 'banker-name-tag'; el.textContent = 'Casey Rivers (banker)'; document.body.appendChild(el); const t = getComputedStyle(el).textTransform; el.remove(); return t; });
  ok(X === 'none', 'banker name keeps its capitals', X);
  X = await p.evaluate(() => !!document.getElementById('welcome-modal'));
  ok(X === false, 'unused welcome pop-up removed', X);
  // Ryder Cup tile off Configure Day for a two-team cup, still there for a Teams-of-4 event
  X = await p.evaluate(() => {
    const cb = document.getElementById('game-ryder-cup'); if (!cb) return 'no tile';
    const card = cb.closest('.game-toggle'); const out = [];
    state._t2FieldCount = 8;
    _t2Current = { id: 'T', type: 'team', settings: { type: 'team' }, num_days: 2, team_count: 2 };
    t2FilterDayConfigGames(true); out.push(card.style.display);
    _t2Current = { id: 'T', type: 'team', settings: { type: 'team', pairs: true, teamCount: 4 }, num_days: 2 };
    t2FilterDayConfigGames(true); out.push(card.style.display || 'shown');
    t2FilterDayConfigGames(false); _t2Current = null; return out.join();
  });
  ok(X === 'none,shown', 'Ryder Cup hidden on a two-team cup day only', X);
  // "Use the full setup" from a trip keeps the trip: prefilled, then the new tourney links
  X = await p.evaluate(async () => {
    _authUser = { id: 'U' }; supaReady = true; window.__rpc = [];
    supa = { rpc: async (nm, a) => { __rpc.push([nm, a]); return { data: { ok: true, added: 1 }, error: null }; }, from: () => { const q = { select: () => q, eq: () => q, in: () => q, order: () => q, limit: () => q, gte: () => q, is: () => q, maybeSingle: async () => ({ data: null, error: null }), single: async () => ({ data: null, error: null }), then: r => r({ data: [], error: null }), update: () => q, insert: () => q, upsert: () => q, delete: () => q }; return q; } };
    openT2Create(); _bgQs.trip = { id: 'TRIP1', people: [{ name: 'Tyler OConnor', uid: 'U', isMe: true }, { name: 'Kevin Wells', uid: 'K' }] };
    _bgQs.name = 'Myrtle Beach 2027'; _bgQs.days = 3; _bgQs.date = '2027-05-06'; _bgQsRender();
    document.getElementById('t2qs-classic').click(); await new Promise(r => setTimeout(r, 200));
    const v = id => (document.getElementById(id) || {}).value;
    const pre = [v('t2c-name'), v('t2c-date'), v('t2c-days'), document.getElementById('t2-create-modal').classList.contains('show')];
    window.__added = [];
    window.t2Create = window.t2Create;  // keep the wrapped one; mock the raw insert underneath
    window._t2CreateRaw = async o => ({ id: 'TC', name: o.name, settings: {}, num_days: o.numDays });
    window.t2Update = async () => true; window.t2MergeSettings = async () => true; window.t2SetDays = async () => null; window.getMeName = async () => 'Tyler OConnor';
    window.t2AddPlayer = async (tid, pl) => { __added.push(pl.displayName); return {}; }; window.t2GetPlayers = async () => [];
    window.openT2Home = async () => {}; window.openT2Wizard = async () => {}; window.renderT2List = async () => {};
    try { await submitT2Create(); } catch (e) { pre.push('ERR ' + e.message); }
    await new Promise(r => setTimeout(r, 300));
    return { pre: pre, added: __added, rpc: __rpc.filter(x => x[0] === 'trip_link_tourney').map(x => x[1]) };
  });
  ok(X.pre[0] === 'Myrtle Beach 2027' && X.pre[1] === '2027-05-06' && X.pre[2] === '3' && X.pre[3] === true, 'full setup opens with the trip name, date and days', X.pre);
  ok(X.rpc.length === 1 && X.rpc[0].p_trip === 'TRIP1' && X.rpc[0].p_tourney === 'TC', 'full-setup tourney is linked to the trip', X);
  ok(X.added.indexOf('Kevin Wells') >= 0, 'trip people added to the full-setup tourney', X.added);
  // a later full setup (not from a trip) never links
  X = await p.evaluate(async () => { __rpc = []; openT2CreateClassic(); document.getElementById('t2c-name').value = 'Plain cup'; try { await submitT2Create(); } catch (e) {} await new Promise(r => setTimeout(r, 200)); return __rpc.filter(x => x[0] === 'trip_link_tourney').length; });
  ok(X === 0, 'a plain full setup does not link anything', X);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + ' ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
