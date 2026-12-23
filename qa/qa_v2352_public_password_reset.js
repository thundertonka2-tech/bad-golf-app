// "Forgot password?" email link: must ask for the new password (it only signed the person in). Emails sent from the app must point at the website.
// usage: node qa/qa_v2352_public_password_reset.js golf-app.html
const L = require('./qa_v2352_public_links_lib.js');
(async () => { const S = await L.start(process.argv[2] || 'golf-app.html'); let bad = 0; const ok = (c, n, d) => { console.log((c ? '  ok   ' : '  FAIL ') + n + (c ? '' : '   ' + JSON.stringify(d))); if (!c) bad++; };
  let p = await S.open({ url: '#access_token=x&type=recovery', signedIn: true, wait: 4000 });
  const has = await p.$('.uip-input'); ok(!!has, 'asks for a new password', await p.top());
  if (has) { await p.evaluate(() => { window.__pw = []; window.__fakeClient.auth.updateUser = async u => { window.__pw.push(u); return { data: {}, error: null }; }; });
    ok(await p.$eval('.uip-input', e => e.type) === 'password', 'typed text is hidden');
    await p.fill('.uip-input', 'abc'); await p.click('.uip-ok'); await p.waitForTimeout(300); ok(await p.evaluate(() => !window.__pw.length && !!document.querySelector('.uip-input')), 'too short: asks again, saves nothing');
    await p.fill('.uip-input', 'test-only-1'); await p.click('.uip-ok'); await p.waitForTimeout(300); ok(await p.evaluate(() => window.__pw.length === 1 && window.__pw[0].password === 'test-only-1' && !document.querySelector('.uip-input')), 'saves once and closes'); }
  await p.done();
  p = await S.open({ url: '', signedIn: true, wait: 4000 }); ok(!(await p.$('.uip-input')), 'a normal start asks nothing'); await p.done();
  p = await S.open({ url: '', native: 'warm0', signedIn: false }); const u = await p.evaluate(async () => { let got = []; window.__fakeClient.auth.resetPasswordForEmail = async (e, o) => { got.push(o.redirectTo); return {}; }; window.__fakeClient.auth.signUp = async o => { got.push(o.options.emailRedirectTo); return { data: {} }; }; await resetPasswordEmail('a@test.dev'); await signUpWithEmail('a@test.dev', 'x'); return got; });
  ok(u.length === 2 && u.every(x => x === 'https://officialbadgolf.com/app/'), 'in the app: email links go to the website', u); await p.done();
  await S.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0); })().catch(e => { console.log(e); process.exit(1); });
