// qa_v2396_logo_request_keyboard.js -- the "Request a logo" message box on a phone with the keyboard up: title, box and Send all stay between the clock and the keyboard,
// long text scrolls inside the box, one press on Send sends once (also when iOS eats the click), and the words survive a failed send. Same for the team's Reply box.
//   node qa/qa_v2396_logo_request_keyboard.js golf-app.html [shotdir]
const mk = (kb, vpName) => async ({ page, ev, ok, tag, shot }) => {
  await ev(async () => { window.__fb = []; const from = supa.from.bind(supa); supa.from = t => { const q = from(t); if (t === 'feedback') { q.insert = r => { if (window.__down) return Promise.resolve({ error: { message: 'x' } }); window.__fb.push(r); return Promise.resolve({ error: null }); }; } return q; }; window.__done = 0; bgLogoRequest('Friday Skins').then(v => { window.__done = v ? 1 : 2; }); await W(500); });
  const M = () => page.evaluate(() => { const g = s => { const e = document.querySelector('#bg-logoreq-ov ' + s), r = e.getBoundingClientRect(); return { t: Math.round(r.top), b: Math.round(r.bottom), h: Math.round(r.height), l: Math.round(r.left), r: Math.round(r.right) }; }; const go = document.querySelector('.bg-logoreq-go').getBoundingClientRect(), hit = document.elementFromPoint(go.left + go.width / 2, go.top + go.height / 2);
    return { vh: visualViewport.height, h2: g('h2'), ta: g('textarea'), go: g('.bg-logoreq-go'), hit: !!(hit && hit.closest('.bg-logoreq-go')), lift: !!document.querySelector('#bg-logoreq-ov .modal[data-kb-shift]'), sx: document.querySelector('#bg-logoreq-ov').scrollTop }; });
  const fit = (m, what) => ok(m.h2.t >= 0 && m.ta.t >= m.h2.b - 2 && m.ta.h >= 40 && m.go.t >= m.ta.b && m.go.b <= m.vh && m.go.h >= 40 && m.hit && !m.lift && !m.sx && m.ta.l >= 0 && m.ta.r <= page.viewportSize().width, tag + ': ' + what, m);
  fit(await M(), 'no keyboard: everything on screen');
  await page.tap('#bg-logoreq-t'); await page.waitForTimeout(150); await page.evaluate(k => __qaKb(k), kb); await page.waitForTimeout(900); fit(await M(), 'keyboard up: title, box and Send all show');
  const LONG = Array(30).fill('Friday Hackers with a raccoon driving the cart.').join('\n'); await page.fill('#bg-logoreq-t', LONG); await page.waitForTimeout(500); fit(await M(), 'a long message scrolls inside the box'); await shot('kb_' + vpName + '.jpg');
  await page.evaluate(() => { window.__down = 1; }); await page.tap('.bg-logoreq-go'); await page.waitForTimeout(700); ok(await page.evaluate(L => document.getElementById('bg-logoreq-t').value === L && !window.__done, LONG), tag + ': a failed send keeps the words');
  await page.evaluate(() => { window.__down = 0; }); await page.evaluate(() => __qaKb(0)); await page.waitForTimeout(400); fit(await M(), 'keyboard away again: back to normal');
  await page.evaluate(() => { document.addEventListener('click', window.__eat = e => { if (e.target.closest('.bg-logoreq-go')) { e.stopPropagation(); e.preventDefault(); } }, true); document.querySelector('.bg-logoreq-go').addEventListener('click', e => e.stopImmediatePropagation(), true); window.addEventListener('click', e => { if (e.target.closest && e.target.closest('.bg-logoreq-go')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); });
  await page.tap('.bg-logoreq-go'); await page.waitForTimeout(900); const S = await page.evaluate(() => ({ n: window.__fb.length, done: window.__done, open: !!document.getElementById('bg-logoreq-ov'), kb: document.body.classList.contains('kb-open') }));
  ok(S.n === 1 && S.done === 1 && !S.open && !S.kb, tag + ': a press whose click iOS swallowed still sends, once', S);
};
const once = async ({ page, ev, ok, tag, shot }) => {
  await ev(async () => { window.__fb = []; const from = supa.from.bind(supa); supa.from = t => { const q = from(t); if (t === 'feedback') q.insert = r => { window.__fb.push(r); return new Promise(z => setTimeout(() => z({ error: null }), 600)); }; return q; }; bgLogoRequest('X'); await W(400); });
  await page.fill('#bg-logoreq-t', 'A raccoon'); await page.tap('.bg-logoreq-go'); await page.waitForTimeout(100); await page.tap('.bg-logoreq-go', { force: true }).catch(() => {}); await page.waitForTimeout(1300);
  ok(await page.evaluate(() => window.__fb.length === 1 && !document.getElementById('bg-logoreq-ov')), tag + ': a normal double press sends once');
  await ev(async () => { bgFbReplyModal({ from_name: 'Max', message: 'Logo request:\nRuby Tuesday with a big ruby', replies: [] }); await W(500); });
  await page.tap('.fbr-text'); await page.evaluate(() => __qaKb(336)); await page.waitForTimeout(1200);
  const R = await page.evaluate(() => { const t = document.querySelector('.fbr-text').getBoundingClientRect(), s = document.querySelector('.fbr-send').getBoundingClientRect(); return { vh: visualViewport.height, t: [t.top, t.bottom].map(Math.round), s: [s.top, s.bottom].map(Math.round) }; });
  ok(R.t[0] >= 0 && R.t[1] <= R.vh && R.s[1] <= R.vh, tag + ': your Reply box and its Send stay above the keyboard', R); await shot('kb_reply.jpg');
};
require('./_t.js')('qa_v2396_logo_request_keyboard', [{ vp: 'small', run: mk(300, 'small') }, { vp: 'main', run: mk(336, 'main') }, { vp: 'land', run: mk(200, 'land') }, { vp: 'main', run: once }]);
