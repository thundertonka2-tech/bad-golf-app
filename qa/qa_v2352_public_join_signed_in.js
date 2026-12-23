// A round invite link opened in a browser that is ALREADY signed in must land in the round, not behind the "You're invited" greeting.
// usage: node qa/qa_v2352_public_join_signed_in.js golf-app.html
const L = require('./qa_v2352_public_links_lib.js');
(async () => { const S = await L.start(process.argv[2] || 'golf-app.html'); let bad = 0; const ok = (c, n, d) => { console.log((c ? '  ok   ' : '  FAIL ') + n + (c ? '' : '   ' + JSON.stringify(d))); if (!c) bad++; };
  let p = await S.open({ url: '?join=LIVE1QA', signedIn: true, wait: 4000 });
  let t = await p.evaluate(() => ({ greet: !!document.getElementById('bg-join-welcome'), code: state.game && state.game.code, auth: document.getElementById('auth-modal').classList.contains('show') }));
  ok(!t.greet, 'signed in: greeting is gone', t); ok(t.code === 'LIVE1QA', 'signed in: the round is open', t); ok(!t.auth, 'signed in: no sign-in box', t); await p.done();
  p = await S.open({ url: '?join=LIVE1QA', signedIn: false });
  t = await p.evaluate(() => { const g = !!document.getElementById('bg-join-welcome'); document.getElementById('bg-join-welcome-continue').click(); return { g, auth: document.getElementById('auth-modal').classList.contains('show'), key: localStorage.getItem('golf:pending-join-link') }; });
  ok(t.g && t.auth && t.key === 'LIVE1QA', 'signed out: greeting, then sign-in, invite kept', t);
  await p.evaluate(() => window.__fakeClient.auth.signInWithPassword({})); await p.waitForTimeout(4000);
  t = await p.evaluate(() => ({ code: state.game && state.game.code, key: localStorage.getItem('golf:pending-join-link') })); ok(t.code === 'LIVE1QA' && !t.key, 'then signs in: lands in the round', t); await p.done();
  await S.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0); })().catch(e => { console.log(e); process.exit(1); });
