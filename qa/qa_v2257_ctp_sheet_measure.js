// qa/qa_v2257_ctp_sheet_measure.js -- Tyler 12/11: "make sure they have the measure button available as well. Users love
// this tool." The Who was closest? sheet's distance row: the camera Measure button (native app with AR) fills the boxes
// and records via:'ar'; no button on the web / a phone without AR; a metric phone gets the meters box.
//   node qa/qa_v2257_ctp_sheet_measure.js golf-app.html [shotsPrefix]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures_v2253_bunker86.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const tag = W + 'px';
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 3 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const open = async (native, metric) => p.evaluate(async (o) => {
      if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
      window.Capacitor = o.native ? { isNativePlatform: () => true, Plugins: { BGMeasure: { isAvailable: async () => ({ available: true }), measure: async () => ({ ft: 9, in: 6, inches: 114 }) } } } : undefined;
      _bgMeasureOk = null; bgUnitsMetric = () => !!o.metric;
      const g = JSON.parse(JSON.stringify(o.G)); g.code = 'MQ' + Math.floor(Math.random() * 1e6); g.ctpData = {}; delete g.groupGames;
      saveGame = async () => true; state.game = g; state.currentHole = 8; state.viewOnlyMode = false;
      document.querySelectorAll('#bg-ctp-sheet').forEach(x => x.remove());
      window.__r = bgCtpSheetOpen(8);
      await new Promise(r => setTimeout(r, 150));
      document.querySelectorAll('#bg-ctp-sheet .bg-ctp-p')[1].click();
      await new Promise(r => setTimeout(r, 150));
      const box = document.querySelector('#bg-ctp-sheet');
      const mb = box.querySelector('.bg-measure-btn');
      return { btn: !!mb, label: mb ? mb.textContent : '', m: !!box.querySelector('#bg-ctp-ft[data-unit="m"]'), inBox: !!box.querySelector('#bg-ctp-in'), over: document.documentElement.scrollWidth > innerWidth,
        rowFits: (function () { const r = box.querySelector('.bg-ctp-dist').getBoundingClientRect(), m = box.querySelector('.modal').getBoundingClientRect(); return r.right <= m.right + 1; })() };
    }, { G, native, metric, dark });
    // native iPhone app with AR
    const A = await open(true, false);
    ok(A.btn && /Measure/.test(A.label) && A.inBox && A.rowFits && !A.over, tag + ': iPhone app: Measure button beside the ft / in boxes, fits', A);
    if (SH) await p.locator('#bg-ctp-sheet .modal').screenshot({ path: SH + '_measure_' + W + (dark ? '_dark' : '') + '.png' });
    await p.locator('#bg-ctp-sheet .bg-measure-btn').tap(); await p.waitForTimeout(300);
    const A2 = await p.evaluate(() => ({ ft: document.getElementById('bg-ctp-ft').value, in: document.getElementById('bg-ctp-in').value }));
    ok(A2.ft === '9' && A2.in === '6', tag + ': Measure fills 9 ft 6 in', A2);
    await p.locator('#bg-ctp-save').tap(); await p.waitForTimeout(300);
    const A3 = await p.evaluate(() => state.game.ctpData[8]);
    ok(A3 && A3.pid === 't2p1-1797015294758-ze9s' && A3.ft === 9 && A3.in === 6 && A3.via === 'ar', tag + ': saved as Kevin 9\' 6" measured with the camera', A3);
    // web / no AR: no button, typed distance saved as manual
    const B = await open(false, false);
    ok(!B.btn && B.inBox, tag + ': web: no Measure button, the boxes are there', B);
    await p.fill('#bg-ctp-ft', '15'); await p.fill('#bg-ctp-in', '14'); await p.locator('#bg-ctp-save').tap(); await p.waitForTimeout(300);
    const B2 = await p.evaluate(() => state.game.ctpData[8]);
    ok(B2 && B2.ft === 16 && B2.in === 2 && B2.via === 'manual', tag + ': typed 15 ft 14 in saves as 16\' 2" (manual)', B2);
    // metric phone
    const C = await open(true, true);
    ok(C.m && !C.inBox && C.btn, tag + ': metric phone: one meters box, Measure still there', C);
    await p.fill('#bg-ctp-ft', '3.00'); await p.locator('#bg-ctp-save').tap(); await p.waitForTimeout(300);
    const C2 = await p.evaluate(() => state.game.ctpData[8]);
    ok(C2 && C2.ft === 9 && C2.in === 10, tag + ': 3.00 m saves as 9\' 10"', C2);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2257_ctp_sheet_measure on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2257_ctp_sheet_measure on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
