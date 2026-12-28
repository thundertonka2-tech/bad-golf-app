// qa_v2443_testgaps_form_drafts -- the "you never lose what you were typing" safety net (FormDraftAutoSave, data-integrity audit Phase 1-3)
// had no test at all. It saves every named text box as you type and puts it back if you were interrupted. The risks are both ways:
// losing typing, and (worse) putting OLD typing into a NEW form. Checked here on boxes made for the test, so it does not depend on any one screen:
//   saves after a pause / at once when the app goes to the background / on change; never saves passwords, tick boxes, search boxes or
//   boxes marked data-no-draft; an emptied box forgets its draft; a draft only ever fills an EMPTY box; a screen that opens gets back
//   only typing from the last 30 minutes (and never a drop-down); 12-hour-old drafts are thrown away; starting a round clears the setup drafts.
//   node qa/qa_v2443_testgaps_form_drafts.js golf-app.html
const H = require('./qa_v2260_flows_lib.js');
H.runTest('qa_v2443_testgaps_form_drafts', process.argv[2], {}, async (p, ok, H) => {
  const R = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), K = id => localStorage.getItem('golf:draft:' + id), V = id => { try { return JSON.parse(K(id)).v; } catch (e) { return null; } };
    const host = document.createElement('div'); host.id = 'qa-draft-host'; document.body.appendChild(host);
    const mk = (id, type, attrs, tag) => { const e = document.createElement(tag || 'input'); e.id = id; if (!tag) e.type = type; Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k])); host.appendChild(e); return e; };
    const type = (e, v, ev) => { e.value = v; e.dispatchEvent(new Event(ev || 'input', { bubbles: true })); };
    const out = {};
    // 1. saved after a pause in typing
    const a = mk('qa-dr-name', 'text'); type(a, 'Pine'); out.beforePause = K('qa-dr-name'); await W(700); out.afterPause = V('qa-dr-name');
    // 2. a change (picking, leaving the box) saves at once
    const b = mk('qa-dr-date', 'date'); type(b, '2027-07-04', 'change'); out.onChange = V('qa-dr-date');
    // 3. going to the background saves at once, mid-word
    const c = mk('qa-dr-note', null, {}, 'textarea'); c.focus(); type(c, 'Meet at the range at 7'); out.midWord = K('qa-dr-note');
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); out.onHide = V('qa-dr-note'); delete document.visibilityState;
    // 4. never saved
    const pw = mk('qa-dr-pw', 'password'); type(pw, 'hunter2', 'change'); const cb = mk('qa-dr-cb', 'checkbox'); cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true }));
    const hid = mk('qa-dr-hid', 'hidden'); type(hid, 'x', 'change'); const nd = mk('qa-dr-nd', 'text', { 'data-no-draft': '1' }); type(nd, 'private', 'change');
    const se = mk('qa-dr-search', 'text'); type(se, 'buffalo', 'change'); const se2 = mk('qa-dr-find', 'search'); type(se2, 'creek', 'change'); const noid = document.createElement('input'); host.appendChild(noid); type(noid, 'no id', 'change');
    out.never = ['qa-dr-pw', 'qa-dr-cb', 'qa-dr-hid', 'qa-dr-nd', 'qa-dr-search', 'qa-dr-find'].filter(id => K(id) != null); out.pwAnywhere = Object.keys(localStorage).some(k => String(localStorage.getItem(k)).indexOf('hunter2') >= 0);
    // 5. emptied = forgotten
    type(a, '', 'change'); out.emptied = K('qa-dr-name');
    // 6. comes back only into an EMPTY box
    localStorage.setItem('golf:draft:qa-dr-back', JSON.stringify({ v: 'typed before the call', t: Date.now() - 60000 })); const back = mk('qa-dr-back', 'text'); back.dispatchEvent(new Event('focusin', { bubbles: true })); out.back = back.value;
    localStorage.setItem('golf:draft:qa-dr-full', JSON.stringify({ v: 'old typing', t: Date.now() - 60000 })); const full = mk('qa-dr-full', 'text'); full.value = 'loaded from the server'; full.dispatchEvent(new Event('focusin', { bubbles: true })); out.full = full.value;
    // 7. 12 hours old = thrown away
    localStorage.setItem('golf:draft:qa-dr-old', JSON.stringify({ v: 'yesterday', t: Date.now() - 13 * 3600e3 })); const old = mk('qa-dr-old', 'text'); old.dispatchEvent(new Event('focusin', { bubbles: true })); out.old = [old.value, K('qa-dr-old')];
    // 8. a screen that opens: typing from the last 30 minutes comes back by itself; older typing, drop-downs and search boxes do not
    const seed = (id, v, ageMin) => localStorage.setItem('golf:draft:' + id, JSON.stringify({ v, t: Date.now() - ageMin * 60000 }));
    seed('qa-sh-new', 'five minutes ago', 5); seed('qa-sh-stale', 'two hours ago', 120); seed('qa-sh-sel', 'b', 5); seed('qa-sh-filter', 'kev', 5); seed('qa-sh-pre', 'old value', 5);
    const m = document.createElement('div'); m.className = 'modal-overlay show'; m.id = 'qa-draft-modal'; m.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff';
    m.innerHTML = '<input id="qa-sh-new" type="text"><input id="qa-sh-stale" type="text"><select id="qa-sh-sel"><option value="a">A</option><option value="b">B</option></select><input id="qa-sh-filter" type="text"><input id="qa-sh-pre" type="text" value="prefilled by the screen">';
    document.body.appendChild(m); await W(700);
    out.show = { fresh: document.getElementById('qa-sh-new').value, stale: document.getElementById('qa-sh-stale').value, sel: document.getElementById('qa-sh-sel').value, filter: document.getElementById('qa-sh-filter').value, pre: document.getElementById('qa-sh-pre').value };
    m.remove(); host.remove(); Object.keys(localStorage).filter(k => /^golf:draft:qa-/.test(k)).forEach(k => localStorage.removeItem(k));
    return out; });
  ok(R.beforePause == null && R.afterPause === 'Pine', 'typing is saved after a short pause (not on every letter)', [R.beforePause, R.afterPause]);
  ok(R.onChange === '2027-07-04', 'a picked date is saved at once', R.onChange);
  ok(R.midWord == null && R.onHide === 'Meet at the range at 7', 'going to the background saves what was being typed at once', [R.midWord, R.onHide]);
  ok(R.never.length === 0, 'passwords, tick boxes, hidden boxes, search boxes and data-no-draft boxes are never saved', R.never);
  ok(R.pwAnywhere === false, 'a typed password is nowhere on the phone', R.pwAnywhere);
  ok(R.emptied == null, 'emptying a box forgets its draft', R.emptied);
  ok(R.back === 'typed before the call', 'a draft comes back into an empty box', R.back);
  ok(R.full === 'loaded from the server', 'a draft never replaces a value the screen loaded', R.full);
  ok(R.old[0] === '' && R.old[1] == null, 'a draft older than 12 hours is thrown away', R.old);
  ok(R.show.fresh === 'five minutes ago', 'a screen that opens gets back typing from the last 30 minutes', R.show);
  ok(R.show.stale === '', 'but not typing from two hours ago', R.show.stale);
  ok(R.show.sel === 'a', 'a drop-down is never changed for you', R.show.sel);
  ok(R.show.filter === '', 'a filter box starts empty', R.show.filter);
  ok(R.show.pre === 'prefilled by the screen', 'what the screen filled in wins', R.show.pre);
  // ---- the real New round form: an interrupted setup comes back, and a started round does not leak into the next one ----
  const S = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)); const out = {};
    state.game = null; switchTab('home'); document.getElementById('btn-new-game').click(); await W(1800); { const m = document.getElementById('new-round-confirm-modal'); if (m && m.classList.contains('show')) { const b = document.getElementById('nrc-save-and-new'); if (b) b.click(); await W(1500); } } try { selectCourseById('buffalo-creek'); setupHideCoursePicker(); } catch (e) {} await W(1200);
    const rows = [...document.querySelectorAll('#players-list .player-row')]; out.boxes = rows.length; if (!rows.length) return out;
    const row = rows[rows.length - 1], fi = row.querySelector('.first-name'), li = row.querySelector('.last-name'); out.id = fi && fi.id || '(no id)'; fi.focus(); fi.value = 'Zed'; fi.dispatchEvent(new Event('input', { bubbles: true })); fi.dispatchEvent(new Event('change', { bubbles: true }));
    if (li) { li.value = 'Qatest'; li.dispatchEvent(new Event('input', { bubbles: true })); li.dispatchEvent(new Event('change', { bubbles: true })); }
    const nt = document.querySelector('#setup-with-game input[type=text][id], #setup-with-game input[type=number][id]'); if (nt && !nt.value) { nt.value = '7'; nt.dispatchEvent(new Event('change', { bubbles: true })); out.side = nt.id; } await W(900);
    try { if (typeof saveSetupDraft === 'function') saveSetupDraft(); } catch (e) {} await W(300);
    out.setupDraft = /"firstName":"Zed"/.test(localStorage.getItem('golf:draft:setup') || ''); out.active = _setupDraftActive(); const ld = loadSetupDraft(); out.loads = !!(ld && ld.players && ld.players.some(q => q.firstName === 'Zed')); out.has = typeof _setupDraftActive === 'function' ? !!_setupDraftActive() : null;
    try { clearSetupDraft(); } catch (e) { out.clearErr = String(e); } out.afterClear = { setup: localStorage.getItem('golf:draft:setup'), field: [...document.querySelectorAll('#setup-with-game input[id],#setup-with-game select[id],#setup-with-game textarea[id]')].filter(el => localStorage.getItem('golf:draft:' + el.id) != null).map(el => el.id) };
    return out; });
  ok(S.boxes > 0, 'the New round form has player boxes', S);
  ok(S.setupDraft === true && S.loads === true, 'a half-filled New round form is kept and can be read back', S);
  ok(S.afterClear && S.afterClear.setup == null && S.afterClear.field.length === 0, 'once the round starts (clearSetupDraft) neither the form draft nor the box draft is left to leak into the next round', S.afterClear);
});
