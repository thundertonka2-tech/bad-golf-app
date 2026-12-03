// qa/qa_v2165_header_me.js -- Tyler 12/2 picked option C: Home header = outline envelope + my player bubble;
// the bubble opens My clubs / My shots / Profile.   node qa/qa_v2165_header_me.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '') + (process.env.QA_DESK ? ' desk' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 760 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); getMeName = async () => 'Tyler OConnor'; try { switchTab('home'); } catch (e) {} window.__nav = []; const _sw = switchTab; switchTab = function (t) { window.__nav.push(t); return _sw.apply(this, arguments); }; }, dark);
    await p.evaluate(() => bgPaintMeBtn()); await p.waitForTimeout(150);
    const H = await p.evaluate(() => { const me = document.getElementById('bg-me-btn'), mail = document.getElementById('bg-inbox-btn'); const r = me.getBoundingClientRect(), mr = mail.getBoundingClientRect();
      // v2183 Tyler 12/03 home logo: ON PURPOSE -- #bg-me-btn is a settings gear now (no photo / initials bubble, #bg-me-av gone)
      return { bag: !!document.getElementById('bg-bag-btn'), ball: !!document.getElementById('bg-ball-btn'), ini: document.getElementById('bg-me-av') ? document.getElementById('bg-me-av').textContent : null, gear: !!me.querySelector('use[href="#bn2-gear"]'), vis: r.width >= 40 && r.right <= innerWidth,
        order: mr.left < r.left, sameRow: r.top >= mr.bottom - 2 || Math.abs((mr.top + mr.height / 2) - (r.top + r.height / 2)) < 4, /* v2182 Tyler 12/03 home card B: [envelope] [logo] on one line, the bubble under the logo */ line: !!mail.querySelector('svg.bg-hdr-line') }; });
    ok(!H.bag && !H.ball, tag + ' bag and ball buttons are gone', H);
    ok(H.ini === null && H.gear && H.vis, tag + ' the Me menu button is the gear (no photo / initials bubble since v2183) and fits', H);
    ok(H.order && H.sameRow && H.line, tag + ' outline envelope first, gear after it on the same row', H);
    await p.locator('#home-hcp-card').screenshot({ path: SHOT + '/v2165_hdr_' + W + (dark ? '_dark' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png' }).catch(() => {});
    await p.click('#bg-me-btn'); await p.waitForTimeout(150);
    const M = await p.evaluate(() => { const m = document.querySelector('.bg-me-menu'); if (!m) return null; const r = m.getBoundingClientRect();
      return { items: [...m.querySelectorAll('button')].map(x => x.textContent.trim()), inside: r.left >= 0 && r.right <= innerWidth, exp: document.getElementById('bg-me-btn').getAttribute('aria-expanded'), icons: m.querySelectorAll('svg use').length }; });
    ok(M && M.items.join('|') === 'My clubs|My shots|Profile' && M.icons === 3 && M.inside && M.exp === 'true', tag + ' menu: My clubs, My shots, Profile, on screen', M);
    await p.screenshot({ path: SHOT + '/v2165_menu_' + W + (dark ? '_dark' : '') + (process.env.QA_DESK ? '_desk' : '') + '.png', clip: { x: 0, y: 0, width: W, height: 300 } });
    await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    ok(await p.evaluate(() => !document.querySelector('.bg-me-menu') && document.getElementById('bg-me-btn').getAttribute('aria-expanded') === 'false'), tag + ' Escape closes it');
    for (const [lbl, want] of [['My clubs', 'clubs'], ['My shots', 'profile'], ['Profile', 'profile']]) {
      await p.evaluate(() => { window.__nav = []; try { switchTab('home'); } catch (e) {} window.__nav = []; });
      await p.waitForTimeout(1200); await p.click('#bg-me-btn'); await p.waitForTimeout(150);
      await p.waitForTimeout(1200); await p.locator('.bg-me-menu button', { hasText: lbl }).click(); await p.waitForTimeout(150);
      const nav = await p.evaluate(() => window.__nav.slice());
      ok(nav[0] === want && !(await p.evaluate(() => !!document.querySelector('.bg-me-menu'))), tag + ' ' + lbl + ' opens ' + want + ' and closes the menu', nav);
    }
    await p.evaluate(() => { try { switchTab('home'); } catch (e) {} });
    await p.waitForTimeout(1200); await p.click('#bg-me-btn'); await p.waitForTimeout(150); await p.mouse.click(10, 600); await p.waitForTimeout(80);
    ok(await p.evaluate(() => !document.querySelector('.bg-me-menu')), tag + ' tapping away closes it');
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2165 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
