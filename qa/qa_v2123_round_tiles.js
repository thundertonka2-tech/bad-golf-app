// qa/qa_v2123_round_tiles.js -- Tyler 12/1: Home "Your rounds", the Rounds tab and Stats as round tiles + blue live card.
//   node qa/qa_v2123_round_tiles.js golf-app.html
// Drives the REAL renderers (_renderHomeInvitesNow, loadRounds, renderFriendStatsRounds) with stubbed data reads.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true], [375, false]]) {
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
    for (const last of [null, 'LIVE1']) {
      await p.evaluate(`window.__qaLast = ${JSON.stringify(last)}; state._homeRowsFreshOnce = true;`);
      await p.evaluate(`Promise.race([_renderHomeInvitesNow(), new Promise(r => setTimeout(r, 4000))])`);
      const H = await p.evaluate(() => {
        const card = document.getElementById('home-invites-card'); const list = document.getElementById('home-invites-list');
        card.style.display = 'block'; const R = e => e.getBoundingClientRect(); const cr = R(list);
        const live = [...list.querySelectorAll('.bg-rl')], tiles = [...list.querySelectorAll('.bg-rt')].filter(t => t.style.display !== 'none');
        return { live: live.length, btn: live[0] && live[0].querySelector('.home-invite-btn') ? live[0].querySelector('.home-invite-btn').textContent : '',
          big: live[0] && live[0].querySelector('.bg-rl-bn') ? live[0].querySelector('.bg-rl-bn').textContent : '',
          liveFirst: list.firstElementChild && list.firstElementChild.classList.contains('bg-rl'),
          tiles: tiles.map(t => ({ cls: t.className, crs: (t.querySelector('.bg-rt-cn') || {}).textContent, g: (t.querySelector('.bg-rt-gn') || {}).textContent || '', ha: (t.querySelector('.bg-rt-ha title') || {}).textContent || '',
            tag: (t.querySelector('.bg-rt-tag') || {}).textContent || '', pn: (t.querySelector('.bg-rt-pn') || {}).textContent || '', sub: (t.querySelector('.bg-rt-sub') || {}).textContent || '',
            inside: R(t).left >= cr.left - 0.5 && R(t).right <= cr.right + 0.5, gIn: !t.querySelector('.bg-rt-gn') || R(t.querySelector('.bg-rt-gr')).right <= R(t).right, troph: /\u{1F3C6}/u.test(t.textContent),
            cnClip: (() => { const c = t.querySelector('.bg-rt-cn'); return c.scrollWidth > c.clientWidth; })() })),
          key: (document.getElementById('home-rounds-key') || {}).textContent || '', sx: document.documentElement.scrollWidth > innerWidth + 1 };
      });
      const T = H.tiles; const t2 = s => T.find(x => (x.crs || '').indexOf(s) === 0);
      ok(H.live === 1 && H.liveFirst, tag + ' home: one blue live card, on top', H);
      ok(H.btn === (last ? 'Resume scoring' : 'Join round'), tag + ' home: live button reads ' + (last ? 'Resume scoring (this phone scores)' : 'Join round'), H.btn);
      ok(H.big === '29', tag + ' home: my gross so far is the big number on the live card', H.big);
      ok(T.length === 5, tag + ' home: all five completed rounds as tiles (expanded)', T.length);
      const g1 = T.find(x => x.g === '80'), g3 = T.find(x => x.g === '85'), g2 = T.find(x => x.g === '87'), g4 = T.find(x => x.g === '104');
      ok(g1 && /bg-rt--t/.test(g1.cls) && g1.tag === 'TOURNEY', tag + ' home: tournament tile is green with TOURNEY', g1);
      ok(g3 && /bg-rt--l/.test(g3.cls) && g3.tag === 'LEAGUE', tag + ' home: league tile is red with LEAGUE', g3);
      ok(g2 && /bg-rt--c/.test(g2.cls) && !g2.tag, tag + ' home: casual tile plain', g2);
      ok(g1 && g1.ha === 'Home course' && g2 && g2.ha === 'Away round', tag + ' home: house at home, pin away', [g1 && g1.ha, g2 && g2.ha]);
      ok(T.every(x => !x.troph), tag + ' home: no trophy icons', T.filter(x => x.troph).map(x => x.crs));
      ok(g1 && /Steve 73/.test(g1.pn) && /Gregory 83/.test(g1.pn), tag + ' home: partners with scores', g1 && g1.pn);
      ok(g4 && /\+1 more/.test(g4.pn), tag + ' home: 6 partners cap at 5 + "+1 more"', g4 && g4.pn);
      ok(g1 && !/Gross \d/.test(g1.sub), tag + ' home: no "Nov 28 · Gross 80" text line (tile shows both)', g1 && g1.sub);
      const tm = T.find(x => /Scramble/.test(x.sub));
      ok(tm && tm.g === '66' && tm.pn === 'Kevin' && tm.sub === '2 Man Scramble', tag + ' home: team-ball round -- my team score big, teammate as the circle (v2147)', tm);
      ok(T.every(x => x.inside && x.gIn) && !H.sx, tag + ' home: tiles and gross inside the card, nothing scrolls sideways', T.filter(x => !x.inside || !x.gIn));
      ok(/Tournament/.test(H.key) && /League/.test(H.key) && /Home course/.test(H.key), tag + ' home: key lists what is on screen', H.key);
      if (last && !dark) await p.locator('#home-invites-card').screenshot({ path: SHOT + '/v2123_home_' + W + '.png' });
      if (last && dark) await p.locator('#home-invites-card').screenshot({ path: SHOT + '/v2123_home_' + W + '_dark.png' });
    }
    // ---------------- Rounds tab
    await p.evaluate(`window.__qaLast = 'LIVE1'; try { switchTab('rounds'); } catch (e) {}`);
    await p.waitForTimeout(300);
    await p.evaluate(() => { window.__avAsk = []; if (!window.__avWrapped) { window.__avWrapped = 1; const _f = bgAvatarForName; bgAvatarForName = function (n) { window.__avAsk.push(n); return _f.apply(this, arguments); }; } });
    await p.evaluate(`Promise.race([loadRounds(), new Promise(r => setTimeout(r, 4000))])`);
    { const ask = await p.evaluate(() => window.__avAsk.slice()); ok(ask.includes('Steve Smith') && ask.includes('Gregory Jackson'), tag + ' rounds: bubbles look photos up by FULL name (v2167)', ask.slice(0, 20)); }
    const RT = await p.evaluate(() => {
      const R = e => e.getBoundingClientRect();
      const grab = id => { const h = document.getElementById(id); if (!h) return []; return [...h.querySelectorAll('.bg-rt, .bg-rl')].filter(t => t.offsetParent).map(t => ({ cls: t.className, g: (t.querySelector('.bg-rt-gn') || {}).textContent || '', tag: (t.querySelector('.bg-rt-tag, .bg-rl-tag') || {}).textContent || '', btn: (t.querySelector('.recent-open-btn') || {}).textContent || '', tap: !!t.querySelector('.recent-row-tap, .past-row-tap'), w: Math.round(R(t).width), bb: getComputedStyle(t).borderBottomStyle + ' ' + getComputedStyle(t).borderBottomColor, ha: (t.querySelector('.bg-rt-ha title') || {}).textContent || '' })); };
      return { main: grab('rounds-list'), t: grab('rounds-tourney-list'), l: grab('rounds-league-list'), sx: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    const live = RT.main.find(x => /bg-rl/.test(x.cls));
    ok(live && live.btn === 'Resume scoring' && live.tap, tag + ' rounds: live card with Resume scoring, tap target kept', RT.main.map(x => x.cls + '|' + x.btn));
    ok(RT.main.some(x => x.g === '87' && /bg-rt--c/.test(x.cls) && x.ha === 'Away round'), tag + ' rounds: regular round tile with gross + away pin', RT.main);
    ok(RT.t.length === 1 && /bg-rt--t/.test(RT.t[0].cls) && RT.t[0].g === '80', tag + ' rounds: tournament section tile is green', RT.t);
    ok(RT.l.length === 1 && /bg-rt--l/.test(RT.l[0].cls) && RT.l[0].g === '85', tag + ' rounds: league section tile is red', RT.l);
    ok(RT.main.concat(RT.t, RT.l).filter(x => /bg-rt /.test(x.cls + ' ')).every(x => /solid/.test(x.bb)), tag + ' rounds: list filter does not strip the tile border', RT.main.map(x => x.bb));
    ok(!RT.sx, tag + ' rounds: nothing scrolls sideways');
    // search still works across tiles (date text + partner)
    const SR = await p.evaluate(() => { const s = document.getElementById('rounds-search'); s.value = 'shores'; s.oninput(); const v = [...document.querySelectorAll('#rounds-list .rounds-row')].filter(r => r.style.display !== 'none').length; s.value = ''; s.oninput(); return v; });
    ok(SR === 1, tag + ' rounds: search finds the Shores tile', SR);
    if (!dark) await p.locator('#panel-rounds').screenshot({ path: SHOT + '/v2123_rounds_' + W + '.png' });
    // ---------------- Stats, a friend's rounds
    const FS = await p.evaluate(async () => {
      const card = document.getElementById('stats-rounds-card'); if (card) card.style.display = 'block';
      try { switchTab('stats'); } catch (e) {}
      const fr = { name: 'Steve Smith', scoreHistory: [ { gameCode: 'G1', date: new Date(2026, 10, 28, 12).toISOString(), course: 'Buffalo Creek Golf Club', gross: 73, t2Id: 'T1' }, { gameCode: 'G3', date: new Date(2026, 10, 25, 12).toISOString(), course: 'Buffalo Creek Golf Club', gross: 76, lgSid: 'L1' } ] };
      await renderFriendStatsRounds(fr, fr.scoreHistory);
      return [...document.querySelectorAll('#stats-rounds-list > div')].map(t => ({ cls: t.className, role: t.getAttribute('role'), g: (t.querySelector('.bg-rt-gn') || {}).textContent || '', pn: (t.querySelector('.bg-rt-pn') || {}).textContent || '', ha: !!t.querySelector('.bg-rt-ha'), innerRole: !!t.querySelector('.bg-rt-main[role]') }));
    });
    ok(FS.length === 2 && /bg-rt--t/.test(FS[0].cls) && FS[0].g === '73' && /bg-rt--l/.test(FS[1].cls), tag + ' stats (friend): tiles, green tourney + red league, friend gross', FS);
    ok(FS[0] && /Tyler 80/.test(FS[0].pn) && /Gregory 83/.test(FS[0].pn) && !/Steve/.test(FS[0].pn), tag + ' stats (friend): partners drop the friend, include me', FS[0] && FS[0].pn);
    ok(FS.every(x => !x.ha && x.role === 'button' && !x.innerRole), tag + ' stats (friend): no home/away icon (that is MY home course), one button role', FS);
    // keyboard: Enter on a tile opens it
    const KB = await p.evaluate(() => { let hit = 0; const t = document.querySelector('#rounds-list .bg-rt-main'); if (!t) return -1; const o = t.onclick; t.onclick = () => { hit++; }; t.focus(); t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); t.onclick = o; return hit; });
    ok(KB === 1, tag + ' keyboard: Enter on a tile taps it', KB);
    ok(errs.length === 0, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2123 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
