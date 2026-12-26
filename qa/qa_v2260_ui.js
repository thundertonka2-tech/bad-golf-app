// tests/qa_v2260_ui.js -- real-app harness for the v2260 tournament QA: serves the html under test over http with the
// repo's fake Supabase in place of lib/supabase.min.js (no network, no live database), signed in as the fake user.
// i18n/<lang>.json is served from the folder the html sits in (so the dictionaries under test are the ones beside it).
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const cands = [path.join(__dirname, 'ui_v2014', 'fake_supabase.js'), path.join(__dirname, '..', 'qa', 'ui_v2014', 'fake_supabase.js'), '/home/claude/bad-golf-app/qa/ui_v2014/fake_supabase.js'];
const hit = cands.find(p => fs.existsSync(p)); if (!hit) { console.log('qa_v2260_ui: cannot find ui_v2014/fake_supabase.js'); process.exit(2); }
const REPO = path.resolve(path.dirname(hit), '..', '..'); const FAKE = fs.readFileSync(hit, 'utf8');
const TID = 'aaaaaaaa-0000-4000-8000-000000000001';   // the fake cloud's scheduled one-day tourney, run by the signed-in user
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
function serve(file) { const here = path.dirname(file); return new Promise(res => { const srv = http.createServer((req, rs) => { const u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
  if (/\/lib\/supabase\.min\.js$/.test(u)) { rs.writeHead(200, { 'content-type': MIME['.js'] }); rs.end(FAKE); return; }
  let fp = (u === '/' || u === '/golf-app.html' || u === '/index.html') ? file : path.join(here, u);
  if (fp !== file && !(fs.existsSync(fp) && fs.statSync(fp).isFile())) fp = path.join(REPO, u);
  fs.stat(fp, (e, st) => { if (e || !st.isFile()) { rs.writeHead(404); rs.end('nf'); return; } rs.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(fp).pipe(rs); }); });
  srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }
async function open(file, W, dark, opts) { opts = opts || {};
  const { srv, base } = await serve(path.resolve(file)); const b = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: W, height: opts.H || 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: opts.dpr || 1, colorScheme: dark ? 'dark' : 'light' });
  await ctx.route(u => !String(u).startsWith(base) && !/^data:|^blob:/.test(String(u)), r => r.abort());
  await ctx.addInitScript((a) => { try { if (!sessionStorage.getItem('__qa')) { sessionStorage.setItem('__qa', '1');
      const ls = { 'golf:has-signed-in': '1', 'golf:me-name': 'IDrive Bombs', 'golf:me-name-uid': '11111111-1111-4111-8111-111111111111', 'golf:auth-uid-last': '11111111-1111-4111-8111-111111111111', 'golf:welcome-seen-v1': '1', 'golf:getstarted-seen-v1': '1', 'golf:pro-badge-seen-v1': '1', 'golf:photo-onboard-seen-v1': '1', 'golf:homecourse-onboard-seen-v1': '1', 'golf:my-home-course': JSON.stringify({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club', city: 'Heath', st: 'TX' }) };
      Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k])); if (a.dark) localStorage.setItem('golf:theme', 'dark'); Object.keys(a.ls || {}).forEach(k => localStorage.setItem(k, a.ls[k])); } } catch (e) {}
    try { const geo = { getCurrentPosition: (ok, err) => setTimeout(() => err && err({ code: 1 }), 10), watchPosition: (ok, err) => { setTimeout(() => err && err({ code: 1 }), 10); return 1; }, clearWatch: () => {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true }); } catch (e) {}
    window.alert = () => {}; window.confirm = () => true; window.prompt = () => null; window.open = () => null; }, { dark: !!dark, ls: opts.ls || {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto(base + '/golf-app.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(3000);
  if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  return { b, ctx, p, errs, close: async () => { await b.close(); srv.close(); } };
}
module.exports = { open, TID, REPO };
