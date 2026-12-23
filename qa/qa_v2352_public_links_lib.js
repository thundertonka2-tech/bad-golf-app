// qa/qa_v2352_public_links_lib.js -- opens a shared link on the real app with the fake cloud (no network, no live data).
// open(file, { url:'?lb=X&k=Y', native:'cold'|'warm'|null, signedIn, rpc:{name: 'function body(a)'}, W, H, dark, lang })
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const REPO = path.resolve(__dirname, '..');
let FAKE = fs.readFileSync(path.join(__dirname, 'ui_v2014', 'fake_supabase.js'), 'utf8');
FAKE = FAKE.replace('var f = RPC[name];', 'var f = (window.__rpcx && window.__rpcx[name]) || RPC[name]; (window.__rpcCalls = window.__rpcCalls || []).push([name, args]);');
// the fake cloud's own friend request / round invite pop-ups would sit on top of the link under test
FAKE = FAKE.replace(/\{ id: 'f3'[^\n]*\n/, '').replace(/game_invites: \[[^\n]*\],\n/, 'game_invites: [],\n');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
async function start(file) {
  const F = path.resolve(file);
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
    if (/\/lib\/supabase\.min\.js$/.test(u)) { r.writeHead(200, { 'content-type': MIME['.js'] }); return r.end(FAKE); }
    const fp = /^\/(app\/|golf-app\.html|index\.html)?$/.test(u) ? F : path.join(REPO, u.replace(/^\/app\//, '/'));
    if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(fp).pipe(r); });
  await new Promise(z => srv.listen(0, '127.0.0.1', z)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  async function open(o) {
    const ctx = await b.newContext({ viewport: { width: o.W || 390, height: o.H || 844 }, isMobile: (o.W || 390) < 700, hasTouch: true, colorScheme: o.dark ? 'dark' : 'light', timezoneId: 'America/Chicago' });
    await ctx.route(u => !String(u).startsWith(base) && !/^data:|^blob:/.test(String(u)), r => r.abort());
    await ctx.addInitScript(a => {
      if (!a.signedIn) window.__BG_SIGNED_OUT = true;
      window.__rpcx = {}; Object.keys(a.rpc || {}).forEach(k => { window.__rpcx[k] = new Function('a', a.rpc[k]); });
      if (!sessionStorage.getItem('__qa')) { sessionStorage.setItem('__qa', '1');
        const ls = { 'golf:welcome-seen-v1': '1', 'golf:getstarted-seen-v1': '1', 'golf:pro-badge-seen-v1': '1', 'golf:photo-onboard-seen-v1': '1', 'golf:homecourse-onboard-seen-v1': '1' };
        if (a.signedIn) Object.assign(ls, { 'golf:has-signed-in': '1', 'golf:me-name': 'IDrive Bombs', 'golf:me-name-uid': '11111111-1111-4111-8111-111111111111', 'golf:auth-uid-last': '11111111-1111-4111-8111-111111111111' });
        if (a.dark) ls['golf:theme'] = 'dark'; Object.assign(ls, a.ls || {}); Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k])); }
      const geo = { getCurrentPosition: (k, e) => setTimeout(() => e && e({ code: 1 }), 5), watchPosition: () => 1, clearWatch() {} }; Object.defineProperty(navigator, 'geolocation', { get: () => geo });
      window.open = u => { (window.__opened = window.__opened || []).push(u); return null; }; window.alert = () => {};
      if (a.native) { const L = {}; window.__capFire = (n, d) => (L[n] || []).forEach(f => f(d)); const noop = async () => ({});
        window.Capacitor = { isNative: true, isNativePlatform: () => true, getPlatform: () => 'ios', convertFileSrc: x => x, Plugins: { App: { addListener: (n, f) => { (L[n] = L[n] || []).push(f); return { remove() {} }; }, getLaunchUrl: async () => (a.native === 'cold' ? { url: a.link } : {}), getInfo: async () => ({ version: '1.0' }), exitApp: noop } } }; }
    }, { signedIn: !!o.signedIn, rpc: o.rpc, dark: !!o.dark, ls: o.ls, native: o.native || null, link: 'https://officialbadgolf.com/app/' + (o.url || '') });
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e).slice(0, 200)));
    await p.goto(base + '/app/' + (o.native ? '' : (o.url || '')), { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', { timeout: 60000 }).catch(() => {});
    await p.waitForTimeout(o.wait || 2500);
    if (o.native === 'warm') { await p.evaluate(u => window.__capFire('appUrlOpen', { url: u }), 'https://officialbadgolf.com/app/' + o.url); await p.waitForTimeout(1500); }
    p.top = () => p.evaluate(() => { // what the person actually sees on top, and any way off it
      let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); let r = e; while (r && r.parentElement && r.parentElement !== document.body) r = r.parentElement;
      const vis = b => { const q = b.getBoundingClientRect(); return q.width > 0 && q.height > 0; };
      const btn = r ? Array.from(r.querySelectorAll('button,a')).filter(vis).map(b => (b.getAttribute('aria-label') || b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 28)).filter(Boolean).slice(0, 14) : [];
      return { root: r && (r.id || r.className || r.tagName), text: r ? (r.innerText || '').replace(/\s+/g, ' ').slice(0, 260) : '', btn, ls: Object.keys(localStorage).filter(k => /pending/.test(k)), url: location.search }; });
    p.done = () => ctx.close(); return p;
  }
  return { open, close: async () => { await b.close(); srv.close(); } };
}
module.exports = { start };
