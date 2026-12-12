// qa_v2263_step_dots_display_only.js -- v2263 (tourney) 03, Tyler decision 13: on phones the tournament setup step dots
// only SHOW progress (they are not tap targets); Back / Next move between steps. On a desktop the dots stay clickable.
//   node qa_v2263_step_dots_display_only.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
const OPEN = `(async (TID) => { const wait = ms => new Promise(r => setTimeout(r, ms)); ` + L.CLEAR + ` switchTab('tourneys'); await wait(400); await openT2Home(TID, { edit: true }); await wait(2000);
  _t2WizStep = 2; await renderT2Home(); await wait(900); })`;
const READ = `(() => { const dots = [...document.querySelectorAll('.t2-wiz-dot')]; const r = b => { const q = b.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, w: Math.round(q.width), h: Math.round(q.height) }; };
  const d0 = dots[0]; const c = d0 ? r(d0) : null; const hit = c ? document.elementFromPoint(c.x, c.y) : null;
  const btns = [...document.querySelectorAll('#t2-home-body button, .t2-wiz-nav button, button')].filter(b => b.offsetParent && /^(\\u2190 )?Back$|^Next/.test(b.textContent.trim()));
  return { n: dots.length, step: _t2WizStep, c: c, pe: d0 ? getComputedStyle(d0).pointerEvents : '', after: d0 ? getComputedStyle(d0, '::after').display : '', afterW: d0 ? getComputedStyle(d0, '::after').width : '',
    hitDot: !!(hit && hit.closest && hit.closest('.t2-wiz-dot')), cur: dots.findIndex(b => b.classList.contains('cur')), done: dots.filter(b => b.classList.contains('done')).length, vis: dots.every(b => b.getBoundingClientRect().width >= 26),
    nav: btns.map(b => b.textContent.trim()), over: document.documentElement.scrollWidth - innerWidth }; })()`;
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_step_dots_display_only');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light') + ' phone';
    await o.p.evaluate(OPEN + '("' + L.TID + '")'); const a = await o.p.evaluate(READ);
    T.ok(a.n >= 8 && a.step === 2 && a.cur === 2, tag + ': the wizard is on step 3 and its dot is the highlighted one', a);
    T.ok(a.vis && a.done >= 1, tag + ': the dots still show (28px circles, done steps marked)', a);
    T.ok(a.pe === 'none' && !a.hitDot, tag + ': a dot is not a tap target', { pe: a.pe, hitDot: a.hitDot });
    T.ok(a.after === 'none', tag + ': the invisible 44px tap area is gone', [a.after, a.afterW]);
    await o.p.touchscreen.tap(a.c.x, a.c.y); await o.p.waitForTimeout(700); const b = await o.p.evaluate(READ);
    T.ok(b.step === 2, tag + ': tapping the first dot does not jump the wizard', b.step);
    T.ok(a.nav.some(x => /Back/.test(x)) && a.nav.some(x => /^Next/.test(x)), tag + ': Back and Next are there to move between steps', a.nav);
    await o.p.evaluate(() => { const bk = [...document.querySelectorAll('button')].find(x => x.offsetParent && /^(← )?Back$/.test(x.textContent.trim())); if (bk) bk.click(); }); await o.p.waitForTimeout(900);
    const c = await o.p.evaluate(READ); T.ok(c.step === 1, tag + ': Back goes to the previous step', c.step);
    T.ok(a.over <= 0, tag + ': nothing sideways', a.over); T.ok(!o.errs.length, tag + ': no page errors', o.errs);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    await o.close();
  }
  { const o = await L.openDesktop(FILE, 1100, 850); const tag = 'desktop (mouse)';
    await o.p.evaluate(OPEN + '("' + L.TID + '")'); const a = await o.p.evaluate(READ);
    T.ok(a.step === 2 && a.pe !== 'none', tag + ': the dots are still buttons', a.pe);
    await o.p.mouse.click(a.c.x, a.c.y); await o.p.waitForTimeout(900); const b = await o.p.evaluate(READ);
    T.ok(b.step === 0, tag + ': clicking the first dot goes back to step 1, as today', b.step);
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close(); }
  T.done();
})();
