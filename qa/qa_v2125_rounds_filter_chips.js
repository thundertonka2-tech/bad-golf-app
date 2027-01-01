// qa/qa_v2125_rounds_filter_chips.js -- Tyler 12/1: "It's missing the all, live and upcoming tabs on the home screen and rounds tab."
//   node qa/qa_v2125_rounds_filter_chips.js golf-app.html
// Same stubbed data as qa_v2123 (1 live round, 5 completed: tourney, league, casual x3); real renderers.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(`(() => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const D = (m, d) => new Date(2026, m, d, 12).toISOString();
      const hist = [
        { gameCode: 'G1', date: D(10, 28), course: 'Buffalo Creek Golf Club', courseId: 'bc', gross: 80, t2Id: 'T1' },
        { gameCode: 'G2', date: D(10, 27), course: 'The Shores Country Club', courseId: 'sh', gross: 87 },
        { gameCode: 'G3', date: D(10, 25), course: 'Buffalo Creek Golf Club', courseId: 'bc', gross: 85, lgSid: 'L1' },
        { gameCode: 'G4', date: D(10, 22), course: 'Tour 18 Dallas with a very long course name for the ellipsis', courseId: 'tr', gross: 104 },
        { gameCode: 'G5', date: D(10, 20), course: 'Buffalo Creek Golf Club', courseId: 'bc', gross: null } ];
      const mate = (nm, gs) => ({ name: nm, firstName: nm.split(' ')[0], scoreHistory: gs.map(([c, g]) => ({ gameCode: c, gross: g, date: D(10, 20) })) });
      const roster = [ { name: 'Tyler OConnor', firstName: 'Tyler', email: 'qa@x', scoreHistory: hist },
        mate('Steve Smith', [['G1', 73], ['G3', 76]]), mate('Gregory Jackson', [['G1', 83], ['G3', 84]]), mate('Frank Lee', [['G2', 87]]), mate('Rolo Diaz', [['G2', 105]]),
        mate('Larry King', [['G3', 76]]), mate('John Doe', [['G4', 78]]), mate('Rambo Ray', [['G4', 82]]), mate('Graham Bell', [['G4', 84]]), mate('Josh Hart', [['G4', 90]]), mate('Kevin Wells', [['G4', 91]]), mate('Mike Ross', [['G4', 95]]) ];
      const recent = [ { code: 'LIVE1', course: 'Buffalo Creek Golf Club', courseId: 'bc', players: 'Tyler OConnor, Steve Smith, Gregory Jackson', scoreLine: 'Tyler 29 · Steve 30 · Gregory 33', createdAt: Date.now(), updatedAt: Date.now() },
        { code: 'G5', course: 'Buffalo Creek Golf Club', players: 'Tyler OConnor, Kevin Wells', scoreLine: '2 Man Scramble · Tyler & Kevin 66', finishedAt: 1, createdAt: 1 },
        { code: 'G1', course: 'Buffalo Creek Golf Club', players: 'Tyler OConnor, Steve Smith, Gregory Jackson', scoreLine: 'Tyler 80 · Steve 73 · Gregory 83', finishedAt: 1, createdAt: 1 } ];
      window.__qa = { roster, recent, hist };
      _authUser = { id: 'qa-uid', email: 'qa@x' };
      isSignedIn = () => true; getMeName = async () => 'Tyler OConnor'; bgMyNames = () => ['Tyler OConnor', 'Tyler'];
      getPlayerRoster = async () => roster; getRecent = async () => recent; getSharedTombstones = async () => ({ rounds: new Set() });
      getLastGameCode = async () => window.__qaLast || null; safeGet = async (k, d) => (k === KEY_LAST ? (window.__qaLast || null) : d);
      tourneyRoundCodes = async () => new Set(['G1']); leagueRoundCodes = async () => new Set(['G3']);
      bgDiscoverMyLiveRounds = async () => 0; getMyHomeCourse = () => ({ id: 'bc', name: 'Buffalo Creek Golf Club' });
      try { supa = null; } catch (e) {} _bgHomeFeedLoad = async () => {}; state._homeRoundsExpanded = true;
      reconcileMyScoreHistory = async () => false; healRecentScoreLines = async () => false; isRoundStale = () => false;
    })()`);
    // ---------------- Home
    await p.evaluate(`window.__qaLast = 'LIVE1'; state._homeRowsFreshOnce = true; state._homeRoundsExpanded = false;`);
    await p.evaluate(`Promise.race([_renderHomeInvitesNow(), new Promise(r => setTimeout(r, 4000))])`);
    const H = await p.evaluate(async () => {
      document.getElementById('home-invites-card').style.display = 'block';
      const vis = () => [...document.querySelectorAll('#home-invites-list > *')].filter(e => e.style.display !== 'none' && e.offsetParent).map(e => e.dataset.st);
      const out = {}; const chips = [...document.querySelectorAll('#home-rounds-filter .bg-rt-chip')];
      out.chips = chips.map(c => c.textContent); out.count = document.getElementById('home-rounds-count').textContent;
      out.dbg = [document.getElementById('home-rounds-filter').getBoundingClientRect().width, ...[...document.querySelectorAll('#home-rounds-filter .bg-rt-chip')].map(c => Math.round(c.getBoundingClientRect().width))];
      out.hdr = !!document.querySelector('#home-invites-card .bg-rt-fhd h2') && !document.querySelector('#home-invites-card > p.help-text');
      const R = e => e.getBoundingClientRect(); const cr = R(document.getElementById('home-rounds-filter'));
      out.chipsFit = chips.every(c => R(c).right <= cr.right + 0.5); out.chipRows = new Set(chips.map(c => Math.round(R(c).top))).size;
      for (const f of ['all', 'live', 'upcoming', 'complete'].filter(f => chips.some(c => c.dataset.rf === f))) {
        chips.find(c => c.dataset.rf === f).click();
        out[f] = { vis: vis(), on: chips.filter(c => c.classList.contains('is-on')).map(c => c.dataset.rf), pressed: chips.find(c => c.dataset.rf === f).getAttribute('aria-pressed'),
          empty: getComputedStyle(document.getElementById('home-rounds-empty')).display !== 'none' ? document.getElementById('home-rounds-empty').textContent : '', more: (() => { const m = document.getElementById('home-rounds-showmore'); return (m && m.style.display !== 'none') ? m.textContent : ''; })() };
      }
      chips[0].click();
      return out;
    });
    ok(/^All\|(Live\|)?Upcoming\|Complete$/.test(H.chips.join('|')) && H.hdr, tag + ' home: title + four chips, help line gone', H.chips);
    ok(H.count === "5 rounds", tag + ' home: "5 rounds" count (finished ones, v2485)', H.count);
    if (H.chipRows > 1) console.log('chips', JSON.stringify(H.dbg));
    ok(H.chipsFit && H.chipRows === 1, tag + ' home: chips on one line inside the card', [H.chipsFit, H.chipRows]);
    ok(H.all.vis.length === 5 && H.all.vis[0] === 'live' && /Show all 6/.test(H.all.more), tag + ' home: All = live card + 4, Show all 6', H.all);
    if (H.live) ok(H.live.vis.join() === 'live' && H.live.on.join() === 'live' && H.live.pressed === 'true', tag + ' home: Live = just the live card, chip lit', H.live);
    ok(H.upcoming.vis.length === 0 && H.upcoming.empty === 'No upcoming rounds.', tag + ' home: Upcoming empty line', H.upcoming);
    ok(H.complete.vis.length === 5 && H.complete.vis.every(s => s === 'complete') && H.complete.more === '', tag + ' home: Complete = all 5 tiles, no Show all', H.complete);
    if (!dark) { await p.evaluate(() => { document.querySelector('#home-rounds-filter .bg-rt-chip').click(); }); await p.locator('#home-invites-card').screenshot({ path: SHOT + '/v2125_home_' + W + '.png' }); }
    // ---------------- Rounds tab
    await p.evaluate(`try { switchTab('rounds'); } catch (e) {}`); await p.waitForTimeout(300);
    await p.evaluate(`Promise.race([loadRounds(), new Promise(r => setTimeout(r, 4000))])`);
    const RT = await p.evaluate(() => {
      const shownRows = () => [...document.querySelectorAll('#rounds-list .rounds-row, #rounds-tourney-list .rounds-row, #rounds-league-list .rounds-row')].filter(r => r.offsetParent).map(r => r.dataset.st);
      const vis = id => { const e = document.getElementById(id); return !!(e && e.offsetParent); };
      const chips = [...document.querySelectorAll('#rounds-filter-bar .bg-rt-chip')];
      const out = { chips: chips.map(c => c.textContent), count: document.getElementById('rounds-filter-count').textContent };
      for (const f of ['all', 'live', 'upcoming', 'complete'].filter(f => chips.some(c => c.dataset.rf === f))) {
        chips.find(c => c.dataset.rf === f).click();
        out[f] = { rows: shownRows(), sched: vis('scheduled-rounds-card'), past: vis('btn-rounds-past'), tsec: vis('rounds-tourney-sec'), lsec: vis('rounds-league-sec'), tsetup: vis('rounds-tourney-setup-card'), search: vis('rounds-search'),
          empty: vis('rounds-filter-empty') ? document.getElementById('rounds-filter-empty').textContent : '', on: chips.filter(c => c.classList.contains('is-on')).map(c => c.dataset.rf) };
      }
      chips[0].click();
      return out;
    });
    ok(/^All\|(Live\|)?Upcoming\|Complete$/.test(RT.chips.join('|')) && RT.count === '6 rounds', tag + ' rounds: four chips + "6 rounds"', [RT.chips, RT.count]);
    ok(RT.all.rows.length === 6 && RT.all.sched && RT.all.past && RT.all.tsec && RT.all.lsec && RT.all.tsetup, tag + ' rounds: All = the tab as before', RT.all);
    if (RT.live) ok(RT.live.rows.join() === 'live' && !RT.live.sched && !RT.live.past && !RT.live.tsec && !RT.live.lsec && !RT.live.search && RT.live.on.join() === 'live', tag + ' rounds: Live = only the live round', RT.live);
    ok(RT.upcoming.rows.length === 0 && RT.upcoming.sched && RT.upcoming.tsetup && !RT.upcoming.past && !RT.upcoming.tsec && /upcoming|scheduled/i.test(RT.upcoming.empty), tag + ' rounds: Upcoming = Scheduled Rounds card (+ tournament setup), no completed', RT.upcoming);
    ok(RT.complete.rows.length === 5 && RT.complete.rows.every(s => s === 'complete') && RT.complete.past && RT.complete.tsec && RT.complete.lsec && !RT.complete.sched, tag + ' rounds: Complete = regular + tournament + league sections, Enter a Past Round', RT.complete);
    // My Stats list (same renderer, other target) ignores the Rounds-tab filter
    const ST = await p.evaluate(async () => { state._roundsFilter = 'live'; await Promise.race([loadRoundsInto({ empty: 'stats-rounds-empty-card', listCard: 'stats-rounds-list-card', list: 'stats-rounds-list', search: 'stats-rounds-search', showmore: 'stats-rounds-showmore', sched: '', schedList: '' }), new Promise(r => setTimeout(r, 4000))]);
      const n2 = [...document.querySelectorAll('#stats-rounds-list .rounds-row')].filter(r => r.style.display !== 'none').length; state._roundsFilter = 'all'; return n2; });
    ok(ST >= 5, tag + ' stats: my Stats list is not filtered by the Rounds tab chips', ST);
    if (!dark) await p.locator('#rounds-filter-bar').screenshot({ path: SHOT + '/v2125_rounds_bar_' + W + '.png' });
    ok(errs.length === 0, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2125 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
