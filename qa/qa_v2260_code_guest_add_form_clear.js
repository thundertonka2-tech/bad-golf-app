// qa/qa_v2260_code_guest_add_form_clear.js -- v2260 QA (code): player picker, search a name nobody has -> the row
// 'Add "Bob Jones" as a guest' opens the add-player form with the name filled in. It is meant to start from an EMPTY
// form, but the clear helper lived inside another function, so a handicap / phone number still sitting in the form from
// an earlier unsaved entry went onto the new guest.
//   node qa/qa_v2260_code_guest_add_form_clear.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms));
    localStorage.setItem(KEY_ME, 'Kevin Smith');
    const roster = [{ id: 'r1', name: 'Kevin Smith', firstName: 'Kevin', lastName: 'Smith', hcp: 9 }, { id: 'r2', name: 'Rolo Castillo', firstName: 'Rolo', lastName: 'Castillo', hcp: 18 }];
    getPlayerRoster = async () => roster;
    try { switchTab('setup'); } catch (e) {} await W(300);
    try { await openRosterPicker(); } catch (e) { return { err: 'picker: ' + String(e) }; } await W(500);
    const $ = id => document.getElementById(id);
    const set = (id, v) => { const el = $(id); if (el) el.value = v; return !!el; };
    // somebody started typing a different guest and left the form (the form is hidden again by the search)
    const have = ['roster-add-first', 'roster-add-last', 'roster-add-hcp', 'roster-add-phone'].map(id => !!$(id));
    set('roster-add-first', 'Old'); set('roster-add-last', 'Entry'); set('roster-add-hcp', '31'); set('roster-add-phone', '2145550199');
    const s = $('roster-search'); if (!s) return { err: 'no search box' };
    s.value = 'Bob Jones'; s.dispatchEvent(new Event('input', { bubbles: true })); await W(700);
    try { await renderRosterList(); } catch (e) {} await W(300);
    if ($('roster-add-from-search')) return { err: 'the guest row is back' }; const row = $('roster-add-new'); /* v2481: the row is gone, the regular button does it */ if (!row) return { err: 'no guest row', have, html: ($('roster-list') || {}).innerHTML };
    row.click(); await W(200);
    const v = id => ($(id) || {}).value;
    return { have, first: v('roster-add-first'), last: v('roster-add-last'), hcp: v('roster-add-hcp'), phone: v('roster-add-phone'), shown: $('roster-add-form').style.display, shared: typeof window._bgRosterAddClear };
  });
  ok(!R.err, 'the picker opened and offered the guest row', R);
  if (!R.err) {
    ok(R.have.every(Boolean), 'the add form has its four boxes', R.have);
    ok(R.shown === 'block' && R.first === 'Bob' && R.last === 'Jones', 'the form opens with the searched name', R);
    ok(R.hcp === '' && R.phone === '', 'the handicap and phone boxes start empty (no leftover from the earlier entry)', { hcp: R.hcp, phone: R.phone });
  }
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_code_guest_add_form_clear ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
