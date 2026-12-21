// qa/qa_v2333_daycourse_picker_on_top.js -- Tyler 12/21: "When I go to pick the course for the second day it prompts behind the
// screen". The real course picker, opened from setup step 4 for Day 2, is the topmost thing -- even if the wizard is shown again.
//   node qa/qa_v2333_daycourse_picker_on_top.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); _authUser = { id: 'U' };
    loadCourseLibrary = async () => {}; _bgQsCourseName = async cid => cid;
    openT2Create();
    Object.assign(_bgQs, { step: 4, fmt: 'group', name: 'Florida Showdown', days: 3, date: '2026-12-28', course: { id: 'c-lk', name: 'Lost Key Golf Club' }, dayCourses: {}, same: false });
    _bgQsRender(); });
  await p.waitForTimeout(400);
  await p.click('.t2qs-dayc[data-day="2"]'); await p.waitForTimeout(300);
  // the bug: the Day 1 clean-up shows the wizard again
  await p.evaluate(() => { const ov = document.getElementById('t2qs-ov'); if (ov) ov.style.display = ''; }); await p.waitForTimeout(150);
  const X = await p.evaluate(() => { const m = document.getElementById('t2-course-modal'); const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return { open: !!(m && m.classList.contains('show')), top: !!(el && m && m.contains(el)), title: (document.getElementById('t2-course-title') || {}).textContent }; });
  ok(X.open && X.top && /Day 2/.test(X.title || ''), 'Day 2: the course picker is on top of the setup screen', X);
  // Course logo from the setup hub (any pop-up already showing): the new one goes on top
  await p.evaluate(() => { document.getElementById('t2-course-modal').classList.remove('show'); const hub = document.createElement('div'); hub.id = 'qa-hub-ov'; hub.className = 'modal-overlay show'; hub.style.cssText = 'z-index:100050'; hub.innerHTML = '<div class="modal"><h3>Florida Get Away</h3></div>'; document.body.appendChild(hub); });
  await p.waitForTimeout(200);
  await p.evaluate(() => bgCourseLogoPicker({ id: 'E1', settings: {} }, 'c-lk', 'Lost Key Golf Club', () => {})); await p.waitForTimeout(400);
  const Y = await p.evaluate(() => { const m = document.getElementById('bg-clogo-ov'); const sh = m && m.querySelector('.bdg-sheet'); const r = sh && sh.getBoundingClientRect(); const el = r && document.elementFromPoint(r.left + r.width / 2, r.top + 30);
    return { open: !!m, top: !!(el && m.contains(el)), z: m && getComputedStyle(m).zIndex }; });
  ok(Y.open && Y.top, 'Course logo opens on top of the setup screen', Y);
  ok(!errs.length, 'no page errors', errs.slice(0, 3));
  console.log(fails.length ? fails.map(f => '  \u2717 ' + f).join('\n') : ''); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
