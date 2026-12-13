'use strict';
// QA v2263 look (from the v2260 UI consistency pass): shared pieces. Static server (serves the html under test + repo assets + fake Supabase), page boot, extractor.
const http = require('http'), fs = require('fs'), path = require('path');
const REPO = process.env.BG_REPO || (require('fs').existsSync(require('path').join(__dirname, 'ui_v2014', 'fake_supabase.js')) ? require('path').resolve(__dirname, '..') : '/home/claude/bad-golf-app');
const FAKE = fs.readFileSync(path.join(REPO, 'qa/ui_v2014/fake_supabase.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

function startServer(htmlFile) {
  const HTML = path.resolve(htmlFile);
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let u = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (/\/lib\/supabase\.min\.js$/.test(u)) { res.writeHead(200, { 'content-type': MIME['.js'] }); res.end(FAKE); return; }
      let fp = (u === '/' || u === '/golf-app.html') ? HTML : path.join(REPO, u);
      if (fp !== HTML && !fp.startsWith(REPO)) { res.writeHead(403); res.end(); return; }
      fs.stat(fp, (err, st) => {
        if (err || !st.isFile()) { res.writeHead(404); res.end('nf'); return; }
        res.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port, base: 'http://127.0.0.1:' + srv.address().port }));
  });
}

// opts: { width, height, dark, signedOut, desktop }
async function newPage(browser, base, opts) {
  opts = opts || {};
  const desktop = !!opts.desktop;
  const ctx = await browser.newContext({ viewport: { width: opts.width || 390, height: opts.height || 844 }, isMobile: !desktop, hasTouch: !desktop, deviceScaleFactor: 1,
    userAgent: desktop ? undefined : 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  await ctx.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
    const ml = u.match(/maplibre-gl@[\d.]+\/dist\/(maplibre-gl\.(js|css))$/);
    if (ml) { try { return r.fulfill({ status: 200, contentType: ml[2] === 'js' ? 'application/javascript' : 'text/css', body: fs.readFileSync(path.join(REPO, 'www', 'lib', ml[1])) }); } catch (e) {} }
    return r.abort();
  });
  await ctx.addInitScript(({ signedOut, dark }) => {
    try {
      window.__BG_SIGNED_OUT = !!signedOut;
      if (!sessionStorage.getItem('__qa_seeded')) {
        sessionStorage.setItem('__qa_seeded', '1');
        localStorage.setItem('bg_theme', dark ? 'dark' : 'light');
        if (!signedOut) {
          localStorage.setItem('golf:has-signed-in', '1');
          localStorage.setItem('golf:me-name', 'IDrive Bombs');
          localStorage.setItem('golf:me-name-uid', '11111111-1111-4111-8111-111111111111');
          localStorage.setItem('golf:auth-uid-last', '11111111-1111-4111-8111-111111111111');
          ['welcome-seen-v1', 'getstarted-seen-v1', 'pro-badge-seen-v1', 'photo-onboard-seen-v1', 'homecourse-onboard-seen-v1'].forEach(k => localStorage.setItem('golf:' + k, '1'));
          localStorage.setItem('golf:my-home-course', JSON.stringify({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club', city: 'Heath', st: 'TX' }));
        }
      }
    } catch (e) {}
    try {
      const geo = { getCurrentPosition: (ok, err) => setTimeout(() => err && err({ code: 1, message: 'qa: denied' }), 10), watchPosition: (ok, err) => { setTimeout(() => err && err({ code: 1, message: 'qa: denied' }), 10); return 1; }, clearWatch: () => {} };
      Object.defineProperty(navigator, 'geolocation', { get: () => geo, configurable: true });
    } catch (e) {}
    window.alert = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['alert', String(m)]); };
    window.confirm = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['confirm', String(m)]); return false; };
    window.prompt = function (m) { (window.__qaDialogs = window.__qaDialogs || []).push(['prompt', String(m)]); return null; };
    window.open = function (u) { return null; };
    try { navigator.share = function () { return Promise.reject(new Error('qa: no share')); }; } catch (e) {}
  }, { signedOut: !!opts.signedOut, dark: !!opts.dark });
  const page = await ctx.newPage();
  page.__errs = [];
  page.on('pageerror', e => page.__errs.push(String(e && e.message || e).slice(0, 300)));
  return page;
}

async function boot(page, base, query) {
  await page.goto(base + '/golf-app.html' + (query || ''), { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => typeof window.switchTab === 'function' && document.readyState === 'complete', null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2200);
  await page.evaluate(() => { ['incoming-invite-modal', 'friend-request-modal'].forEach(id => { const m = document.getElementById(id); if (m) m.classList.remove('show'); }); });
}

// ------------------------------------------------------------------------------------------------------------------
// In-page extractor. Returns { items: [...], emoji: [...], contrast: [...], layer }
// ------------------------------------------------------------------------------------------------------------------
function EXTRACT(scen) {
  const EMO = /(?:\d️?⃣|[\u{1F300}-\u{1FAFF}\u{2600}-\u{2712}\u{2719}-\u{27BF}\u{2B50}\u{2B05}-\u{2B07}\u{2139}\u{231A}\u{231B}\u{23E9}-\u{23FA}\u{1F000}-\u{1F2FF}])/u;
  const vis = e => { if (!e || !e.getBoundingClientRect) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (!e.checkVisibility || e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })); };
  // topmost layer: last visible overlay/sheet, else the active panel + chrome
  let layer = null, layerName = 'page';
  const NAVRE = /bottom-nav|bnav\b|app-header|toast/;
  const fixedTop = (el) => { let best = null; for (let e = el; e && e !== document.body && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.position === 'fixed' && !(NAVRE.test(String(e.className)) && !/sheet/.test(String(e.className))) && e.tagName !== 'NAV' && e.tagName !== 'HEADER') best = e; } return best; };
  const votes = new Map();
  [[.5, .5, 2], [.5, .78, 2], [.5, .3, 1], [.25, .6, 1], [.75, .6, 1]].forEach(pt => { const el = document.elementFromPoint(innerWidth * pt[0], innerHeight * pt[1]); const f = el && fixedTop(el); if (f) { const r = f.getBoundingClientRect(); if (r.width * r.height > innerWidth * innerHeight * 0.12) votes.set(f, (votes.get(f) || 0) + pt[2]); } });
  if (votes.size) { layer = [...votes.entries()].sort((a, b) => b[1] - a[1])[0][0]; layerName = '#' + (layer.id || '') + '.' + String(layer.className).split(/\s+/).slice(0, 2).join('.'); }
  const root = layer || document.body;
  const lum = c => { const m = c.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  const parse = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  // effective background under an element: composite ancestors' background colours (gradients: average of the stops)
  const bgOf = (el) => {
    const stack = []; let img = false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e); const c = parse(cs.backgroundColor);
      const bi = cs.backgroundImage;
      if (bi && bi !== 'none') {
        const stops = (bi.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
        if (/gradient/.test(bi) && stops.length) { const a = stops.reduce((s, x) => ({ r: s.r + x.r, g: s.g + x.g, b: s.b + x.b, a: s.a + x.a }), { r: 0, g: 0, b: 0, a: 0 }); const n = stops.length; stack.push({ r: a.r / n, g: a.g / n, b: a.b / n, a: a.a / n, grad: stops }); if (a.a / n >= 0.99) break; }
        else if (/url\(/.test(bi)) { img = true; }
      }
      if (c && c.a > 0) { stack.push(c); if (c.a >= 0.99) break; }
    }
    let base = parse(getComputedStyle(document.documentElement).backgroundColor); if (!base || base.a === 0) base = parse(getComputedStyle(document.body).backgroundColor); if (!base || base.a === 0) base = { r: 255, g: 255, b: 255, a: 1 };
    let out = base; for (let i = stack.length - 1; i >= 0; i--) out = over(stack[i], out);
    return { c: out, img };
  };
  const ratio = (f, b) => { const a = lum([f.r, f.g, f.b]), c = lum([b.r, b.g, b.b]); return (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05); };
  const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const sig = e => { const c = (typeof e.className === 'string' ? e.className : (e.className && e.className.baseVal) || '').trim().split(/\s+/).filter(Boolean).slice(0, 5).join('.'); return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (c ? '.' + c : ''); };
  const path3 = e => { const a = []; for (let x = e, i = 0; x && x.nodeType === 1 && i < 4; x = x.parentElement, i++) a.unshift(sig(x).slice(0, 60)); return a.join(' > '); };
  const txt = e => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const style = (e) => {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    return { ff: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), fs: parseFloat(cs.fontSize), fw: parseInt(cs.fontWeight) || 400, lh: cs.lineHeight, color: cs.color, bg: cs.backgroundColor, bgi: cs.backgroundImage === 'none' ? '' : cs.backgroundImage.slice(0, 80),
      bw: parseFloat(cs.borderTopWidth) || 0, bc: cs.borderTopColor, bs: cs.borderTopStyle, br: cs.borderTopLeftRadius, sh: cs.boxShadow === 'none' ? '' : cs.boxShadow.slice(0, 70), pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat).join(' '),
      gap: cs.gap === 'normal' ? '' : cs.gap, mb: parseFloat(cs.marginBottom) || 0, mt: parseFloat(cs.marginTop) || 0, tt: cs.textTransform === 'none' ? '' : cs.textTransform, ls: cs.letterSpacing === 'normal' ? '' : cs.letterSpacing, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), inl: (e.getAttribute('style') || '').slice(0, 160) };
  };
  const items = []; const seen = new Set();
  const add = (comp, e, extra) => { if (!vis(e)) return; const k = comp + '|' + (e.__qaid || (e.__qaid = Math.random())); if (seen.has(k)) return; seen.add(k); const s = style(e); items.push(Object.assign({ comp, sig: sig(e), path: path3(e), text: txt(e) }, s, extra || {})); };
  const q = sel => { try { return [...root.querySelectorAll(sel)].filter(vis); } catch (e) { return []; } };
  const cls = e => (typeof e.className === 'string' ? e.className : '');
  const NAVSEL = '.bottom-nav, .bnav, #bottom-nav';

  // --- titles ---
  q('h1, h2, h3, h4, summary, [class*="title"], [class*="-hd"], [class*="heading"], [class*="section-label"], [class*="group-label"], [class*="-head"], .bg-sec, [class$="-sec"], [class*="-sec "], [class*="-ttl"], [class*="-lbl-h"], [class*="eyebrow"], [class*="-cap"]').forEach(e => {
    if (e.closest(NAVSEL)) return; const t = txt(e); if (!t || t.length > 60) return; if (e.children.length > 6) return;
    const c = cls(e); let comp = 'title';
    if (/^h[1-4]$/i.test(e.tagName)) comp = 'title.' + e.tagName.toLowerCase(); else if (e.tagName === 'SUMMARY') comp = 'title.summary';
    else if (/modal-title|sheet-title|bg-info-modal-title/.test(c)) comp = 'title.sheet'; else if (/(^|\s)bg-sec(\s|$)|-sec(\s|$)/.test(c)) comp = 'title.sec'; else if (/tile|card|-gt-|-ss-|rl-|row/.test(c)) comp = 'title.tile'; else comp = 'title.other';
    if (e.closest('.modal-overlay, [class*="sheet"]') && /^h[1-4]$/i.test(e.tagName) && !e.previousElementSibling) comp = 'title.sheet';
    add(comp, e);
  });
  // --- cards / tiles ---
  q('.card, [class*="card"], [class*="tile"], [class*="-gt"], .bg-rl, [class*="panel-box"], [class*="box"]').forEach(e => {
    const s = getComputedStyle(e); const r = e.getBoundingClientRect(); if (r.width < 120 || r.height < 36) return;
    const hasBox = (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none'); if (!hasBox) return;
    const c = cls(e); add(/tile|-gt\b|-gt-|bg-rl|-ss-card/.test(c) ? 'tile' : 'card', e);
  });
  q('table').forEach(e => add('table', e));
  const ownText = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').replace(/\s+/g, ' ').trim();
  const SKIP = 'button, [role="button"], input, select, textarea, svg, [class*="avatar"], [class*="-av"], .av, [class*="badge"], [class*="-tag"], [class*="chip"], [class*="pill"]';
  items.filter(i => i.comp === 'card' || i.comp === 'tile').length;
  q('.card, [class*="card"], [class*="tile"], [class*="-gt"], .bg-rl').forEach(box => {
    const r = box.getBoundingClientRect(); if (r.width < 120 || r.height < 36) return; const c = cls(box); const isTile = /tile|-gt\b|-gt-|bg-rl|-ss-card/.test(c);
    const tw2 = document.createTreeWalker(box, NodeFilter.SHOW_ELEMENT, null); let el, first = null, big = null, bigFs = 0, n2 = 0;
    while ((el = tw2.nextNode()) && n2 < 400) { n2++; if (!vis(el) || el.closest(SKIP)) continue; const t = ownText(el); if (!t || t.length < 2) continue; if (!first) first = el;
      const fs = parseFloat(getComputedStyle(el).fontSize); if (/^[+\-−–$]?[\d.,]+[%u]?$|^N\/A$|^E$/.test(t) && fs > bigFs) { big = el; bigFs = fs; } }
    if (first) add(isTile ? 'tiletitle' : 'cardtitle', first, { box: sig(box).slice(0, 60) });
    if (big && isTile) add('tilenum', big, { box: sig(box).slice(0, 60) });
  });
  // --- buttons ---
  q('button, [role="button"], a.btn, .btn, input[type=submit], input[type=button]').forEach(e => {
    if (e.closest(NAVSEL)) { add('nav.btn', e); return; }
    const c = cls(e), t = txt(e), s = getComputedStyle(e); const bg = parse(s.backgroundColor) || { a: 0 }; const r = e.getBoundingClientRect();
    let comp = 'btn.other';
    const isClose = /^(×|✕|✖|x|close)$/i.test(t) || /close/i.test(e.getAttribute('aria-label') || '') || /modal-close|sheet-close|-close\b|\bclose\b|-x\b/.test(c);
    const isBack = /^(‹|←|<|‹ back|← back|back)$/i.test(t) || /back/i.test(e.getAttribute('aria-label') || '') || /\bback\b|-back\b/.test(c);
    if (isClose) comp = 'btn.close'; else if (isBack) comp = 'btn.back';
    else if (/chip|pill|seg|tab\b|-tab|filter/.test(c) || e.getAttribute('role') === 'tab') comp = 'chip';
    else if (/danger|destruct|delete/.test(c)) comp = 'btn.danger';
    else if (/primary|bg-btn--full|\bfull\b/.test(c)) comp = 'btn.primary';
    else if (/ghost|secondary|bg-btn\b|\bbtn\b/.test(c)) comp = 'btn.secondary';
    else if (!t && e.querySelector('svg, img')) comp = 'btn.icon';
    else if (r.width < 60 && r.height < 60 && t.length <= 2) comp = 'btn.icon';
    add(comp, e, { dis: !!e.disabled || e.getAttribute('aria-disabled') === 'true', op: parseFloat(s.opacity), hasSvg: !!e.querySelector('svg'), lead: (t.match(new RegExp('^' + EMO.source, 'u')) || [''])[0] });
  });
  q('[class*="chip"], [class*="pill"], [class*="seg-btn"], [class*="filter"]').forEach(e => { if (e.closest(NAVSEL) || e.children.length > 4) return; const t = txt(e); if (!t || t.length > 40) return; if (/^(BUTTON)$/.test(e.tagName)) return; add('chip', e); });
  // --- switches & inputs ---
  q('[class*="switch"], [class*="toggle"], input[type=checkbox], input[type=radio], [role="switch"]').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > 90 || r.height > 60) return; add('switch', e, { checked: !!e.checked || e.getAttribute('aria-checked') === 'true' || /\bon\b|\bactive\b|checked/.test(cls(e)) }); });
  q('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]):not([type=range]):not([type=submit]):not([type=button]), select, textarea').forEach(e => add('input', e, { type: e.type || e.tagName.toLowerCase() }));
  // --- list rows ---
  q('[class*="row"], li, [class*="-item"]').forEach(e => { const r = e.getBoundingClientRect(); if (r.width < 200 || r.height < 28 || r.height > 140) return; if (e.closest(NAVSEL) || e.closest('table')) return; add('row', e); });
  // --- avatars ---
  q('[class*="avatar"], [class*="-av"], .av, [class*="bubble"], [class*="initials"]').forEach(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); if (r.width > 120 || r.width < 14 || Math.abs(r.width - r.height) > 3) return; if (parseFloat(s.borderTopLeftRadius) < r.width / 2 - 1 && !/%/.test(s.borderTopLeftRadius)) return; add('avatar', e, { img: !!(e.tagName === 'IMG' || e.querySelector('img') || s.backgroundImage !== 'none') }); });
  // --- badges/pills/tags ---
  q('[class*="badge"], [class*="-tag"], .tag, [class*="status"], [class*="label-pill"], [class*="count"]').forEach(e => { const r = e.getBoundingClientRect(); const t = txt(e); if (!t || t.length > 24 || r.height > 34 || e.children.length > 2) return; add('badge', e); });
  // --- icons ---
  q('svg').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > 64 || r.width < 8) return; const cs = getComputedStyle(e); const fillNone = (e.getAttribute('fill') === 'none' || cs.fill === 'none'); const hasStroke = cs.stroke !== 'none' || !!e.getAttribute('stroke') || !!e.querySelector('[stroke]');
    const where = e.closest(NAVSEL) ? 'nav' : e.closest('header, .app-header, [class*="header"], [class*="-hdr"]') ? 'header' : e.closest('button, [role="button"]') ? 'button' : e.closest('[class*="tile"], [class*="card"]') ? 'tile' : 'other';
    add('icon', e, { kind: fillNone && hasStroke ? 'outline' : 'filled', where, sw: cs.strokeWidth, stroke: cs.stroke }); });
  // --- sheet header ---
  if (layer) { const box = layer.querySelector('.modal, .modal-content, [class*="sheet-body"], [class*="modal-box"]') || layer.firstElementChild || layer; const lr = box.getBoundingClientRect();
    const hd = [...layer.querySelectorAll('h1,h2,h3,[class*="title"]')].filter(vis)[0]; const cl = [...layer.querySelectorAll('button, [role="button"], .modal-close, [class*="close"]')].filter(vis).filter(b => /^(×|✕|✖|x|close|done)$/i.test(txt(b)) || /close/i.test(b.getAttribute('aria-label') || '') || /close/.test(cls(b)))[0];
    const bx = style(box);
    items.push({ comp: 'sheet', sig: sig(layer), path: sig(box), text: hd ? txt(hd) : '', boxW: Math.round(lr.width), boxTop: Math.round(lr.top), boxBr: bx.br, boxBg: bx.bg, boxPad: bx.pad, hd: hd ? { fs: parseFloat(getComputedStyle(hd).fontSize), fw: parseInt(getComputedStyle(hd).fontWeight), ta: getComputedStyle(hd).textAlign, dy: Math.round(hd.getBoundingClientRect().top - lr.top) } : null,
      close: cl ? { t: txt(cl).slice(0, 8), side: (cl.getBoundingClientRect().left + cl.getBoundingClientRect().width / 2) > (lr.left + lr.width / 2) ? 'right' : 'left', dy: Math.round(cl.getBoundingClientRect().top - lr.top), w: Math.round(cl.getBoundingClientRect().width), h: Math.round(cl.getBoundingClientRect().height), svg: !!cl.querySelector('svg'), cls: cls(cl).slice(0, 50) } : null });
  }
  // --- empty states / toasts / banners ---
  q('[class*="empty"], [class*="no-data"], [class*="placeholder"]').forEach(e => { const t = txt(e); if (!t) return; add('empty', e); });
  q('[class*="toast"], [class*="banner"], [class*="callout"], [class*="notice"], [class*="alert"], [class*="warn"], [class*="hint"]').forEach(e => { const t = txt(e); if (!t || t.length > 200) return; add('banner', e, { lead: (t.match(new RegExp('^' + EMO.source, 'u')) || [''])[0] }); });

  // --- text nodes: emoji + contrast + secondary text ---
  const emoji = [], contrast = [], texts = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null); let n; const doneEl = new Set();
  while ((n = tw.nextNode())) {
    const raw = n.nodeValue; if (!raw || !raw.trim()) continue; const e = n.parentElement; if (!e || !vis(e)) continue;
    if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(e.tagName)) continue;
    const rr = document.createRange(); rr.selectNodeContents(n); const rc = rr.getBoundingClientRect(); if (rc.width < 1 || rc.height < 1) continue;
    if (rc.bottom < 0 || rc.right < 0 || rc.left > innerWidth) continue;
    const t = raw.replace(/\s+/g, ' ').trim(); const cs = getComputedStyle(e);
    if (EMO.test(t)) {
      const inBtn = e.closest('button, [role="button"], a.btn'); const inTitle = e.closest('h1,h2,h3,h4,summary,[class*="title"],[class*="heading"]'); const inNav = e.closest(NAVSEL);
      const inBanner = e.closest('[class*="toast"], [class*="banner"], [class*="callout"], [class*="notice"], [class*="hint"], [class*="warn"]');
      const full = inBtn ? txt(inBtn) : inTitle ? txt(inTitle) : txt(e);
      emoji.push({ where: inNav ? 'nav' : inBtn ? 'button' : inTitle ? 'title' : inBanner ? 'callout' : 'text', leading: new RegExp('^' + EMO.source, 'u').test(full), only: !full.replace(new RegExp(EMO.source + '\\uFE0F?', 'gu'), '').trim(), emo: (t.match(new RegExp(EMO.source, 'gu')) || []).join(''), text: full.slice(0, 70), sig: sig(inBtn || inTitle || e), path: path3(e) });
    }
    if (doneEl.has(e)) continue; doneEl.add(e);
    const fg0 = parse(cs.color); if (!fg0) continue; let op = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) op *= parseFloat(getComputedStyle(x).opacity);
    const B = bgOf(e); const fg = over(Object.assign({}, fg0, { a: fg0.a * op }), B.c); const cr = ratio(fg, B.c); const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight) || 400; const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    const isEmoOnly = !t.replace(new RegExp(EMO.source + '\\uFE0F?', 'gu'), '').trim();
    texts.push({ fs, fw, color: cs.color, cr: Math.round(cr * 100) / 100 });
    if (!isEmoOnly && !B.img && cr < (large ? 3 : 4.5) && !(e.closest('button') && e.closest('button').disabled)) contrast.push({ cr: Math.round(cr * 100) / 100, fs, fw, fg: hex(fg), bg: hex(B.c), op: Math.round(op * 100) / 100, text: t.slice(0, 50), sig: sig(e), path: path3(e), inl: (e.getAttribute('style') || '').slice(0, 120) });
  }
  // --- light surfaces in dark mode (leaks) / inline hex ---
  const leaks = []; const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  [...root.querySelectorAll('*')].forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.width < 24 || r.height < 14) return; const cs = getComputedStyle(e); const c = parse(cs.backgroundColor);
    if (dark && c && c.a > 0.6 && lum([c.r, c.g, c.b]) > 0.6 && !/^(IMG|CANVAS|SVG|INPUT)$/i.test(e.tagName)) leaks.push({ bg: hex(c), w: Math.round(r.width), h: Math.round(r.height), sig: sig(e), path: path3(e), inl: (e.getAttribute('style') || '').slice(0, 120), text: txt(e).slice(0, 40) }); });
  const overflow = document.documentElement.scrollWidth > innerWidth + 1;
  const th = {}; texts.forEach(t => { const k = t.fs + '/' + t.fw + '/' + t.color; th[k] = (th[k] || 0) + 1; });
  return { scen, layer: layerName, items, emoji, contrast, leaks, nText: texts.length, textHist: th, overflow, theme: document.documentElement.getAttribute('data-theme') };
}

module.exports = { startServer, newPage, boot, EXTRACT, REPO };
