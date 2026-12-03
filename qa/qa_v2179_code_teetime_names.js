// qa/qa_v2179_code_teetime_names.js -- v2179 overnight code review: tee-time Verify / Invite buttons carry a player or
// friend NAME inside a JS string in an onclick attribute. "O'Brien" must reach the handler intact (it used to be a
// syntax error -> dead button) and a name built to break out of the string must never run.
//   node qa/qa_v2179_code_teetime_names.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1200) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms)); window.__pwn = 0; const calls = [];
    const EVIL = "Zed');window.__pwn=1;('";
    const t = { id: 'tt1', type: 'teetime', course: 'QA Course', date: new Date(Date.now() + 864e5).toISOString().slice(0, 10), time: '08:00', capacity: 4, createdByUid: 'me',
      playersList: [{ name: "Pat O'Brien", status: 'pending' }, { name: EVIL, status: 'pending' }] };
    timesGetItems = async () => [t]; try { _timesRecentRounds = async () => []; } catch (e) {} _timesCanManage = () => true; try { bgTeeOfferTournament = () => {}; } catch (e) {}
    timesVerifyPlayer = async (id, name) => { calls.push(['verify', id, name]); };
    timesDoInvite = async (id, uid, name) => { calls.push(['invite', id, uid, name]); };
    _timesEnsureFriends = async () => [{ id: 'f1', display_name: "D'Andre Smith" }, { id: 'f2', display_name: "Zed');window.__pwn=2;(' Q" }];
    try { switchTab('times'); } catch (e) {} await W(300);
    try { await timesOpenDetail('tt1'); } catch (e) { calls.push(['err', String(e)]); } await W(300);
    const vb = [...document.querySelectorAll('button')].filter(x => /^Verify$/.test(x.textContent.trim()));
    vb.forEach(x => { try { x.click(); } catch (e) {} });
    await W(100);
    try { timesCloseSheet(); } catch (e) {}
    try { await timesInvite('tt1'); } catch (e) { calls.push(['err2', String(e)]); } await W(300);
    const ib = [...document.querySelectorAll('button.times-friend')];
    ib.forEach(x => { try { x.click(); } catch (e) {} });
    await W(100); try { timesCloseSheet(); } catch (e) {}
    return { pwn: window.__pwn, calls, nVerify: vb.length, nInvite: ib.length };
  });
  const v = R.calls.filter(c => c[0] === 'verify').map(c => c[2]), iv = R.calls.filter(c => c[0] === 'invite').map(c => c[3]);
  ok(R.pwn === 0, 'a name built to break out of the onclick string never runs', R);
  ok(R.nVerify === 2 && v.indexOf("Pat O'Brien") >= 0, "Verify works for O'Brien (name reaches the handler intact)", R);
  ok(v.indexOf("Zed');window.__pwn=1;('") >= 0, 'Verify passes the hostile name as plain text', R);
  ok(R.nInvite === 2 && iv.some(x => /^D'Andre/.test(x)), "Invite works for D'Andre (apostrophe)", R);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_code_teetime_names ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
