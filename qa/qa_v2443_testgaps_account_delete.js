// qa_v2443_testgaps_account_delete -- "Delete account" (Apple rule 5.1.1) can not be undone and had no test of any kind.
//   - backing out at either question deletes nothing and wipes nothing on the phone
//   - typing anything but DELETE in capitals deletes nothing
//   - if the server says no, the player stays signed in with everything still on the phone
//   - on success the server is asked exactly once, the phone is wiped, and the goodbye line can be read (v2443: it was white on pale blue)
//   node qa/qa_v2443_testgaps_account_delete.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
H.runTest('qa_v2443_testgaps_account_delete', process.argv[2], {}, async (p, ok, H) => {
  const run = (o) => p.evaluate(async (o) => { const W = ms => new Promise(r => setTimeout(r, ms)); const calls = [], asked = [], toasts = [];
    localStorage.setItem('qa-keep-me', 'round data'); const lsBefore = localStorage.length;
    const c0 = uiConfirm, p0 = uiPrompt, t0 = showToast, f0 = supa.functions.invoke, so0 = signOutUser, rep = location.replace;
    uiConfirm = window.uiConfirm = async (m, opt) => { asked.push(['confirm', String(m), opt && opt.okLabel]); return o.confirm; };
    uiPrompt = window.uiPrompt = async (m) => { asked.push(['prompt', String(m)]); return o.typed; };
    showToast = window.showToast = m => { toasts.push(String(m)); };
    supa.functions.invoke = async (fn, a) => { calls.push([fn, a && a.body]); return o.serverOk ? { data: { ok: true }, error: null } : { data: null, error: { message: 'qa: server said no' } }; };
    let signedOut = 0; signOutUser = window.signOutUser = async () => { signedOut++; };
    const realClear = Storage.prototype.clear; let cleared = 0; Storage.prototype.clear = function () { cleared++; };   // count it, keep the page alive for the next case
    let restart = 0; const st0 = window.setTimeout; window.setTimeout = function (fn, ms) { if (ms === 1200 && /location\.replace/.test(String(fn))) { restart++; return 0; } return st0.apply(window, arguments); };
    const ao0 = supa.auth.signOut; let localOut = 0; supa.auth.signOut = async () => { localOut++; return { error: null }; };
    let err = null; try { await deleteMyAccount(); } catch (e) { err = String(e); } await W(150);
    const cov = [...document.body.children].find(e => /Your account has been deleted/.test(e.textContent || '') && e.style && e.style.position === 'fixed'); let cover = null;
    if (cov) { const cs = getComputedStyle(cov), rgb = c => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number), lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const a = lum(cs.color), b = lum(cs.backgroundColor); cover = { ratio: Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 10) / 10, color: cs.color, bg: cs.backgroundColor, full: cov.getBoundingClientRect().width >= innerWidth - 1 && cov.getBoundingClientRect().height >= innerHeight - 1 }; cov.remove(); }
    uiConfirm = window.uiConfirm = c0; uiPrompt = window.uiPrompt = p0; showToast = window.showToast = t0; supa.functions.invoke = f0; signOutUser = window.signOutUser = so0; Storage.prototype.clear = realClear; window.setTimeout = st0; supa.auth.signOut = ao0;
    const kept = localStorage.getItem('qa-keep-me') === 'round data'; localStorage.removeItem('qa-keep-me');
    return { calls, asked, toasts, signedOut, cleared, restart, cover, kept, err, signed: isSignedIn() }; }, o);
  ok(await p.evaluate(() => isSignedIn() && !!document.getElementById('btn-delete-account')), 'signed in, and the Delete account button exists');
  let R = await run({ confirm: false, typed: 'DELETE', serverOk: true });
  ok(R.calls.length === 0 && R.cleared === 0 && R.signedOut === 0 && R.kept, '"Keep account" at the first question: nothing is deleted, nothing wiped', R);
  ok(R.asked.length === 1 && /can't be undone|cannot be undone/i.test(R.asked[0][1]) && R.asked[0][2] === 'Delete account', 'the first question says it cannot be undone', R.asked);
  for (const typed of ['delete', 'Delete', ' DELETE', '', null, 'DELETE ']) { R = await run({ confirm: true, typed, serverOk: true });
    ok(R.calls.length === 0 && R.cleared === 0 && R.signedOut === 0 && R.kept && R.restart === 0, 'typing ' + JSON.stringify(typed) + ' instead of DELETE deletes nothing', R); }
  R = await run({ confirm: true, typed: 'DELETE', serverOk: false });
  ok(R.calls.length === 1 && R.cleared === 0 && R.signedOut === 0 && R.kept && R.restart === 0 && !R.cover, 'the server says no: still signed in, the phone keeps everything, no goodbye screen', R);
  ok(R.toasts.some(t => /could not delete/i.test(t)), 'and the player is told it did not work', R.toasts);
  for (const dark of [false, true]) { await p.evaluate(d => { document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light'); }, dark); await H.sleep(150);
    R = await run({ confirm: true, typed: 'DELETE', serverOk: true });
    ok(R.calls.length === 1 && R.calls[0][0] === 'delete-account' && R.calls[0][1] && R.calls[0][1].confirm === true, (dark ? 'dark' : 'light') + ': the server is asked once, with the confirmation', R.calls);
    ok(R.signedOut === 1 && R.cleared >= 2 && R.restart === 1, (dark ? 'dark' : 'light') + ': signed out, the phone wiped, the app restarts', R);
    ok(R.cover && R.cover.full && R.cover.ratio >= 4.5, (dark ? 'dark' : 'light') + ': "Your account has been deleted." fills the screen and can be read', R.cover); }
  await p.evaluate(() => { document.documentElement.removeAttribute('data-theme'); });
  // signed out: the function refuses outright
  const out = await p.evaluate(async () => { const i0 = isSignedIn, t0 = showToast, f0 = supa.functions.invoke; let calls = 0, t = []; isSignedIn = window.isSignedIn = () => false; showToast = window.showToast = m => t.push(String(m)); supa.functions.invoke = async () => { calls++; return {}; }; await deleteMyAccount(); isSignedIn = window.isSignedIn = i0; showToast = window.showToast = t0; supa.functions.invoke = f0; return { calls, t }; });
  ok(out.calls === 0 && out.t.length === 1, 'not signed in: nothing is sent', out);
});
