// Text-message links: a link WITH a phone number must use ?body= on Android and &body= on iPhone. "sms:123&body=" opens an empty, wrong-number text on Android.
// usage: node qa/qa_v2352_public_sms_links.js golf-app.html
const fs = require('fs'); const s = fs.readFileSync(process.argv[2] || 'golf-app.html', 'utf8'); let bad = 0; const ok = (c, n) => { console.log((c ? '  ok   ' : '  FAIL ') + n); if (!c) bad++; };
const hard = s.split('\n').filter(l => /'sms:' ?\+[^;]*'&body='/.test(l)); ok(!hard.length, 'no number + "&body=" written by hand (' + hard.length + ')');
const f = s.split('\n').find(l => l.startsWith('function _bgTxSmsHref')); const run = ua => new Function('navigator', f + ';return _bgTxSmsHref("555,556","hi & bye");')({ userAgent: ua });
ok(run('Mozilla/5.0 (Linux; Android 14)') === 'sms:555,556?body=hi%20%26%20bye', 'Android'); ok(run('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)') === 'sms:555,556&body=hi%20%26%20bye', 'iPhone');
console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
