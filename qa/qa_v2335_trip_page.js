// opens the app with a stubbed database; returns {browser,page,errs}
const { chromium } = require('playwright'), path = require('path');
module.exports = async (file, o) => { o = o || {};
  const browser = await chromium.launch(); const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, colorScheme: 'dark', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
  await c.route(/^https?:/, r => (o.url && r.request().url().startsWith(o.url)) ? r.continue() : r.abort()); const page = await c.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(o.url ? o.url + '/app.html' : 'file://' + path.resolve(file)); await page.waitForTimeout(2500);
  await page.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
    window.__ops = []; window.__toasts = []; window.__fail = null; window.__delay = 0; window.__rpc = {}; let seq = 0;
    window.showToast = m => { __toasts.push(String(m)); }; window.uiConfirm = async (m, o) => { __ops.push(['confirm', m, o && o.title]); return window.__yes !== false; };
    window.__db = {};
    const mk = t => { const st = { t, op: 'select', vals: null, f: [], single: false };
      const o = { select: () => o, order: () => o, limit: () => o, is: () => o, eq: (k, v) => { st.f.push([k, [v]]); return o; }, in: (k, v) => { st.f.push([k, v]); return o; }, single: () => { st.single = true; return o; }, insert: v => { st.op = 'insert'; st.vals = v; return o; }, upsert: v => { st.op = 'upsert'; st.vals = v; return o; }, update: v => { st.op = 'update'; st.vals = v; return o; }, delete: () => { st.op = 'delete'; return o; },
        then: (r, j) => new Promise(z => setTimeout(z, st.op === 'select' ? 0 : window.__delay)).then(() => run(st)).then(r, j) }; return o; };
    const cl = x => JSON.parse(JSON.stringify(x === undefined ? null : x));
    const run = st => { const tb = __db[st.t] = __db[st.t] || [], match = x => st.f.every(([k, v]) => v.map(String).indexOf(String(x[k])) >= 0);
      if (st.op !== 'select') { __ops.push([st.op, st.t, cl(st.vals), cl(st.f)]); if (window.__fail && window.__fail(st.op, st.t, st.vals)) return { data: null, error: { message: 'stub fail' } }; }
      if (st.op === 'insert' || st.op === 'upsert') { const a = (Array.isArray(st.vals) ? st.vals : [st.vals]).map(v => Object.assign({ id: 'N' + (++seq), created_at: new Date(Date.now() + seq).toISOString() }, st.t === 'trips' ? { deleted: false, admins: [] } : {}, cl(v))); a.forEach(x => tb.push(x)); return { data: cl(st.single ? a[0] : a), error: null }; }
      if (st.op === 'update') { const h = tb.filter(match); h.forEach(x => Object.assign(x, cl(st.vals))); return { data: h.map(x => ({ id: x.id })), error: null }; }
      if (st.op === 'delete') { const h = tb.filter(match); __db[st.t] = tb.filter(x => !match(x)); return { data: h.map(x => ({ id: x.id })), error: null }; }
      const rows = cl(tb.filter(match)); return { data: st.single ? rows[0] : rows, error: null }; };
    supa = { from: mk, rpc: async (n, a) => { __ops.push(['rpc', n, cl(a)]); if (window.__rpc[n]) return window.__rpc[n](a); return { data: 0, error: null }; }, storage: { from: () => ({ remove: async () => ({}), upload: async () => ({}) }) } }; supaReady = true;
    window.__as = async uid => { _authUser = uid ? { id: uid } : null; BG_TRIPS.list = null; BG_TRIPS.at = 0; await bgTxLoad(true); };
    window.__txt = () => { const o = document.getElementById('bgtrip-ov'); return o && o.style.display !== 'none' ? o.innerText.replace(/\s+/g, ' ') : ''; };
  });
  return { browser, page, errs }; };
