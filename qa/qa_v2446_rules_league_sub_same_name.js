// qa/qa_v2446_rules_league_sub_same_name.js -- v2446 (Tyler 12/28): adding a league sub with the same name as someone already in the
// league asks "same person?" BEFORE he is added. (Two accounts with one name were already told apart, v2357. When either one had no
// account the server quietly handed back the existing seat.) The real add-a-sub code runs here against a fake league server that
// behaves like the live one: a name already on the roster gets the existing seat back.
//   a. a guest sub, a guest member with that name: asked. "Same person" -> the existing seat, as before; not asked again next week
//   b. "Someone else" -> the nickname box -> a NEW sub under the nickname; the existing member is untouched
//   c. "Someone else" then closing the nickname box -> nobody is added and nobody is put in the seat
//   d. a nickname somebody in the league already goes by is refused and asked again
//   e. a sub WITH an account, a member without one (and the other way round): asked
//   f. the same account on both sides: no question. Two different accounts: no new question (the v2357 nickname path)
//   g. no member with that name / a removed member with that name / the roster cannot be read: no question, as before
//   h. spelling that differs only in capitals or spacing is the same name
//   node qa/qa_v2446_rules_league_sub_same_name.js golf-app.html
'use strict';
const path = require('path'); const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const _w = console.warn, _e = console.error; console.warn = () => {}; console.error = () => {};
const { qa } = require('./app.js').loadApp(FILE);
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
const U = k => '00000000-0000-4000-a446-' + String(k).padStart(12, '0'), SID = 'season-46';
const key = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
function world(members, opts) { opts = opts || {};
  const W = { members: members.map((m, i) => Object.assign({ id: 'm' + (i + 1), status: 'active', role: 'member', user_id: null }, m)), calls: [], asked: [], prompts: [], toasts: [], answers: (opts.answers || []).slice(), nicks: (opts.nicks || []).slice(), rosterFails: !!opts.rosterFails };
  const supa = {
    from(tbl) { const q = { select() { return q; }, eq() { return q; }, in() { return q; }, maybeSingle() { return Promise.resolve({ data: null, error: null }); }, then(res) { W.calls.push(['read', tbl]); return Promise.resolve(tbl === 'league_members' ? (W.rosterFails ? { data: null, error: { message: 'offline' } } : { data: W.members.map(m => ({ id: m.id, display_name: m.display_name, status: m.status, role: m.role, user_id: m.user_id })), error: null }) : { data: [], error: null }).then(res); } }; return q; },
    rpc(name, a) { W.calls.push([name, a]);
      if (name === 'league_add_sub') { const live = W.members.filter(m => ['invited', 'requested', 'active'].indexOf(m.status) >= 0), hit = live.find(m => key(m.display_name) === key(a.p_display_name) || (a.p_user_id && m.user_id === a.p_user_id));
        if (hit && a.p_user_id && hit.user_id && hit.user_id !== a.p_user_id) return Promise.resolve({ data: null, error: { message: 'LEAGUE_NAME_TAKEN' } });
        if (hit) { if (a.p_user_id && !hit.user_id) hit.user_id = a.p_user_id; return Promise.resolve({ data: { member_id: hit.id, existing: true }, error: null }); }
        const m = { id: 'm' + (W.members.length + 1), display_name: a.p_display_name, status: 'active', role: 'sub', user_id: a.p_user_id || null }; W.members.push(m); return Promise.resolve({ data: { member_id: m.id, existing: false }, error: null }); }
      if (name === 'league_assign_sub') return Promise.resolve({ data: { message: 'in' }, error: null });
      return Promise.resolve({ data: [], error: null }); } };
  qa.install({ supa, loadGame: async () => null, roster: () => [], meName: () => 'QA Commissioner' });
  const G = qa.fn('(function (W) { uiConfirm = function (msg, o) { W.asked.push({ msg: String(msg), title: o && o.title, ok: o && o.okLabel, cancel: o && o.cancelLabel, danger: !!(o && o.danger) }); return Promise.resolve(W.answers.length ? W.answers.shift() : false); };'
    + ' uiPrompt = function (msg, o) { const nick = /nickname/i.test(String((o && o.title) || msg)); W.prompts.push({ msg: String(msg), title: o && o.title, nick: nick }); if (!nick) return Promise.resolve("12"); return Promise.resolve(W.nicks.length ? W.nicks.shift() : null); };'
    + ' showToast = function (m) { W.toasts.push(String(m)); }; _rosterLgSubAbs = "abs-1"; _rosterLgSubSid = "' + SID + '"; _rosterLgSubBusy = false; try { localStorage.removeItem("golf:nicks"); } catch (e) {} return true; })');
  G(W); return W; }
const pick = (name, uid) => qa.fn('_rosterLgSubPick')(name, '', 12, uid === undefined ? '' : uid);
const adds = W => W.calls.filter(c => c[0] === 'league_add_sub').map(c => c[1]), seats = W => W.calls.filter(c => c[0] === 'league_assign_sub').map(c => c[1].p_member_id);
const Q = 'There is already a Joe Smith in this league. Is this the same person?';
(async () => {
  qa.fn('(function () { try { localStorage.removeItem("golf:lg-same:' + SID + '"); } catch (e) {} })')();
  { // a. guest v guest, "Same person"
    const W = world([{ display_name: 'Joe Smith' }, { display_name: 'Al Green' }], { answers: [true] }); const r = await pick('Joe Smith');
    ok(W.asked.length === 1 && W.asked[0].msg === Q && W.asked[0].title === 'Same person?' && W.asked[0].ok === 'Same person' && W.asked[0].cancel === 'Someone else' && !W.asked[0].danger, 'a. a guest sub named like a guest member: asked "same person?" with the two answers', W.asked);
    ok(W.calls.findIndex(c => c[0] === 'league_add_sub') > W.calls.findIndex(c => c[0] === 'read') && W.asked.length && adds(W).length === 1, 'a. asked BEFORE anything is added');
    ok(r === true && adds(W)[0].p_display_name === 'Joe Smith' && J(seats(W)) === J(['m1']) && W.members.length === 2, 'a. "Same person": the existing seat is used, nobody new on the roster', [r, adds(W), seats(W)]);
    const W2 = world([{ display_name: 'Joe Smith' }, { display_name: 'Al Green' }], { answers: [] }); const r2 = await pick('Joe Smith');
    ok(r2 === true && W2.asked.length === 0 && J(seats(W2)) === J(['m1']), 'a. the next week he is not asked again about the same seat (remembered on this phone)', [W2.asked.length, seats(W2)]);
    qa.fn('(function () { localStorage.removeItem("golf:lg-same:' + SID + '"); })')(); }
  { // b. "Someone else" -> nickname -> a new sub
    const W = world([{ display_name: 'Joe Smith' }, { display_name: 'Al Green' }], { answers: [false], nicks: ['Smitty'] }); const r = await pick('Joe Smith');
    const np = W.prompts.filter(p => p.nick);
    ok(W.asked.length === 1 && np.length === 1 && /already a Joe Smith here/.test(np[0].msg), 'b. "Someone else": the nickname box comes up', [W.asked.length, W.prompts]);
    ok(r === true && adds(W).length === 1 && adds(W)[0].p_display_name === 'Smitty' && W.members.length === 3 && W.members[2].role === 'sub' && J(seats(W)) === J(['m3']), 'b. he goes in as a NEW sub under the nickname, in the seat', [adds(W), seats(W)]);
    ok(W.members[0].display_name === 'Joe Smith' && W.members[0].user_id === null, 'b. the member already there is untouched', W.members[0]);
    const again = world([{ display_name: 'Joe Smith' }], { answers: [false], nicks: ['Smitty'] }); await pick('Joe Smith'); ok(again.asked.length === 1, 'b. "Someone else" is not remembered as "same person"', again.asked.length); }
  { // c. closing the nickname box
    const W = world([{ display_name: 'Joe Smith' }], { answers: [false], nicks: [null] }); const r = await pick('Joe Smith');
    ok(r === false && adds(W).length === 0 && seats(W).length === 0 && W.members.length === 1, 'c. "Someone else", then the nickname box is closed: nobody is added, nobody is seated', [r, W.calls.map(c => c[0])]); }
  { // d. a nickname already taken in the league
    const W = world([{ display_name: 'Joe Smith' }, { display_name: 'Al Green' }], { answers: [false], nicks: ['Al Green', 'Joe Smith', '', 'Smitty'] }); const r = await pick('Joe Smith');
    ok(r === true && W.prompts.filter(p => p.nick).length === 4 && W.toasts.filter(t => /already goes by that|Give this player a nickname/.test(t)).length === 3 && adds(W)[0].p_display_name === 'Smitty', 'd. a nickname someone in the league already goes by (or a blank one) is refused and asked again', [W.prompts.length, W.toasts, adds(W)]); }
  { // e. account on one side only
    const W = world([{ display_name: 'Joe Smith' }], { answers: [true] }); const r = await pick('Joe Smith', U(1));
    ok(W.asked.length === 1 && r === true && J(seats(W)) === J(['m1']), 'e. a sub with an account, a member without one: asked; "Same person" uses the seat', [W.asked.length, seats(W)]);
    qa.fn('(function () { localStorage.removeItem("golf:lg-same:' + SID + '"); })')();
    const W2 = world([{ display_name: 'Joe Smith' }], { answers: [false], nicks: ['Joey'] }); const r2 = await pick('Joe Smith', U(1));
    ok(W2.asked.length === 1 && r2 === true && adds(W2)[0].p_display_name === 'Joey' && adds(W2)[0].p_user_id === U(1) && W2.members.length === 2 && W2.members[0].user_id === null, 'e. "Someone else": his account goes in under a nickname and is NOT tied to the other man\'s seat', [adds(W2), W2.members]);
    const W3 = world([{ display_name: 'Joe Smith', user_id: U(2) }], { answers: [true] }); await pick('Joe Smith', '');
    ok(W3.asked.length === 1, 'e. a guest sub, a member with an account: asked', W3.asked.length); qa.fn('(function () { localStorage.removeItem("golf:lg-same:' + SID + '"); })')(); }
  { // f. accounts on both sides
    const W = world([{ display_name: 'Joe Smith', user_id: U(1) }], {}); const r = await pick('Joe Smith', U(1));
    ok(W.asked.length === 0 && r === true && J(seats(W)) === J(['m1']), 'f. the same account on both sides: no question', [W.asked.length, seats(W)]);
    const W2 = world([{ display_name: 'Joe Smith', user_id: U(2) }], { nicks: ['Joey'] }); const r2 = await pick('Joe Smith', U(1));
    ok(W2.asked.length === 0 && r2 === true && adds(W2).length === 2 && adds(W2)[1].p_display_name === 'Joey', 'f. two different accounts: no new question, the v2357 nickname path as before', [W2.asked.length, adds(W2)]); }
  { // g. nothing to ask
    const W = world([{ display_name: 'Al Green' }], {}); const r = await pick('Joe Smith');
    ok(W.asked.length === 0 && r === true && W.members.length === 2, 'g. nobody with that name: no question, a new sub', W.asked.length);
    const W2 = world([{ display_name: 'Joe Smith', status: 'removed' }], {}); const r2 = await pick('Joe Smith');
    ok(W2.asked.length === 0 && r2 === true && W2.members.length === 2, 'g. only a removed member has that name: no question', W2.asked.length);
    const W3 = world([{ display_name: 'Joe Smith' }], { rosterFails: true }); const r3 = await pick('Joe Smith');
    ok(W3.asked.length === 0 && r3 === true && J(seats(W3)) === J(['m1']), 'g. the roster cannot be read: no question, as before', [W3.asked.length, seats(W3)]); }
  { // h. capitals / spacing
    const W = world([{ display_name: 'Joe Smith' }], { answers: [true] }); await pick('joe  SMITH');
    ok(W.asked.length === 1 && W.asked[0].msg === Q, 'h. "joe  SMITH" is the same name as "Joe Smith": asked, naming the member as he is listed', W.asked); }
  console.warn = _w; console.error = _e;
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_rules_league_sub_same_name on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_rules_league_sub_same_name on ' + path.basename(FILE) + ')');
  fails.slice(0, 30).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('crashed', e && e.stack || e); process.exit(2); });
function J(x) { return JSON.stringify(x); }
