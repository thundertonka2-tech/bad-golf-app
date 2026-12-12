'use strict';
// Playwright port of qa/ui_v2014/lib_harness.js. Serves ONE html file (any path) as /golf-app.html, the rest from the repo (read-only).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const REPO = fs.existsSync(path.join(__dirname, '..', 'www', 'lib')) ? path.resolve(__dirname, '..') : '/home/claude/bad-golf-app';
const FAKE = fs.readFileSync(path.join(__dirname, 'qa_v2260_flows_supa_lib.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webp': 'image/webp' };
function startServer(htmlFile) {
  const HTML = path.resolve(htmlFile);
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (/\/lib\/supabase\.min\.js$/.test(u)) { res.writeHead(200, { 'content-type': MIME['.js'] }); res.end(FAKE); return; }
      if (u === '/' || u === '/golf-app.html') { res.writeHead(200, { 'content-type': MIME['.html'] }); fs.createReadStream(HTML).pipe(res); return; }
      let fp = path.join(REPO, u);
      if (!fp.startsWith(REPO)) { res.writeHead(403); res.end(); return; }
      fs.stat(fp, (err, st) => {
        if (err || !st.isFile()) { const alt = path.join(REPO, 'www', u); fs.stat(alt, (e2, s2) => { if (e2 || !s2.isFile()) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(alt).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(alt).pipe(res); }); return; }
        res.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port, base: 'http://127.0.0.1:' + srv.address().port }));
  });
}
const launch = () => chromium.launch({ args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
// opts: { signedOut, width, height, lsExtra, dark, pre (string of js run before app) }
async function newPage(browser, base, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: { width: opts.width || 390, height: opts.height || 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, colorScheme: opts.dark ? 'dark' : 'light',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const page = await ctx.newPage();
  const log = { pageerrors: [], consoleErrors: [], external: {}, failed: [] };
  page.__log = log; page.__ctxName = '';
  page.on('pageerror', e => log.pageerrors.push({ at: page.__ctxName, msg: String(e && e.message || e), stack: String(e && e.stack || '').split('\n').slice(0, 4).join(' | ') }));
  page.on('console', m => { if (m.type() === 'error') { const t = m.text(); if (/ERR_BLOCKED_BY_CLIENT|Failed to load resource|ERR_FAILED|net::ERR/.test(t)) return; log.consoleErrors.push({ at: page.__ctxName, msg: t.slice(0, 400) }); } });
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
    const ml = u.match(/maplibre-gl@[\d.]+\/dist\/(maplibre-gl\.(js|css))$/);
    if (ml) { try { return r.fulfill({ status: 200, contentType: ml[2] === 'js' ? 'application/javascript' : 'text/css', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(REPO, 'www', 'lib', ml[1])) }); } catch (e) { return r.abort(); } }
    try { const h = new URL(u).host; log.external[h] = (log.external[h] || 0) + 1; } catch (e) {}
    return r.abort('blockedbyclient');
  });
  await page.addInitScript(({ signedOut, lsExtra, dark, pre }) => {
    try {
      window.__BG_SIGNED_OUT = !!signedOut;
      if (!sessionStorage.getItem('__qa_seeded')) {
        sessionStorage.setItem('__qa_seeded', '1');
        if (!signedOut) {
          const U = '11111111-1111-4111-8111-111111111111';
          localStorage.setItem('golf:has-signed-in', '1'); localStorage.setItem('golf:me-name', 'IDrive Bombs');
          localStorage.setItem('golf:me-name-uid', U); localStorage.setItem('golf:auth-uid-last', U);
          ['welcome-seen-v1', 'getstarted-seen-v1', 'pro-badge-seen-v1', 'photo-onboard-seen-v1', 'homecourse-onboard-seen-v1'].forEach(k => localStorage.setItem('golf:' + k, '1'));
          localStorage.setItem('golf:my-home-course', JSON.stringify({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club', city: 'Heath', st: 'TX' }));
        }
        if (dark) localStorage.setItem('golf:theme', 'dark');
        Object.keys(lsExtra || {}).forEach(k => localStorage.setItem(k, lsExtra[k]));
      }
    } catch (e) {}
    try { const geo = { getCurrentPosition: (ok, err) => setTimeout(() => err && err({ code: 1, message: 'qa: denied' }), 10), watchPosition: (ok, err) => { setTimeout(() => err && err({ code: 1, message: 'qa: denied' }), 10); return 1; }, clearWatch: () => {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true }); } catch (e) {}
    window.alert = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['alert', String(m)]); };
    window.confirm = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['confirm', String(m)]); return window.__qaConfirm === undefined ? false : window.__qaConfirm; };
    window.prompt = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['prompt', String(m)]); return null; };
    window.open = function (u) { (window.__qaOpened = window.__qaOpened || []).push(String(u)); return null; };
    try { navigator.share = function () { return Promise.reject(new Error('qa: no share')); }; } catch (e) {}
    try { Object.defineProperty(navigator, 'clipboard', { get: () => ({ writeText: (t) => { window.__qaClip = t; return Promise.resolve(); }, readText: () => Promise.resolve('') }), configurable: true }); } catch (e) {}
    if (pre) { try { (0, eval)(pre); } catch (e) { console.error('qa pre failed', e); } }
  }, { signedOut: !!opts.signedOut, lsExtra: opts.lsExtra || {}, dark: !!opts.dark, pre: opts.pre || '' });
  page.__close = async () => { try { await ctx.close(); } catch (e) {} };
  return page;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function boot(page, base, query) {
  page.__ctxName = 'boot';
  await page.goto(base + '/golf-app.html' + (query || ''), { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', null, { timeout: 60000 }).catch(() => {});
  await sleep(2600);
}
module.exports = { startServer, launch, newPage, boot, sleep, REPO };
// shared by the qa_v2260_flows_* tests: run(name, htmlPath, opts, fn(p, ok, H))
module.exports.runTest = async function (name, file, opts, fn) {
  const H = module.exports; const { srv, base } = await H.startServer(path.resolve(file || 'golf-app.html')); const b = await H.launch();
  const fails = []; let n = 0; const ok = (c, what, d) => { n++; if (!c) fails.push(what + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  try {
    const p = await H.newPage(b, base, opts || {}); await H.boot(p, base);
    await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); });
    await fn(p, ok, H);
    ok(!p.__log.pageerrors.length, 'no page errors', p.__log.pageerrors.slice(0, 3));
  } catch (e) { fails.push('test crashed: ' + String(e && e.stack || e).slice(0, 600)); }
  await b.close(); srv.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  ' + name + ' ' + (n - fails.length) + '/' + n + '  (' + path.basename(file || 'golf-app.html') + ')'); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
};
