// qa/qa_v2305b_team_logo_and_assign.js -- Tyler 12/19: the team logo button "did nothing" (picker opened behind the
// Team names screen), and after team names the next step should be putting players on teams.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); _authUser = { id: 'U' };
    window.__pl = ['Tyler OConnor', 'Kevin Wells', 'Hoon Choi', 'Gregory Jackson', 'Steve Miller', 'Don Stokely'].map((nm, i) => ({ id: 'p' + i, tournament_id: 'T', display_name: nm, handicap: 5 + i, team: null }));
    _t2Current = { id: 'T', name: 'Bad Golf Invitational', team_a_name: 'Bad Golfers', team_b_name: 'Bogey Nights', settings: { type: 'team', quickSetup: true }, num_days: 1, status: 'draft', commissioner_id: 'U' };
    t2MergeSettings = async (id, fn) => { fn(_t2Current.settings); return true; };
    renderT2Home = async () => {};
    t2GetPlayers = async () => window.__pl.map(x => Object.assign({}, x));
    t2SetPlayerTeam = async (pid, team) => { const x = window.__pl.find(y => y.id === pid); if (x) x.team = team; return true; };
    t2Update = async () => true;
    window.__done = 0;
    openT2TeamNamesEditor(async () => { window.__done++; await openT2TeamsSheet(_t2Current, () => { window.__done += 10; }); });
  });
  await p.waitForTimeout(300);
  await p.click('.t2tn-logo[data-team="A"]'); await p.waitForTimeout(200);
  const L = await p.evaluate(() => { const pn = document.getElementById('t2-logo-panel'); const r = pn && pn.querySelector('.t2-av').getBoundingClientRect(); const hit = r && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { open: !!pn, onTop: !!(hit && hit.closest('#t2-logo-panel')), title: pn && pn.querySelector('h3').textContent }; });
  ok(L.open && L.onTop, 'logo picker opens ON TOP of the Team names screen (was hidden behind it)', L);
  ok(/Bad Golfers/.test(L.title), 'picker names the team', L.title);
  await p.screenshot({ path: SHOT + '/v2305_logo.png' });
  await p.evaluate(() => { t2AvatarDataUrl = async () => 'data:image/jpeg;base64,AAAA'; });   // file:// can't read a picture back
  await p.click('#t2-logo-panel .t2-av[data-k="tanked"]'); await p.waitForTimeout(400);
  const L2 = await p.evaluate(() => ({ panel: !!document.getElementById('t2-logo-panel'), saved: !!_t2Current.settings.logoA, shown: (document.querySelector('.t2tn-logo[data-team="A"]') || {}).innerHTML || '' }));
  ok(!L2.panel && L2.saved && !/<svg/.test(L2.shown), 'pick saves and the Team names screen shows the new logo at once', L2);
  await p.click('#t2tn-done'); await p.waitForTimeout(600);
  const T = await p.evaluate(() => { const s = document.getElementById('t2tm-sheet'); return { open: !!s, cb: window.__done, txt: s ? s.innerText : '', chips: s ? s.querySelectorAll('.bg-tn-p').length : 0 }; });
  ok(T.open && T.cb === 1 && /Who’s on which team/.test(T.txt) && T.chips === 6 && /Not on a team[\s\S]*6 players/.test(T.txt), 'Done goes straight to Who\u2019s on which team (6 to place)', T);
  await p.click('.t2tm-bal[data-hcp="1"]'); await p.waitForTimeout(500);
  const B = await p.evaluate(() => ({ a: __pl.filter(x => x.team === 'A').length, b: __pl.filter(x => x.team === 'B').length, txt: document.getElementById('t2tm-sheet').innerText }));
  ok(B.a === 3 && B.b === 3 && /3 v 3/.test(B.txt), 'Balance by handicap puts 3 on each team (saved)', B);
  await p.screenshot({ path: SHOT + '/v2305_teams.png' });
  await p.click('#t2tms-done'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.getElementById('t2tm-sheet') && window.__done === 11), 'Done closes and returns to the list', 0);
  // checklist row
  const R = await p.evaluate(async () => {
    const t = Object.assign({}, _t2Current, { settings: Object.assign({}, _t2Current.settings) });
    let html = '';
    try { const q = await bgT2QuickChecklist(t, [{ id: 'd1', day_number: 1, play_date: '2026-12-20' }], __pl); html = (q && q.html) || ''; } catch (e) { html = 'ERR ' + e.message; }
    if (!html) html = (document.getElementById('t2-settings-hub') || {}).innerHTML || '';
    const order = []; html.replace(/data-act="([a-z]+)/g, (m, a) => { order.push(a); return m; });
    return { order: order.slice(0, 6), hasAssign: /Who&rsquo;s on which team|Who’s on which team/.test(html), sub: (html.match(/Who(?:&rsquo;|’)s on which team<\/[^>]+>\s*<[^>]+>([^<]*)/) || [])[1] || '' };
  });
  ok(R.hasAssign && R.order.indexOf('assign') === R.order.indexOf('teams') + 1, 'checklist: Who\u2019s on which team comes right after Team names & logos', R);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
