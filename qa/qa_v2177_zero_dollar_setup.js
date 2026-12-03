// qa/qa_v2177_zero_dollar_setup.js -- Tyler 12/02 "We should never force a bet": on the setup screen, every game ticked on its
// own with every money box at 0 must save (no "needs a value" stop) and save $0.   node qa/qa_v2177_zero_dollar_setup.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(3000);
  const R = await p.evaluate(() => {
    const out = {}; const tick = (el, v) => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
    ['Gregory', 'Larry', 'Mike', 'Tyler'].forEach((n, i) => { try { addPlayerRow(n, 'Q' + i, 5, false, true); } catch (e) {} });
    const _t = []; const _st = window.showToast; window.showToast = m => { _t.push(String(m)); };
    const MONEY = /(value|buyin|bet|birdie|eagle|hio|bf-?val|amount|stake|pot)$/i;
    const boxes = [...document.querySelectorAll('input[type=checkbox][id^="game-"]')];
    boxes.forEach(x => tick(x, false));
    for (const cb of boxes) {
      const key = cb.id.slice(5); _t.length = 0; tick(cb, true);
      const opts = document.getElementById('opts-' + key) || cb.closest('.game-item') || document.body;
      const ins = [...opts.querySelectorAll('input[type=number]')].filter(i => MONEY.test(i.id || i.className));
      ins.forEach(i => { i.value = '0'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
      let s = null, err = null; try { s = gatherSetup(); } catch (e) { err = e.message; }
      const money = []; const walk = (o, pth) => { if (!o || typeof o !== 'object') return; for (const k in o) { const v = o[k]; if (typeof v === 'number' && /^(value|buyin|defaultBet|birdie|eagle|hio|bfValue|minBet|maxBet)$/.test(k) && v > 0) money.push(pth + k + '=' + v); else if (v && typeof v === 'object' && !(v instanceof Set)) walk(v, pth + k + '.'); } };
      if (s && s.games) walk(s.games, '');
      out[key] = { inputs: ins.map(i => i.id || i.className), saved: !!(s && s.games), toasts: _t.slice(), err, money };
      tick(cb, false);
    }
    window.showToast = _st; return out;
  });
  const stops = Object.keys(R).filter(k => !R[k].saved && R[k].toasts.some(t => /value|bet|unit|amount|buy|stake|\$/i.test(t)));
  const paid = Object.keys(R).filter(k => R[k].money.length);
  const other = Object.keys(R).filter(k => !R[k].saved && stops.indexOf(k) < 0);
  console.log('games:', Object.keys(R).length);
  console.log('blocked by a money rule:', JSON.stringify(stops.map(k => [k, R[k].toasts])));
  console.log('saved a non-zero amount:', JSON.stringify(paid.map(k => [k, R[k].money, R[k].inputs])));
  console.log('did not save for another reason:', JSON.stringify(other.map(k => [k, R[k].toasts, R[k].err])));
  console.log('page errors:', JSON.stringify(errs));
  await b.close(); process.exit(stops.length || paid.length || errs.length ? 1 : 0);
})();
