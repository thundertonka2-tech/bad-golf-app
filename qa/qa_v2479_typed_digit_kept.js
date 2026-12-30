'use strict';
/* qa_v2479_typed_digit_kept.js -- tapping a number box and typing at once on a slow phone keeps every digit (12 was saved as 2); a tap without typing still selects what is there.
   node qa/qa_v2479_typed_digit_kept.js golf-app.html */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await p.route(/supabase\.co/, r => r.abort()); await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(3000);
  const R = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = {}; const mk = (type, v) => { const i = document.createElement('input'); i.type = type; i.value = v; i.style.cssText = 'position:fixed;top:0;left:0;z-index:999999'; document.body.appendChild(i); return i; }, ty = c => document.execCommand('insertText', false, c);
    for (const t of ['text', 'number']) { const a = mk(t, ''); a.focus(); ty('1'); await w(40); ty('2'); out[t + ' empty'] = a.value; a.remove(); const c = mk(t, '7'); c.focus(); await w(40); ty('1'); ty('2'); out[t + ' had 7'] = c.value; c.remove(); } return out; });
  await b.close(); const good = Object.values(R).every(v => v === '12'); console.log(good ? 'PASS 4/4' : 'FAIL ' + JSON.stringify(R)); process.exit(good ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
