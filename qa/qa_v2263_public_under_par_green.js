// qa_v2263_public_under_par_green.js -- v2263 (tourney) 06, Tyler decision 28: an under-par total is GREEN on the public
// pages (the public event page's Leaderboard and the public round page's Standings), like everywhere in the app --
// it used to be golf-TV red. Colour-blind mode gets the app's blue. Over-par / even totals keep the normal ink.
//   node qa_v2263_public_under_par_green.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_public_under_par_green');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); await o.p.evaluate(L.PUB); const tag = W + (dark ? ' dark' : ' light');
    const grab = () => o.p.evaluate(() => { const el = document.getElementById('bgevp');
      const rows = [...el.querySelectorAll('.evp-row')].filter(r => !r.classList.contains('hd') && r.querySelector('.v'));
      const pick = cls => rows.map(r => r.querySelector(cls ? '.v.under' : '.v:not(.under)')).filter(Boolean)[0];
      const u = pick(true), n = pick(false); const out = { nUnder: el.querySelectorAll('.evp-row .v.under').length, over: document.documentElement.scrollWidth - innerWidth };
      if (u) { out.txt = u.textContent; out.c = window.__rgb(getComputedStyle(u).color); out.contrast = window.__contrast(out.c, window.__bgOf(u)); }
      if (n) out.ink = window.__rgb(getComputedStyle(n).color);
      const probe = document.createElement('span'); probe.style.color = 'var(--money-pos)'; el.appendChild(probe); out.moneyPos = window.__rgb(getComputedStyle(probe).color); probe.remove(); return out; });
    const check = (r, where) => {
      T.ok(r.nUnder === 1 && /^[−-]\d/.test(r.txt || ''), tag + ' ' + where + ': one player is under par', r);
      T.ok(!!r.c && r.c[1] > r.c[0] + 30 && r.c[1] > r.c[2] + 30, tag + ' ' + where + ': the under-par total is green', r.c);
      T.ok(!!r.c && !!r.moneyPos && r.c.join() === r.moneyPos.join(), tag + ' ' + where + ': it is the app\'s own "good" green', [r.c, r.moneyPos]);
      T.ok(r.contrast >= 4.5, tag + ' ' + where + ': readable (contrast 4.5 or better)', r.contrast);
      T.ok(!!r.ink && !(r.ink[1] > r.ink[0] + 30), tag + ' ' + where + ': over-par totals keep the normal ink', r.ink);
      T.ok(r.over <= 0, tag + ' ' + where + ': no sideways overflow', r.over); };
    // public event page -> Leaderboard tab, table (Standard) view
    await o.p.evaluate(async () => { try { sessionStorage.setItem('bg_evp_lb_view', 'standard'); } catch (e) {} await window.__pubEvent('board'); });
    check(await grab(), 'event page');
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT.replace(/(\.jpe?g)$/i, '_event$1'), type: 'jpeg', quality: 85 });
    // colour-blind mode: the app's blue
    const cb = await o.p.evaluate(() => { document.body.classList.add('bg-cb'); const u = document.querySelector('#bgevp .evp-row .v.under'); const c = u ? window.__rgb(getComputedStyle(u).color) : null; const k = c ? window.__contrast(c, window.__bgOf(u)) : 0; document.body.classList.remove('bg-cb'); return c ? c.concat([k]) : null; });
    T.ok(!!cb && cb[2] > cb[0] + 60 && cb[2] > cb[1] && cb[3] >= 4.5, tag + ' event page: colour-blind mode shows it blue (readable), not red or green', cb);
    // public round page -> Standings
    await o.p.evaluate(async () => { await window.__pubRound(); const u = document.querySelector('#bgevp .evp-row .v.under'); if (u) u.scrollIntoView({ block: 'center' }); });
    check(await grab(), 'round page');
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT.replace(/(\.jpe?g)$/i, '_round$1'), type: 'jpeg', quality: 85 });
    T.ok(!o.errs.length, tag + ' no page errors', o.errs); await o.close();
  }
  T.done();
})();
