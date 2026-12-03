// qa/qa_v2179_games_ctp_hole_picks.js -- Closest to the Pin / Long Drive hole picks on the setup screen survive a par-grid
// refresh: on a card with par 3s only par-3 chips show (and a non-par-3 pick is dropped); on a card with NO par 3 every chip
// shows and the picks stay (they used to be wiped, so the round would not save / reopened without its holes).
//   node qa/qa_v2179_games_ctp_hole_picks.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); await p.route(/supabase\.co/, r => r.abort());
  await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const out = {}; const _st = window.showToast; const toasts = []; window.showToast = m => toasts.push(String(m));
    ['Gregory Jackson', 'Steve Miller', 'Tyler OConnor', 'Larry Perkins'].forEach((nm, i) => addPlayerRow(nm.split(' ')[0], nm.split(' ')[1], 5 + i, false, true));
    try { rebuildParSiGrids(18); } catch (e) {} out.inputs = $('par-grid').querySelectorAll('input').length;
    const cb = $('game-ctp'); cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true }));
    const setPars = arr => { $('par-grid').querySelectorAll('input').forEach((inp, i) => { inp.value = arr[i]; }); $('par-grid').dispatchEvent(new Event('input', { bubbles: true })); };
    const chips = () => [...document.querySelectorAll('#ctp-holes-row .junk-chip[data-hole]')];
    const act = () => chips().filter(c => c.classList.contains('active')).map(c => +c.dataset.hole);
    // 1) a normal card: par-3 picks stay, a par-4 chip is hidden
    setPars([4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4]); chips().forEach(c => c.classList.remove('active'));
    chips().filter(c => +c.dataset.hole === 4 || +c.dataset.hole === 12).forEach(c => c.click()); setPars([4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4]);
    out.normal = { active: act(), shown: chips().filter(c => c.style.display !== 'none').map(c => +c.dataset.hole) };
    // 2) a card with no par 3: every chip shows; a pick survives the next refresh and saves
    setPars(new Array(18).fill(4)); chips().forEach(c => c.classList.remove('active')); chips().filter(c => +c.dataset.hole === 5).forEach(c => c.click());
    setPars(new Array(18).fill(4)); out.noPar3 = { active: act(), shown: chips().filter(c => c.style.display !== 'none').length };
    toasts.length = 0; const s = gatherSetup(); out.saved = s && s.games && s.games.ctp ? s.games.ctp.holes : null; out.toasts = toasts.slice();
    window.showToast = _st; return out;
  });
  const fails = []; const ok = (c, m, d) => { if (!c) fails.push(m + '  ' + JSON.stringify(d)); };
  ok(JSON.stringify(R.normal.active) === '[4,12]' && R.normal.shown.join() === '4,8,12,17', 'a normal card: only the par 3s show and the par-3 picks stay', R.normal);
  ok(R.noPar3.shown === 18 && JSON.stringify(R.noPar3.active) === '[5]', 'a card with no par 3: all 18 chips show and the pick survives a refresh', R.noPar3);
  ok(JSON.stringify(R.saved) === '[5]', 'and the round saves with that hole', { saved: R.saved, toasts: R.toasts });
  ok(R.inputs === 18, 'the par grid has 18 boxes', R.inputs); ok(!errs.length, 'no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f)); console.log(fails.length ? 'FAILED ' + fails.length : 'ALL 5 CHECKS PASSED'); process.exit(fails.length ? 1 : 0);
})();
