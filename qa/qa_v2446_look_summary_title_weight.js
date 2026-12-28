// qa/qa_v2446_look_summary_title_weight.js -- v2446 look (Tyler 12/28): the round summary sheet's title has the same weight as the
// other sheet titles (17 / 700, the v2263 header pattern). It was 800.
//   T1  the summary sheet title is 17 px / 700, in the light and the dark look, at 390 and 320
//   T2  it matches a reference sheet title measured on the same page (Roster clean-up's h2)
//   T3  the title is left of the X, on one sheet no wider than the phone; the course name is still the title
//   node qa/qa_v2446_look_summary_title_weight.js golf-app.html [--shots=dir]        (fake Supabase, nothing live)
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'); const L = require('./look_lib.js');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const { srv, base } = await L.startServer(FILE);
  const b = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  try {
    for (const m of [{ w: 390, dark: false }, { w: 390, dark: true }, { w: 320, dark: false }]) {
      const tag = m.w + (m.dark ? ' dark: ' : ' light: '); const p = await L.newPage(b, base, { width: m.w, height: 844, dark: m.dark }); await L.boot(p, base);
      const ref = await p.evaluate(`(async () => { const W8 = ms => new Promise(r => setTimeout(r, ms)); switchTab('crew'); await W8(700); try { openRosterCleanup(); } catch (e) {} await W8(900);
        const h = document.querySelector('#cleanup-modal.show h2'); const cs = h ? getComputedStyle(h) : null; const r = cs ? { fs: parseFloat(cs.fontSize), fw: parseInt(cs.fontWeight, 10) } : null;
        document.querySelectorAll('.modal-overlay.show').forEach(x => x.classList.remove('show')); return r; })()`);
      ok(!!ref && ref.fw === 700 && ref.fs === 17, tag + 'reference sheet title is 17 / 700', ref);
      const t = await p.evaluate(`(async () => { const W8 = ms => new Promise(r => setTimeout(r, ms)); switchTab('rounds'); await W8(600); await openRoundBetsSheet('FIN1QA', 'Buffalo Creek Golf Club'); await W8(1500);
        const h = document.querySelector('.modal-overlay.show h2.bg-rbh-c'); if (!h) return null; const cs = getComputedStyle(h), box = h.closest('.modal'), x = box.querySelector('.bg-shx, button[aria-label="Close"]');
        const rg = document.createRange(); rg.selectNodeContents(h); const tr = rg.getBoundingClientRect(), xr = x ? x.getBoundingClientRect() : null;
        return { fs: parseFloat(cs.fontSize), fw: parseInt(cs.fontWeight, 10), text: h.textContent, right: tr.right, x: xr ? xr.left : null, wide: document.documentElement.scrollWidth - innerWidth, boxWide: box.scrollWidth - box.clientWidth }; })()`);
      ok(!!t, tag + 'the summary sheet opens with its title');
      if (t) { ok(t.fs === 17 && t.fw === 700, tag + 'T1 the summary sheet title is 17 / 700', [t.fs, t.fw]); ok(!!ref && t.fw === ref.fw && t.fs === ref.fs, tag + 'T2 same size and weight as the reference sheet title', { summary: [t.fs, t.fw], ref });
        ok(t.text === 'Buffalo Creek Golf Club', tag + 'T3 the course name is still the title', t.text); ok(t.x === null || t.right <= t.x + 1, tag + 'T3 the title stays left of the X', t); ok(t.wide <= 1 && t.boxWide <= 1, tag + 'T3 nothing is wider than the phone', t);
        if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'look02_summary_title_' + m.w + (m.dark ? '_dark' : '') + '.png') }); }
      ok(!p.__errs.length, tag + 'no page errors', p.__errs.slice(0, 3)); await p.context().close();
    }
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_look_summary_title_weight on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_look_summary_title_weight on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
