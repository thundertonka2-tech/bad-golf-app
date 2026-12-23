// qa/qa_v2366_info_read.js -- v2366: the rules page (Info tiles). Every explainer keeps all its words, one line per sentence, fits the phone.
//   node qa/qa_v2366_info_read.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3], root = path.dirname(FILE);
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /html$/.test(f) ? 'text/html' : /webp$/.test(f) ? 'image/webp' : /js$/.test(f) ? 'text/javascript' : /json$/.test(f) ? 'application/json' : 'application/octet-stream' }); r.end(d); }); }).listen(0); await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); let n = 0; const fails = []; const ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d).slice(0, 900)); };
  for (const [w, scheme, lang] of [[320, 'light', 'en'], [390, 'dark', 'en'], [360, 'light', 'es'], [390, 'dark', 'ja']]) {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: scheme });
    await c.route(/supabase\.co|jsdelivr/, r => r.abort()); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:' + srv.address().port + '/' + path.basename(FILE) + '?lang=' + lang); await p.waitForTimeout(3000);
    const X = await p.evaluate(async () => {
      document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show')); try { switchTab('bets'); } catch (e) {} try { bgBuildInfoBets(); } catch (e) {}
      const lt = s => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase().split('').sort().join(''); const R = [];
      for (const d of document.querySelectorAll('.bet-explainer')) {
        const raw = d.querySelector('summary').textContent.trim(), body = d.querySelector('.bet-body').innerHTML; bgOpenInfoModal(raw, body); await new Promise(r => setTimeout(r, 25));
        const m = document.querySelector('#bg-info-modal'), B = m.querySelector('.bg-info-modal-body'); B.querySelectorAll('details').forEach(x => { x.open = true; });
        const t = B.querySelector('.bgir'), s = document.createElement('div'); s.innerHTML = body; BG_I18N.translateTree(s);
        const li = Array.from(B.querySelectorAll('.bgir-t li, p.bgir-t')).map(x => x.textContent.trim());
        R.push({ raw, page: !!t, words: !!t && lt(t.textContent) === lt(s.textContent), wide: m.scrollWidth > m.clientWidth || B.scrollWidth > B.clientWidth + 1, long: li.filter(x => x.length > (BG_I18N.lang === 'en' ? 420 : 560)).length, empty: li.filter(x => !x).length, small: Array.from(B.querySelectorAll('.bgir-t')).some(x => parseFloat(getComputedStyle(x).fontSize) < 16), icon: !!m.querySelector('.bg-info-modal-title img') });
      }
      return R;
    });
    const T = w + ' ' + lang + ' ';
    ok(X.length > 80 && X.every(r => r.page), T + 'every explainer is laid out', X.filter(r => !r.page).map(r => r.raw)); ok(X.every(r => r.words), T + 'no word lost or added', X.filter(r => !r.words).map(r => r.raw));
    ok(!X.some(r => r.wide), T + 'no sideways scroll', X.filter(r => r.wide).map(r => r.raw)); ok(!X.some(r => r.empty), T + 'no empty line', X.filter(r => r.empty).map(r => r.raw)); ok(!X.some(r => r.small), T + 'text 16px or more', 0); ok(!X.some(r => r.long), T + 'no wall of text', X.filter(r => r.long).map(r => r.raw));
    if (lang === 'en') { console.log('no icon:', X.filter(r => !r.icon).map(r => r.raw).join(' | ')); }
    const Y = await p.evaluate(async () => { bgCloseInfoModal(); BG_GAME_VIDEOS = { banker: { title: 'How to Play Banker', url: 'x' }, vegas: { title: 'How to Play Vegas', url: 'x' } }; bgInfoVideosSection(); const a = document.querySelector('#bg-info-vids .gg-crow-ico svg'), o = document.querySelectorAll('.gg-crow-ico .bg-ico2'); const q = Array.from(o).find(x => !a.isSameNode(x)); const g = x => { const s = getComputedStyle(x); return [s.width, s.stroke, s.strokeWidth, s.fill].join(); }; return { a: g(a), q: q && g(q) }; });
    ok(Y.a === Y.q, T + 'How-to videos icon drawn like the other rows', Y);
    if (SHOT) for (const g of ['Banker', 'Vegas (', 'Match play (', 'Setting one up']) { await p.evaluate(g => { const d = document.querySelectorAll('.bet-explainer')[{ 'Banker': 3, 'Vegas (': 4, 'Match play (': 11, 'Setting one up': 67 }[g]]; if (d) bgOpenInfoModal(d.querySelector('summary').textContent.trim(), d.querySelector('.bet-body').innerHTML); if (g === 'Vegas (') { const D = document.querySelectorAll('#bg-info-modal details'); D.forEach((x, i) => { x.open = i < 3; }); if (D[0]) D[0].scrollIntoView(); } }, g); await p.waitForTimeout(350); await p.screenshot({ path: SHOT + '/v2366_' + w + lang + '_' + g.replace(/\W/g, '') + '.png' }); }
    if (SHOT) { await p.evaluate(() => { bgCloseInfoModal(); document.querySelector('#bg-bets-tiles').scrollIntoView(); }); await p.waitForTimeout(200); await p.screenshot({ path: SHOT + '/v2366_' + w + lang + '_list.png' }); }
    ok(!errs.length, T + 'no page errors', errs); await c.close();
  }
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f)); await b.close(); srv.close(); process.exit(fails.length ? 1 : 0);
})();
