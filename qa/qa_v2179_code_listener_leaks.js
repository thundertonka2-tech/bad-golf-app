// qa/qa_v2179_code_listener_leaks.js -- v2179 overnight code review: repainting a screen must not pile up listeners or
// timers on long-lived targets (window, document, body, the panels) -- 30 repaints of Score / Board / game tiles /
// Home / Rounds and 30 tab switches each; any target whose listener count or live-interval count grows with the
// repaint count is reported (a leak that grows over an 18-hole round).
//   node qa/qa_v2179_code_listener_leaks.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const zsrc = fs.readFileSync(path.join(__dirname, 'qa_v2177_zero_dollar.js'), 'utf8');
  const LIBSRC = zsrc.slice(zsrc.indexOf('const LIB = () => {') + 'const LIB = '.length, zsrc.indexOf('\n  const ctx = await')).trim().replace(/;$/, '');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  await ctx.addInitScript(() => {
    const live = new Map(); window.__lst = live; let ivs = new Set(); window.__ivs = ivs;
    const key = t => t === window ? 'window' : t === document ? 'document' : (t === document.body ? 'body' : (t && t.id ? '#' + t.id : null));
    const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener = function (type, fn, o) { try { const k = key(this); if (k) { const s = k + ':' + type; live.set(s, (live.get(s) || 0) + 1); } } catch (e) {} return add.call(this, type, fn, o); };
    EventTarget.prototype.removeEventListener = function (type, fn, o) { try { const k = key(this); if (k) { const s = k + ':' + type; live.set(s, (live.get(s) || 0) - 1); } } catch (e) {} return rem.call(this, type, fn, o); };
    const si = window.setInterval, ci = window.clearInterval;
    window.setInterval = function (f, ms) { const id = si.apply(this, arguments); ivs.add(id); return id; };
    window.clearInterval = function (id) { ivs.delete(id); return ci.apply(this, arguments); };
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2600); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate('window.__LIB = (' + LIBSRC + ')();');
  const R = await p.evaluate(async () => {
    const W = ms => new Promise(r => setTimeout(r, ms));
    const { mk, cat } = window.__LIB; const g = mk(); Object.keys(cat).filter(k => k !== 'scramble').forEach(k => { g.games[k] = JSON.parse(JSON.stringify(cat[k][0])); });
    saveGame = async () => true; gpsResolveMyId = () => 'T'; state.game = g; state.currentHole = 12; state.viewOnlyMode = false;
    const snap = () => ({ l: Object.fromEntries(window.__lst), iv: window.__ivs.size });
    const steps = {
      score: () => { switchTab('score'); renderScoreEntry(); },
      board: () => { switchTab('board'); renderBoard(); },
      tiles: () => { bgGtPaint(true); },
      tabs: () => { ['home', 'rounds', 'crew', 'stats', 'tourneys', 'profile'].forEach(t => { try { switchTab(t); } catch (e) {} }); state.game = g; },
    };
    const res = {};
    for (const [name, fn] of Object.entries(steps)) {
      for (let i = 0; i < 3; i++) { try { fn(); } catch (e) {} await W(120); }   // warm up (first-paint wiring is fine)
      const a = snap();
      for (let i = 0; i < 30; i++) { try { fn(); } catch (e) {} await W(60); }
      await W(400); const z = snap();
      const grew = Object.keys(z.l).filter(k => (z.l[k] || 0) - (a.l[k] || 0) >= 10).map(k => k + ' +' + ((z.l[k] || 0) - (a.l[k] || 0)));
      res[name] = { grew, iv: z.iv - a.iv };
    }
    return res;
  });
  for (const k of Object.keys(R)) {
    ok(!R[k].grew.length, k + ': no listener pile-up on window/document/body/#ids over 30 repaints', R[k].grew);
    ok(R[k].iv < 5, k + ': no setInterval pile-up over 30 repaints', R[k].iv);
  }
  ok(!errs.length, 'no page errors', errs);
  console.log(JSON.stringify(R));
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_code_listener_leaks ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
