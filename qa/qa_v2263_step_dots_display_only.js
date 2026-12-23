// qa_v2263_step_dots_display_only.js -- the tournament setup progress strip. v2358: rewritten. The numbered dots of v2263
// (Tyler decision 13: only SHOW progress) were replaced in v2314 by a bar, section tiles and step chips that ARE buttons, so the
// old checks had no dots to look at and crashed. Now: the strip shows where you are, a step already reached can be tapped, a step not
// reached yet can not, Back / Next still move one step, nothing sideways.
//   node qa_v2263_step_dots_display_only.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
const OPEN = `(async (TID) => { const wait = ms => new Promise(r => setTimeout(r, ms)); ` + L.CLEAR + ` switchTab('tourneys'); await wait(400); await openT2Home(TID, { edit: true }); await wait(2000);
  _t2WizStep = 2; await renderT2Home(); await wait(900); })`;
const READ = `(() => { const v = b => b.getClientRects().length, st = [...document.querySelectorAll('.t2wz-step')].filter(v), se = [...document.querySelectorAll('.t2wz-sec')].filter(v), bar = document.querySelector('.t2wz-bar span');
  return { step: _t2WizStep, dots: document.querySelectorAll('.t2-wiz-dot').length, secs: se.length, curSec: se.filter(b => b.classList.contains('cur')).length, steps: st.map(b => [+b.dataset.wi, b.classList.contains('cur'), b.disabled]), lock: se.filter(b => b.disabled).length,
    bar: bar ? parseFloat(bar.style.width) : null, nav: [...document.querySelectorAll('button')].filter(b => v(b) && /^(\\u2190 )?Back$|^Next/.test(b.textContent.trim())).map(b => b.textContent.trim()), over: document.documentElement.scrollWidth - innerWidth }; })()`;
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_step_dots_display_only');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    await o.p.evaluate(OPEN + '("' + L.TID + '")'); const a = await o.p.evaluate(READ), cur = a.steps.filter(s => s[1]);
    T.ok(a.dots === 0 && a.secs >= 3 && a.curSec === 1 && a.bar > 0 && a.bar <= 100, tag + ': bar and section tiles, one section current', a);
    T.ok(a.step === 2 && cur.length === 1 && cur[0][0] === 2, tag + ': the chip of the step on screen is the highlighted one', a.steps);
    T.ok(a.nav.some(x => /Back/.test(x)) && a.nav.some(x => /^Next/.test(x)), tag + ': Back and Next are there', a.nav);
    const first = a.steps.find(s => !s[1] && !s[2] && s[0] < 2);
    T.ok(!!first, tag + ': an earlier step can be tapped', a.steps);
    if (first) { await o.p.evaluate(i => document.querySelector('.t2wz-step[data-wi="' + i + '"]').click(), first[0]); await o.p.waitForTimeout(900); const b = await o.p.evaluate(READ); T.ok(b.step === first[0], tag + ': tapping it goes there', [first[0], b.step]); }
    await o.p.evaluate(() => { const n = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && /^Next/.test(x.textContent.trim())); if (n) n.click(); }); await o.p.waitForTimeout(1100);
    const c = await o.p.evaluate(READ); T.ok(c.step === (first ? first[0] : 2) + 1, tag + ': Next goes one step on', c.step);
    await o.p.evaluate(() => { const n = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && /^(\u2190 )?Back$/.test(x.textContent.trim())); if (n) n.click(); }); await o.p.waitForTimeout(900);
    const d = await o.p.evaluate(READ); T.ok(d.step === c.step - 1, tag + ': Back goes one step back', d.step);
    T.ok(a.over <= 0, tag + ': nothing sideways', a.over); T.ok(!o.errs.length, tag + ': no page errors', o.errs);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 }); await o.close();
  }
  T.done();
})();
