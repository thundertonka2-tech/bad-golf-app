// qa/qa_v2163_home_t2_tile.js -- Tyler 12/2: Home's upcoming tournament day looks like the Rounds tab tile
// (event name title, course · Group N, player bubbles, tee time big on the right).
//   node qa/qa_v2163_home_t2_tile.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '') + (process.env.QA_DESK ? ' desk' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(`(() => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const t = new Date(); const d1 = ymd(t), d2 = ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 4));
      const DB = {
        tournament_players: [['p1','T1','Tyler OConnor','qa-uid'],['p2','T1','Rambo Ray'],['p3','T1','MC Davis'],['p4','T1','Kevin Wells'],['p5','T2','Tyler OConnor','qa-uid'],['p6','T2','Frank Lee'],['p7','T2','Kevin Wells']]
          .map(a => ({ id: a[0], tournament_id: a[1], display_name: a[2], user_id: a[3] || null, active: true })),
        tournament_days: [{ id: 'd1', tournament_id: 'T1', day_number: 1, play_date: d1, status: 'pending' }, { id: 'd2', tournament_id: 'T2', day_number: 1, play_date: d2, status: 'pending' }],
        tournament_groups: [{ id: 'g1', day_id: 'd1', group_number: 1, tee_time: '1:00 PM' }, { id: 'g2', day_id: 'd1', group_number: 2, tee_time: '1:10 PM' }, { id: 'g3', day_id: 'd2', group_number: 1, tee_time: '7:00 AM' }],
        tournament_group_members: [['g1','p1'],['g1','p2'],['g1','p3'],['g1','p4'],['g3','p5'],['g3','p6'],['g3','p7']].map((a, i) => ({ id: 'm' + i, group_id: a[0], tournament_player_id: a[1] })) };
      const q = (name) => { const f = []; const api = { select() { return api; }, eq(c, v) { f.push(r => String(r[c]) === String(v)); return api; }, in(c, v) { f.push(r => v.map(String).includes(String(r[c]))); return api; },
        order() { return api; }, limit() { return api; }, gte() { return api; }, lte() { return api; }, not() { return api; }, is() { return api; }, or() { return api; }, neq() { return api; }, ilike() { return api; },
        maybeSingle() { return Promise.resolve({ data: null, error: null }); }, single() { return Promise.resolve({ data: null, error: null }); },
        then(res, rej) { return Promise.resolve({ data: (DB[name] || []).filter(r => f.every(fn => fn(r))), error: null }).then(res, rej); } }; return api; };
      _authUser = { id: 'qa-uid', email: 'qa@x' };
      isSignedIn = () => true; getMeName = async () => 'Tyler OConnor'; bgMyNames = () => ['Tyler OConnor', 'Tyler'];
      getPlayerRoster = async () => []; getRecent = async () => []; getSharedTombstones = async () => ({ rounds: new Set() });
      getLastGameCode = async () => null; tourneyRoundCodes = async () => new Set(); leagueRoundCodes = async () => new Set();
      bgDiscoverMyLiveRounds = async () => 0; getMyHomeCourse = () => ({ id: 'bc', name: 'Buffalo Creek Golf Club' });
      supa = { from: q, rpc: () => Promise.resolve({ data: null, error: { message: 'no' } }), channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel() {} };
      _bgHomeFeedLoad = async () => {}; state._homeRoundsExpanded = true;
      t2ListMine = async () => [{ id: 'T1', name: 'Bad Golf Wednesday 12/2', num_days: 1, status: 'scheduled', created_at: '2', settings: { dayCourses: { 1: { id: 'bc', name: 'Buffalo Creek Golf Club' } } } },
                                { id: 'T2', name: 'Birdie Bump Sunday', num_days: 1, status: 'scheduled', created_at: '1', settings: { dayCourses: { 1: { id: 'bc', name: 'Buffalo Creek Golf Club' } } } }];
      window.__avAsk = []; const _afn = bgAvatarForName; bgAvatarForName = function (n) { window.__avAsk.push(n); return _afn.apply(this, arguments); }; reconcileMyScoreHistory = async () => false; healRecentScoreLines = async () => false; isRoundStale = () => false;
    })()`);
    await p.evaluate(`state._homeRowsFreshOnce = true;`);
    await p.evaluate(`Promise.race([_renderHomeInvitesNow(), new Promise(r => setTimeout(r, 5000))])`);
    const H = await p.evaluate(() => {
      const card = document.getElementById('home-invites-card'); const list = document.getElementById('home-invites-list');
      card.style.display = 'block'; const R = e => e.getBoundingClientRect(); const cr = R(list);
      const tiles = [...list.querySelectorAll('.bg-rt')].filter(t => t.style.display !== 'none');
      return { tiles: tiles.map(t => ({ cls: t.className, crs: (t.querySelector('.bg-rt-cn') || {}).textContent, g: (t.querySelector('.bg-rt-gn') || {}).textContent || '',
        gl: (t.querySelector('.bg-rt-gl') || t.querySelector('.bg-rt-gr') || {}).textContent || '', tag: (t.querySelector('.bg-rt-tag') || {}).textContent || '',
        pn: (t.querySelector('.bg-rt-pn') || {}).textContent || '', bub: t.querySelectorAll('.bg-rt-pp > *, .bg-rt-av, .bg-av').length, sub: (t.querySelector('.bg-rt-sub') || {}).textContent || '',
        inside: R(t).left >= cr.left - 0.5 && R(t).right <= cr.right + 0.5 })), sx: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    const a = H.tiles.find(x => /Wednesday/.test(x.crs || '')), c = H.tiles.find(x => /Birdie Bump/.test(x.crs || ''));
    ok(a && c, tag + ' both tournament days are tiles titled by the event', H.tiles.map(x => x.crs));
    ok(a && a.g === '1:00' && /PM/.test(a.gl) && c && c.g === '7:00' && /AM/.test(c.gl), tag + ' tee time big on the right', [a && [a.g, a.gl], c && [c.g, c.gl]]);
    ok(a && /Buffalo Creek Golf Club · Group 1/.test(a.sub) && /SCHEDULED/i.test(a.sub), tag + ' sub: SCHEDULED + course · Group 1', a && a.sub);
    ok(a && /Rambo/.test(a.pn) && /Kevin/.test(a.pn) && /MC/.test(a.pn), tag + ' my group as player names', a && a.pn);
    ok(a && a.tag === 'TOURNEY' && /bg-rt--t/.test(a.cls), tag + ' green TOURNEY tile', a && [a.tag, a.cls]);
    ok(H.tiles.every(x => x.inside) && !H.sx, tag + ' inside the card, no sideways scroll');
    ok(a && /bg-rt--sched/.test(a.cls) && c && /bg-rt--sched/.test(c.cls), tag + ' v2185: scheduled tiles carry the blue tint (bg-rt--sched)', H.tiles.map(x => x.cls));
    const ask = await p.evaluate(() => window.__avAsk);
    ok(ask.includes('Kevin Wells') && ask.includes('Rambo Ray') && !ask.includes('Kevin W'), tag + ' bubbles look photos up by FULL name (v2166)', ask);
    ok(!errs.length, tag + ' no page errors', errs);
    await p.locator('#home-invites-card').screenshot({ path: SHOT + '/v2163_home_' + W + (dark ? '_dark' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2163 ' + (n - fails.length) + '/' + n);
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
