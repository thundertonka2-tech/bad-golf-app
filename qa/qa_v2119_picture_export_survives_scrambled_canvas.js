// qa/qa_v2119_picture_export_survives_scrambled_canvas.js -- real Chromium, phone widths, light and dark.
// Tyler 11/30 11:39: "Still not sticking I am using the web version."  Traced in his Chrome: every export from a normal
// canvas came out undecodable there (OffscreenCanvas fine), so the app saved a broken picture. This reproduces that
// browser by scrambling HTMLCanvasElement export, then checks the picture that gets saved really decodes.
//   node qa/qa_v2119_picture_export_survives_scrambled_canvas.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const ROOT = path.dirname(FILE);
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
  const srv = http.createServer((q, s) => { try { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); } catch (e) { s.writeHead(500); s.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/' + path.basename(FILE);
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto(URL0); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      window.__A = { toasts: [] }; const _st = showToast; showToast = (m) => { window.__A.toasts.push(String(m)); try { _st(m); } catch (e) {} };
      window.__dec = u => new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(0); i.src = u; });
      const roster = [{ id: 'me1', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 5, uid: 'u-me', email: 'me@x.com' }];
      localStorage.removeItem('bg_my_av_pin'); localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify(roster)); invalidatePlayerRosterCache();
      _authUser = { id: 'u-me', email: 'me@x.com' }; getMeName = async () => 'Tyler OConnor'; bgMyAvSaveBehind = () => Promise.resolve({});   // the cloud half is qa_v2118's job
      await openEditProfile(); await new Promise(r => setTimeout(r, 400)); }, dark);
    // ---------- 0. a healthy browser: unchanged ----------
    let S = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#c00'; x.fillRect(0, 0, 96, 96); const u = await bgCanvasToJpegDataUrl(c, 0.7); return { same: u === c.toDataURL('image/jpeg', 0.7), w: await window.__dec(u) }; });
    ok(S.same && S.w === 96, '0 ' + tag + ' healthy browser: the export is the canvas\'s own, byte for byte', S);
    // ---------- scramble normal-canvas export, the way that browser does ----------
    await p.evaluate(() => { const scr = s => { const i = s.indexOf(',') + 1; const raw = atob(s.slice(i)); let o = raw.slice(0, 20); for (let k = 20; k < raw.length - 2; k++) o += String.fromCharCode((raw.charCodeAt(k) * 7 + 13) & 255); o += raw.slice(-2); return s.slice(0, i) + btoa(o); };
      const td = HTMLCanvasElement.prototype.toDataURL; HTMLCanvasElement.prototype.toDataURL = function () { return scr(td.apply(this, arguments)); };
      const tb = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (cb, t, q) { const u = this.toDataURL(t, q); fetch(u).then(r => r.blob()).then(cb); }; window.__tb = tb; });
    S = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').fillRect(0, 0, 96, 96); return { raw: await window.__dec(c.toDataURL('image/jpeg', 0.7)) }; });
    ok(S.raw === 0, '1 ' + tag + ' (fixture) a normal canvas export no longer decodes in this page', S);
    // ---------- A. pick a Bad Golf avatar ----------
    await p.evaluate(() => document.getElementById('edit-profile-avatar-pick').click()); await p.waitForFunction(() => { const i = document.querySelectorAll('#bg-avatar-pick-ov .bg-av-cell img')[4]; return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
    await p.evaluate(() => document.querySelectorAll('#bg-avatar-pick-ov .bg-av-cell')[4].click()); await p.waitForFunction(() => window.__A.toasts.length > 0, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
    S = await p.evaluate(async () => { const A = window.__A; const lv = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER)); const av = lv[0].avatar || ''; const pin = JSON.parse(localStorage.getItem('bg_my_av_pin') || 'null'); const ea = document.getElementById('edit-profile-avatar');
      const c = document.createElement('canvas'); c.width = c.height = 8; let px = null; if (av) { const i = new Image(); await new Promise(r => { i.onload = r; i.onerror = r; i.src = av; }); if (i.naturalWidth) { const x = c.getContext('2d'); x.drawImage(i, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let mn = 255, mx = 0; for (let k = 0; k < d.length; k += 4) { const l = (d[k] + d[k + 1] + d[k + 2]) / 3; mn = Math.min(mn, l); mx = Math.max(mx, l); } px = Math.round(mx - mn); } }
      return { toasts: A.toasts.slice(), w: av ? await window.__dec(av) : -1, pin: !!(pin && pin.av === av), preview: av ? ea.style.backgroundImage.indexOf(av.slice(-60)) >= 0 : false, contrast: px, ov: getComputedStyle(document.getElementById('bg-avatar-pick-ov')).display }; });
    ok(S.toasts[0] === 'Avatar set' && S.w === 96 && S.pin && S.preview && S.ov === 'none', 'A1 ' + tag + ' avatar picked in the scrambling browser: saved picture DECODES (96px), preview shows it, picker closed', S);
    ok(S.contrast != null && S.contrast > 20, 'A2 ' + tag + ' and it is a real picture, not a flat square', S.contrast);
    // ---------- B. a photo from the library ----------
    S = await p.evaluate(async () => { const A = window.__A; A.toasts.length = 0; const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#0a0'; x.fillRect(0, 0, 300, 200); x.fillStyle = '#fff'; x.fillRect(100, 50, 100, 100); const blob = await new Promise(r => window.__tb.call(c, r, 'image/png'));
      const before = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER))[0].avatar; await handleCrewPhoto({ target: { files: [blob], value: 'x' } }); const av = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER))[0].avatar; return { toast: A.toasts[0], changed: av !== before, w: await window.__dec(av) }; });
    ok(S.toast === 'Photo updated' && S.changed && S.w === 96, 'B1 ' + tag + ' photo chosen in the scrambling browser: saved picture decodes', S);
    // ---------- C. nothing usable at all: refuse, say why, save nothing ----------
    S = await p.evaluate(async () => { const A = window.__A; A.toasts.length = 0; const _oc = window.OffscreenCanvas; window.OffscreenCanvas = undefined; const before = localStorage.getItem(KEY_PLAYER_ROSTER), pinB = localStorage.getItem('bg_my_av_pin');
      const c = document.createElement('canvas'); c.width = 200; c.height = 200; c.getContext('2d').fillRect(0, 0, 200, 200); const blob = await new Promise(r => window.__tb.call(c, r, 'image/png'));
      await handleCrewPhoto({ target: { files: [blob], value: 'x' } }); const out = { toast: A.toasts[0], untouched: localStorage.getItem(KEY_PLAYER_ROSTER) === before && localStorage.getItem('bg_my_av_pin') === pinB };
      A.toasts.length = 0; document.getElementById('edit-profile-avatar-pick').click(); await new Promise(r => setTimeout(r, 900)); document.querySelectorAll('#bg-avatar-pick-ov .bg-av-cell')[6].click(); await new Promise(r => setTimeout(r, 1500));
      out.toast2 = A.toasts[0]; out.untouched2 = localStorage.getItem(KEY_PLAYER_ROSTER) === before; out.ov = getComputedStyle(document.getElementById('bg-avatar-pick-ov')).display; out.ring = document.querySelectorAll('#bg-avatar-pick-ov .bg-av-picked').length; window.OffscreenCanvas = _oc; return out; });
    ok(/blocking the picture/.test(S.toast || '') && S.untouched, 'C1 ' + tag + ' no working export at all (photo): told why, nothing saved', S);
    ok(/blocking the picture/.test(S.toast2 || '') && S.untouched2 && S.ov === 'flex' && S.ring === 0, 'C2 ' + tag + ' no working export at all (avatar): told why, nothing saved, picker stays open', S);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close(); srv.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
