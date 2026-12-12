// qa_v2263_configure_day_green.js -- v2263 (tourney) 05, Tyler decision 24: Configure Day's "Tournament games" accent
// (banner, card stripe, card title, the Single games / Team games / Junk / Extras rows) is the tournament green -- not
// red, which the app keeps for leagues and deleting. A cart's own "Group Games" accent stays blue.
//   node qa_v2263_configure_day_green.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_configure_day_green');
  const isGreen = c => !!c && c[1] > c[0] + 25 && c[1] > c[2] + 25, isRed = c => !!c && c[0] > c[1] + 40 && c[0] > c[2] + 40, isBlue = c => !!c && c[2] > c[0] + 40;
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); await o.p.evaluate(L.PUB); const tag = W + (dark ? ' dark' : ' light');
    const r = await o.p.evaluate(async (TID) => { const wait = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      switchTab('tourneys'); await wait(400); await openT2Home(TID, { edit: true }); await wait(1500); await openT2DayConfig(2); await wait(1800);
      const out = { cls: document.body.className.match(/t2-[a-z-]+/g) }; const cs = (el, p) => el ? window.__rgb(getComputedStyle(el)[p]) : null;
      const probe = document.createElement('span'); probe.style.color = 'var(--bg-success)'; document.body.appendChild(probe); out.success = window.__rgb(getComputedStyle(probe).color); probe.remove();
      const hd = document.getElementById('t2-bets-heading'); const card = document.getElementById('setup-card-bets'); const h2 = card ? card.querySelector(':scope > h2') : null;
      const sums = card ? [...card.querySelectorAll('details.gg-group > summary')].filter(s => s.getBoundingClientRect().height > 0) : [];
      out.hdTxt = hd ? hd.textContent.replace(/\s+/g, ' ').trim() : ''; out.hdShown = !!hd && hd.getBoundingClientRect().height > 0;
      out.hd = cs(hd, 'color'); out.hdBorder = cs(hd, 'borderTopColor'); out.hdContrast = hd ? window.__contrast(out.hd, window.__bgOf(hd)) : 0;
      out.stripe = cs(card, 'borderTopColor'); out.stripeW = card ? getComputedStyle(card).borderTopWidth : ''; out.h2 = h2 && h2.getBoundingClientRect().height > 0 ? cs(h2, 'color') : null;
      out.sums = sums.map(s => ({ t: s.textContent.replace(/\s+/g, ' ').trim().slice(0, 20), c: cs(s, 'color'), b: cs(s, 'borderTopColor'), k: window.__contrast(cs(s, 'color'), window.__bgOf(s)) }));
      out.over = document.documentElement.scrollWidth - innerWidth;
      if (hd) hd.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70);
      return out; }, L.TID);
    T.ok(r.hdShown && /Tournament Games/i.test(r.hdTxt), tag + ': Configure Day shows the "Tournament Games" banner', [r.cls, r.hdTxt]);
    T.ok(isGreen(r.hd) && !isRed(r.hd) && (dark || r.hd.join() === r.success.join()), tag + ': the banner text is the tournament green', [r.hd, r.success]);
    T.ok(isGreen(r.hdBorder), tag + ': the banner outline is green', r.hdBorder);
    T.ok(r.hdContrast >= 4.5, tag + ': the banner is readable (contrast 4.5 or better)', r.hdContrast);
    T.ok(isGreen(r.stripe) && parseFloat(r.stripeW) >= 3, tag + ': the games card has a green top stripe', [r.stripe, r.stripeW]);
    T.ok(r.sums.length >= 3 && r.sums.every(s => isGreen(s.c) && isGreen(s.b)), tag + ': Single games / Team games / Junk / Extras rows are green', r.sums);
    T.ok(r.sums.every(s => s.k >= 4.5), tag + ': those rows are readable (contrast 4.5 or better)', r.sums.map(s => Math.round(s.k * 100) / 100));
    T.ok(!r.h2 || isGreen(r.h2), tag + ': the card title (when shown) is green', r.h2);
    T.ok(r.over <= 0, tag + ': nothing sideways', r.over);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    // a cart's own Group Games keeps its blue accent
    const g = await o.p.evaluate(() => { document.body.classList.add('t2-group-config'); const hd = document.getElementById('t2-bets-heading'); const s = document.querySelector('#setup-card-bets'); const o2 = { hd: window.__rgb(getComputedStyle(hd).color), stripe: window.__rgb(getComputedStyle(s).borderTopColor) }; document.body.classList.remove('t2-group-config'); return o2; });
    T.ok(isBlue(g.hd) && isBlue(g.stripe), tag + ': a cart\'s own Group Games accent is still blue', g);
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
