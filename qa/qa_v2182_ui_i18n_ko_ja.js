// qa/qa_v2182_ui_i18n_ko_ja.js -- v2182 Tyler decision Q41 (+ the wording changed by Q27 / Q28 / Q37).
//   Q41 Korean and Japanese have every string and pattern that Spanish has (17 + 15 ko, 14 + 5 ja were missing),
//       web and iPhone language files identical, and the app really translates them at runtime.
//   The new / emoji-less wording from Q27 ("Unit totals"), Q28 ("Lifetime units") and Q37 (callouts without their
//   leading emoji) translates in all four languages instead of falling back to English.
//   node qa/qa_v2182_ui_i18n_ko_ja.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), http = require('http');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const ROOT = path.dirname(FILE);
  const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const J = (b, L) => JSON.parse(fs.readFileSync(path.join(ROOT, b, L + '.json'), 'utf8'));
  const keys = d => new Set([...Object.keys(d.x), ...d.p.map(p => p[0])]);
  const base = 'i18n';
  const es = keys(J(base, 'es'));
  for (const L of ['ko', 'ja', 'zh']) {
    const d = J(base, L), k = keys(d); const miss = [...es].filter(x => !k.has(x));
    ok(!miss.length, 'S1 ' + L + ': every Spanish string / pattern is translated', miss.slice(0, 10));
    ok(d.n === Object.keys(d.x).length + d.p.length, 'S2 ' + L + ': count matches');
  }
  if (fs.existsSync(path.join(ROOT, 'www', 'i18n'))) for (const L of ['es', 'ko', 'ja', 'zh'])
    ok(fs.readFileSync(path.join(ROOT, 'i18n', L + '.json'), 'utf8') === fs.readFileSync(path.join(ROOT, 'www', 'i18n', L + '.json'), 'utf8'), 'S3 ' + L + ': web and iPhone files identical');
  // runtime
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, s) => { try { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); } catch (e) { s.writeHead(500); s.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co|officialbadgolf\.com/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/' + path.basename(FILE)); await p.waitForTimeout(2300);
  const T = await p.evaluate(async () => {
    const C = ['OUT', 'HIO', 'NEW', 'ft', 'AS', '7 FW (50%)', 'Nassau AS · 2 up', 'Lifetime units', 'Unit totals', 'TX is LOCKED', "You're the scorekeeper — Group 2",
      'Most mulligans: Kevin (3)', 'Sips · hole 4', 'Every day is finished — see the Event Leaderboard.', '3 possible duplicate players', 'TX SWEEP COMPLETE', 'Champion: Kevin'];
    const out = {};
    for (const L of ['es', 'ko', 'ja', 'zh']) { await BG_I18N.preload(L); out[L] = {}; C.forEach(s => { out[L][s] = BG_I18N.tIn(L, s); }); }
    return out;
  });
  const exp = { ko: { 'OUT': '전반', 'HIO': '홀인원', 'NEW': '신규', 'ft': '피트', 'AS': '동률', '7 FW (50%)': '7 페어웨이 (50%)', 'Lifetime units': '누적 유닛' },
                ja: { 'OUT': 'OUT', 'HIO': 'ホールインワン', 'NEW': '新着', 'ft': 'フィート', 'AS': 'タイ', '7 FW (50%)': '7 フェアウェイ (50%)', 'Lifetime units': '通算ユニット' } };
  for (const L of ['ko', 'ja']) for (const s in exp[L]) ok(T[L][s] === exp[L][s], 'R1 ' + L + ': "' + s + '" -> "' + exp[L][s] + '"', T[L][s]);
  ok(/^Nassau 동률 · /.test(T.ko['Nassau AS · 2 up']) && /^Nassau タイ · /.test(T.ja['Nassau AS · 2 up']), 'R2 the Nassau "AS" pattern translates in ko / ja', [T.ko['Nassau AS · 2 up'], T.ja['Nassau AS · 2 up']]);
  const EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const L of ['es', 'ko', 'ja', 'zh']) {
    const bad = Object.keys(T[L]).filter(s => !['OUT', 'ft', 'AS', 'HIO', 'NEW', '7 FW (50%)', 'Nassau AS · 2 up'].includes(s) && (T[L][s] === s || EMO.test(T[L][s])));
    ok(!bad.length, 'R3 ' + L + ': the Q27 / Q28 / Q37 wording is translated and carries no emoji', bad.map(s => s + ' => ' + T[L][s]));
  }
  ok(!errs.length, 'Z no page errors', errs);
  await b.close(); srv.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
