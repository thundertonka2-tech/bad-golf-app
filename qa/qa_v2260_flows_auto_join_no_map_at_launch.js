// qa_v2260_flows_auto_join_no_map_at_launch.js -- Tyler's rule: the GPS map must not open by itself at startup (patch flows 06).
// Launch with an invite waiting to a live round the host put me on by account (the v2032 automatic join):
//   - I am joined and land on the Score screen, with the "You're in ..." note
//   - the map and its "Turn on location" card are NOT open
//   - the GPS button still opens the map
//   - later in the session (not startup) an automatic join opens the map as before
//   node qa_v2260_flows_auto_join_no_map_at_launch.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});DB.games.forEach(function(r){if(r.data&&r.data.createdBy===h.U1)r.data.createdBy='Kevin Wells';});
 var rec=DB.games.filter(function(r){return /^recent:/.test(r.code)})[0];rec.data=rec.data.filter(function(r){return !/^(LIVE1QA|EVT1QA)$/.test(r.code)});DB.games=DB.games.filter(function(r){return r.code!=='EVT1QA'});};`;
H.runTest('qa_v2260_flows_auto_join_no_map_at_launch', process.argv[2], { pre: PRE }, async (p, ok, H) => {
  await H.sleep(2500);
  const A = await p.evaluate(() => ({ code: state.game && state.game.code, view: state.viewOnlyMode, panel: (document.querySelector('.panel.active') || {}).id, gps: document.body.classList.contains('gps-open') || document.getElementById('gps-overlay').classList.contains('open'), denied: (() => { const d = document.getElementById('gps-denied-panel'); return !!(d && d.offsetParent !== null && getComputedStyle(d).display !== 'none' && d.getBoundingClientRect().height > 0); })(), toast: document.getElementById('toast').textContent, inv: window.__fakeDB.game_invites.map(i => i.status).join() }));
  ok(A.code === 'LIVE1QA' && !A.view && A.inv === 'accepted', 'launch with the invite waiting: I am joined to the round automatically', A);
  ok(A.panel === 'panel-score', 'and land on the Score screen', A.panel);
  ok(!A.gps, 'the GPS map did not open by itself at startup', A);
  ok(!A.denied, 'no "Turn on location" card over the app', A);
  const B = await p.evaluate(async () => { const b = document.getElementById('btn-gps-view'); if (b) b.click(); await new Promise(r => setTimeout(r, 2500)); const open = document.getElementById('gps-overlay').classList.contains('open'); try { const d = document.getElementById('gps-denied-panel'); if (d) d.style.display = 'none'; gpsView.close(); } catch (e) {} return { btn: !!b, open }; });
  ok(B.btn && B.open, 'tapping GPS still opens the map', B);
  // later in the session: unchanged
  const C = await p.evaluate(async () => { const real = performance.now.bind(performance); performance.now = () => real() + 120000;
    await discardActiveRound(); await new Promise(r => setTimeout(r, 500));
    const g = window.__fakeDB.games.find(r => r.code === 'LIVE1QA').data;
    await acceptIncomingInvite({ id: 'gi1', from_user: '22222222-2222-4222-8222-222222222222', game_code: 'LIVE1QA', course: g.course, status: 'pending' }, { auto: true });
    await new Promise(r => setTimeout(r, 2500));
    const r = { code: state.game && state.game.code, open: document.getElementById('gps-overlay').classList.contains('open') }; performance.now = real; return r; });
  ok(C.code === 'LIVE1QA' && C.open, 'an automatic join later in the session opens the map as before', C);
});
