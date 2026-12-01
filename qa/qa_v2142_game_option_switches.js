// qa/qa_v2142_game_option_switches.js -- Tyler 12/01: "make these radio on/off buttons" (game option rows).
//   node qa/qa_v2142_game_option_switches.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const ids = ['potofgold-carry', 'potofgold-bonus', 'high-low-birdie', 'birdiePool-need-birdie'];
      const host = document.createElement('div'); host.id = 'qa-host'; host.style.cssText = 'padding:12px;background:var(--bg)';
      ids.forEach(id => { const lab = document.getElementById(id).closest('label'); host.appendChild(lab); });
      document.body.innerHTML = ''; document.body.appendChild(host);
      const read = () => ids.map(id => { const lab = document.getElementById(id).closest('label'); const r = lab.getBoundingClientRect();
        const tr = getComputedStyle(lab, '::before'), kn = getComputedStyle(lab, '::after');
        const trR = r.right - parseFloat(tr.right), trL = trR - parseFloat(tr.width);
        const knR = r.right - parseFloat(kn.right), knL = knR - parseFloat(kn.width);
        const txt = lab.querySelector('.name, span'); const tR = txt.getBoundingClientRect().right; const tL = txt.getBoundingClientRect().left;
        return { id, ck: document.getElementById(id).checked, track: tr.content !== 'none' && parseFloat(tr.width) === 44, trBg: tr.backgroundColor, knIn: knL >= trL - 0.5 && knR <= trR + 0.5, knRight: Math.round(knR - trL), textClear: tR <= trL - 4, leftAligned: tL - r.left <= 18, border: getComputedStyle(lab).borderTopColor }; });
      const off = read(); ids.forEach(id => document.getElementById(id).closest('label').click()); await new Promise(r => setTimeout(r, 300)); const on = read();
      return { off, on, over: document.documentElement.scrollWidth > innerWidth + 1 };
    }, dark);
    ok(R.off.every(x => !x.ck && x.track && x.knIn && x.textClear && x.leftAligned), 'A1 ' + tag + ' each option is a row with an off switch on the right, text clear of it', R.off);
    ok(R.on.every(x => x.ck && x.knIn && x.textClear), 'A2 ' + tag + ' tapping the row turns it on; the knob stays inside the switch', R.on);
    ok(R.on.every((x, i) => x.knRight > R.off[i].knRight && x.trBg !== R.off[i].trBg && x.border === R.off[i].border), 'A3 ' + tag + ' on = knob slides right and the switch fills blue; the row itself does not change colour', { off: R.off, on: R.on });
    ok(!R.over, 'A4 ' + tag + ' nothing runs sideways');
    if (W === 390) { await p.locator('#qa-host').screenshot({ path: '/tmp/v2142.png' }); }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
