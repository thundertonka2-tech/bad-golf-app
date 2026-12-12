// qa/qa_v2260_code_me_name_memo.js -- v2260 QA (speed): "which saved player is me?" (bgMyNames -> _meNameFromLocalRoster)
// re-parsed the whole saved-player list out of phone storage on every call -- about 1 s of the Stats tab at phone
// speed with a big list. It now remembers the answer while the stored list and the account are unchanged.
//  * 60 calls parse the stored list at most once (was 60 times)                         <- red before v2260
//  * the answer is identical to a fresh look-up, for an account matched by id, by e-mail, and for a guest
//  * any change to the stored list, the account or a sign-out is seen on the very next call
//   node qa/qa_v2260_code_me_name_memo.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const hist = k => Array.from({ length: k }, (_, i) => ({ gameCode: 'H' + i, date: 1790000000000 + i * 86400000, gross: 80 + (i % 9), course: 'Buffalo Creek', scores: [5, 4, 5, 3, 4, 5, 4, 3, 4, 4, 5, 3, 4, 5, 4, 5, 3, 5] }));
    const mk = (meName, meUid, meEmail) => { const r = Array.from({ length: 120 }, (_, i) => ({ id: 'r' + i, uid: 'u' + i, name: 'Player ' + i, email: 'p' + i + '@x.com', hcp: i % 20, scoreHistory: hist(20) })); r.splice(60, 0, { id: 'rme', uid: meUid, email: meEmail, name: meName, hcp: 4, scoreHistory: hist(20) }); return r; };
    const put = r => localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify(r));
    let parses = 0; const _jp = JSON.parse; JSON.parse = function (s) { if (typeof s === 'string' && s.length > 200000) parses++; return _jp.apply(this, arguments); };
    const fresh = () => { try { const ros = _jp(localStorage.getItem(KEY_PLAYER_ROSTER)); const m = findMyRosterPlayer(ros, null); return (m && m.name) ? m.name : null; } catch (e) { return null; } };
    const out = {};
    localStorage.setItem(KEY_ME, 'Simplistic Fishing');
    // 1. matched by account id
    _authUser = { id: 'uid-tyler', email: 'tyler@x.com' }; put(mk('Tyler OConnor', 'uid-tyler', 'other@x.com'));
    parses = 0; let last = null; const t0 = performance.now(); for (let i = 0; i < 60; i++) last = _meNameFromLocalRoster(); out.ms60 = Math.round(performance.now() - t0);
    out.byUid = { got: last, fresh: fresh(), parses };
    out.names = bgMyNames();
    // 2. the stored list changes (my row is renamed by a merge) -> seen at once
    put(mk('Tyler O Connor', 'uid-tyler', 'other@x.com')); out.afterRename = { got: _meNameFromLocalRoster(), fresh: fresh() };
    // 3. matched by e-mail only
    put(mk('Ty By Email', 'uid-someone-else', 'TYLER@x.com')); out.byEmail = { got: _meNameFromLocalRoster(), fresh: fresh() };
    // 4. another account signs in on the same stored list
    _authUser = { id: 'u7', email: 'zzz@x.com' }; out.otherAccount = { got: _meNameFromLocalRoster(), fresh: fresh() };
    // 5. signed out (guest): no id, no e-mail -> nobody
    _authUser = null; out.guest = { got: _meNameFromLocalRoster(), fresh: fresh() };
    // 6. list removed / broken
    localStorage.removeItem(KEY_PLAYER_ROSTER); out.none = _meNameFromLocalRoster();
    localStorage.setItem(KEY_PLAYER_ROSTER, '{"not":"a list"}'); out.broken = _meNameFromLocalRoster();
    // 7. back to the first list: still right
    _authUser = { id: 'uid-tyler', email: 'tyler@x.com' }; put(mk('Tyler OConnor', 'uid-tyler', 'other@x.com')); out.back = { got: _meNameFromLocalRoster(), fresh: fresh() };
    JSON.parse = _jp;
    return out;
  });
  ok(R.byUid.got === 'Tyler OConnor' && R.byUid.got === R.byUid.fresh, 'my saved player is found by account id', R.byUid);
  ok(R.byUid.parses <= 1, '60 look-ups read the stored player list once, not 60 times', { parses: R.byUid.parses, ms: R.ms60 });
  ok(JSON.stringify(R.names) === JSON.stringify(['Simplistic Fishing', 'Tyler OConnor']), 'bgMyNames still lists the profile name then the saved-player name', R.names);
  ok(R.afterRename.got === 'Tyler O Connor' && R.afterRename.got === R.afterRename.fresh, 'a change to the stored list is seen on the next call', R.afterRename);
  ok(R.byEmail.got === 'Ty By Email' && R.byEmail.got === R.byEmail.fresh, 'found by account e-mail when the id is on nobody', R.byEmail);
  ok(R.otherAccount.got === 'Player 7' && R.otherAccount.got === R.otherAccount.fresh, 'a different account on the same list gets its own player', R.otherAccount);
  ok(R.guest.got === null && R.guest.fresh === null, 'a guest (signed out) matches nobody', R.guest);
  ok(R.none === null && R.broken === null, 'no list / a broken list gives nobody', { none: R.none, broken: R.broken });
  ok(R.back.got === 'Tyler OConnor' && R.back.got === R.back.fresh, 'signing back in gives the right player again', R.back);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_code_me_name_memo ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
