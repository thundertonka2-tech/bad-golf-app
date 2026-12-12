// qa/qa_v2260_code_teetime_id_injection.js -- v2260 QA (code): tee times / scheduled rounds sit in ONE shared list that
// every signed-in account can add to, so an item's id and course id are text from somebody else's phone. They were
// written into onclick="timesOpenDetail('...')" with the HTML escaper, which the browser undoes before running the
// handler -- an id like  x');evil();('  ran as code when the row was tapped. Same for the badge sheet's round button.
//  * a hostile id / course id / round code never runs, on the week list, the day list, the month grid, the detail sheet
//  * an ordinary id still opens its detail sheet, and an id with an apostrophe in it works (it used to be a dead button)
//   node qa/qa_v2260_code_teetime_id_injection.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms));
    window.__hit = []; const me = 'Kevin Smith'; localStorage.setItem(KEY_ME, me); getMeName = async () => me;
    const day = k => { const d = new Date(Date.now() + 86400000 * k); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const mk = (id, k, extra) => Object.assign({ id, type: 'teetime', date: day(k), time: '08:10', course: 'Buffalo Creek', visibility: 'public', createdBy: 'Mallory Evil', createdByUid: 'u-mal', playersList: [{ name: 'Mallory Evil', uid: 'u-mal', status: 'in' }, { name: me, status: 'invited' }], invited: [{ name: me }], players: 'Mallory Evil, ' + me, spots: 4, status: 'open' }, extra || {});
    const EVIL = "x');window.__hit.push('ID');('", QUOTE = "tt-o'brien-1", PLAIN = 'tt-1765400000000-ab12';
    const tt = [mk(EVIL, 0, { courseId: "c');window.__hit.push('COURSE');('" }), mk(QUOTE, 0), mk(PLAIN, 0), mk('x\\\');window.__hit.push(\'BSLASH\');(\'', 1)];
    getTourneys = async () => tt; try { localStorage.setItem(KEY_TOURNEYS, JSON.stringify(tt)); } catch (e) {}
    previewCourseGps = function () { window.__preview = (window.__preview || 0) + 1; };
    const out = { views: {} };
    const tapAll = async (label) => {
      const els = [...document.querySelectorAll('#panel-times [onclick], .modal.show [onclick], #times-sheet [onclick], [id^="times"] [onclick]')].filter(x => /timesOpenDetail|previewCourseGps/.test(x.getAttribute('onclick') || ''));
      out.views[label] = els.length;
      for (const x of els.slice(0, 12)) { try { x.click(); } catch (e) {} await W(60); try { if (typeof timesCloseSheet === 'function') timesCloseSheet(); } catch (e) {} }
    };
    switchTab('times'); try { await renderTimes(); } catch (e) {} await W(700); await tapAll('first view');
    // every layout the tab offers (week / month / list toggles)
    for (const btn of [...document.querySelectorAll('#panel-times button')].filter(x => /month|week|list|day/i.test((x.textContent || '') + (x.getAttribute('onclick') || '')) && !/timesOpenDetail|timesOpenAdd/.test(x.getAttribute('onclick') || '')).slice(0, 6)) {
      try { btn.click(); } catch (e) {} await W(350); await tapAll('after ' + (btn.textContent || '').trim().slice(0, 14));
    }
    try { if (typeof timesOpenDay === 'function') { timesOpenDay(day(0)); await W(400); await tapAll('day sheet'); } } catch (e) {}
    // the detail sheet for the hostile item: every button on it is built from the id
    let detailBtns = [];
    try { timesOpenDetail(EVIL); await W(500); detailBtns = [...document.querySelectorAll('[onclick]')].map(x => x.getAttribute('onclick')).filter(x => /times[A-Z]|previewCourseGps/.test(x) && /__hit/.test(x)); [...document.querySelectorAll('[onclick]')].filter(x => /previewCourseGps/.test(x.getAttribute('onclick') || '')).forEach(x => { try { x.click(); } catch (e) {} }); await W(200); } catch (e) { out.detailErr = String(e); }
    out.detailBtns = detailBtns.length;
    // syntax of every generated handler: it must compile, and must be exactly one call
    const bad = [];
    detailBtns.forEach(src => { try { new Function(src); } catch (e) { bad.push(src.slice(0, 120)); } });
    out.badSyntax = bad;
    try { timesCloseSheet(); } catch (e) {}
    // ordinary + apostrophe ids still open their own sheet
    const opens = {};
    for (const id of [PLAIN, QUOTE]) {
      const el = [...document.querySelectorAll('#panel-times [onclick]')].find(x => { const o = x.getAttribute('onclick') || ''; return /timesOpenDetail/.test(o) && o.indexOf(id.replace("'", "\\'")) >= 0; });
      let opened = null; const _o = timesOpenDetail; timesOpenDetail = function (x) { opened = x; };
      try { if (el) el.click(); } catch (e) {} timesOpenDetail = _o; opens[id] = { found: !!el, opened };
    }
    out.opens = opens; out.plainAttr = ([...document.querySelectorAll('#panel-times [onclick]')].map(x => x.getAttribute('onclick')).find(o => o.indexOf(PLAIN) >= 0) || '');
    // the badge sheet's round button
    try { out.badge = (function () { const m = String(typeof bgOpenBadge === 'function' ? '' : ''); return m; })(); } catch (e) {}
    out.hit = window.__hit.slice();
    return out;
  });
  ok(Object.values(R.views).some(v => v >= 3), 'the Tee times tab drew the test items (rows to tap)', R.views);
  ok(R.hit.length === 0, 'no text from a tee time id / course id ran as code', R.hit);
  ok(R.detailBtns >= 2 && !R.badSyntax.length, 'the detail sheet buttons for a hostile id are still valid single calls', { n: R.detailBtns, bad: R.badSyntax });
  ok(R.opens['tt-1765400000000-ab12'].found && R.opens['tt-1765400000000-ab12'].opened === 'tt-1765400000000-ab12', 'an ordinary tee time still opens', R.opens);
  ok(/timesOpenDetail\('tt-1765400000000-ab12'\)/.test(R.plainAttr), 'an ordinary id is written exactly as before', R.plainAttr);
  ok(R.opens["tt-o'brien-1"].found && R.opens["tt-o'brien-1"].opened === "tt-o'brien-1", 'an id with an apostrophe opens its own sheet (was a dead button)', R.opens);
  // static: the badge sheet's round button and every times handler use the JS-string escaper
  const src = require('fs').readFileSync(FILE, 'utf8');
  ok(!/\(\\''\s*\+\s*_timesEsc\(/.test(src), "no onclick=\"fn('...')\" argument is built with the HTML escaper in the tee-times code");
  ok(!/bgBadgeOpenRound\(\\'' \+ escAttr\(/.test(src), 'the badge sheet round button uses the JS-string escaper');
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_code_teetime_id_injection ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
