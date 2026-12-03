// qa/qa_v2184_strip_native.js -- the iOS/Android copy of the app ships without JS comments or
// indentation (capacitor:copy:after hook). Checks the hook output boots and behaves.
//   node qa/qa_v2184_strip_native.js [www/index.html]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), cp = require('child_process'), os = require('os');
(async () => {
  const SRC = path.resolve(process.argv[2] || 'www/index.html');
  const ROOT = path.resolve(__dirname, '..'); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
  // 1. run the real hook against a scratch native project
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bgstrip-'));
  const pub = path.join(tmp, 'ios/App/App/public'); fs.mkdirSync(pub, { recursive: true });
  fs.copyFileSync(SRC, path.join(pub, 'index.html'));
  const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts/strip_native_copy.mjs')], { env: Object.assign({}, process.env, { CAPACITOR_PLATFORM_NAME: 'ios', CAPACITOR_ROOT_DIR: tmp }), encoding: 'utf8' });
  ok(r.status === 0, 'hook exits 0', r.stderr);
  const a = fs.readFileSync(SRC, 'utf8'), b = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
  ok(b.length < a.length * 0.8, 'shipped copy is at least 20% smaller', [a.length, b.length]);
  ok(/<!--BGVER=v[\d.]+-->/.test(b) && (a.match(/BG_BUILD = '[^']+'/) || [])[0] === (b.match(/BG_BUILD = '[^']+'/) || [])[0], 'BGVER + BG_BUILD kept');
  ok(a.slice(0, a.indexOf('<script>')) === b.slice(0, b.indexOf('<script>')), 'head (native bridge scripts) untouched');
  // 2. fail open: a non-app file is left exactly as it was
  fs.writeFileSync(path.join(pub, 'index.html'), '<html>tiny</html>');
  const r2 = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts/strip_native_copy.mjs')], { env: Object.assign({}, process.env, { CAPACITOR_PLATFORM_NAME: 'ios', CAPACITOR_ROOT_DIR: tmp }), encoding: 'utf8' });
  ok(r2.status === 0 && fs.readFileSync(path.join(pub, 'index.html'), 'utf8') === '<html>tiny</html>', 'fails open on a bad input (exit 0, file unchanged)');
  // 3. the stripped copy boots (placed beside www/ so lib/ and assets/ resolve)
  const test = path.join(path.dirname(SRC), '_qa_stripped.html'); fs.writeFileSync(test, b);
  const br = await chromium.launch();
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await br.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, x => x.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.goto('file://' + test); await p.waitForTimeout(2300);
    const R = await p.evaluate(`(() => { if (${dark}) document.documentElement.setAttribute('data-theme','dark');
      let tabs = 0; for (const t of ['home','rounds','friends','badges','home']) { try { switchTab(t); tabs++; } catch (e) {} }
      return { build: typeof BG_BUILD !== 'undefined' && BG_BUILD, tabs, games: typeof bgGameIconImg === 'function' && /<img/.test(bgGameIconImg('skins', 24)), home: !!document.querySelector('#panel-home .card, #panel-home') }; })()`);
    ok(R.build && R.tabs === 5 && R.games && R.home, W + (dark ? ' dark' : '') + ': boots, switches tabs, renders', R);
    ok(errs.length === 0, W + (dark ? ' dark' : '') + ': no page errors', errs);
    await ctx.close();
  }
  await br.close(); fs.unlinkSync(test); fs.rmSync(tmp, { recursive: true, force: true });
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2184_strip_native ' + (n - fails.length) + '/' + n);
  fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})();
