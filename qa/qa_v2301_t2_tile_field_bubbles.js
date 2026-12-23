// qa/qa_v2301_t2_tile_field_bubbles.js -- Tyler 12/19: an event tile shows every player's bubble (not just my group),
// my group first, "+N" past the cap, and the tile never runs wider than the phone.
//   node qa/qa_v2301_t2_tile_field_bubbles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (cnd, name, d) => { n++; if (!cnd) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const W of [320, 390]) {
    const c = await b.newContext({ viewport: { width: W, height: 800 }, isMobile: true, deviceScaleFactor: 2 }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
    const p = await c.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(1500);
    const R = await p.evaluate(() => {
      document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
      const big = ['Brian Meldrum', 'Hoon Choi'].concat(Array.from({ length: 18 }, (_, i) => 'Player ' + (i + 1)));
      const small = ['Gregory Jackson', 'Steve Miller', 'Don Stokely', 'Brian Meldrum', 'Hoon Choi'];
      localStorage.setItem('golf:t2-field', JSON.stringify({ big: { at: Date.now(), names: big }, small: { at: Date.now(), names: small } }));
      try { _bgT2FieldMem = null; } catch (e) {}
      { const o = bgAvCircleHtml; bgAvCircleHtml = (q, ...r) => String(o(q, ...r)).replace(/^\s*<(\w+)/, '<$1 title="' + ((q && q.name) || '') + '"'); }   // v2335: no picture = the default golfer, not initials, so tag each bubble with its name
      const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;right:0;z-index:99999;background:#0f1720;padding:8px'; document.body.appendChild(host);
      const mk = (id, extra) => bgRoundTileHtml(Object.assign({ when: '2026-12-19', course: 'Buffalo Creek Golf Club', tname: 'Kerbo Group', type: 't', t2Id: id, gross: 82,
        others: [{ name: 'Brian', full: 'Brian Meldrum' }, { name: 'Hoon', full: 'Hoon Choi' }] }, extra || {}));
      host.innerHTML = mk('small') + mk('big') + mk('nocache');
      const tiles = host.querySelectorAll('.bg-rt');
      const info = Array.from(tiles).map(t => {
        const avs = t.querySelector('.bg-rt-avs'); const r = t.getBoundingClientRect();
        return { n: avs ? avs.querySelectorAll('.bg-rt-av').length : 0, more: avs && avs.querySelector('.bg-rt-av-more') ? avs.querySelector('.bg-rt-av-more').textContent : '',
          first: avs && avs.querySelector('.bg-rt-av') ? avs.querySelector('.bg-rt-av').getAttribute('aria-label') || avs.querySelector('.bg-rt-av').title || avs.querySelector('.bg-rt-av').textContent : '',
          right: r.right, avsRight: avs ? avs.getBoundingClientRect().right : 0, sw: t.scrollWidth, cw: t.clientWidth };
      });
      return { info, vw: window.innerWidth };
    });
    const [sm, bg, nc] = R.info;
    ok(sm.n === 5 && !sm.more, W + 'px: a 5-player event shows all 5 other bubbles', sm);
    ok(bg.n === 7 && bg.more === '+14', W + 'px: 20 others -> 6 bubbles and "+14"', bg);
    ok(/BM|Brian/i.test(String(bg.first)), W + 'px: my group comes first', bg.first);
    ok(R.info.every(t => t.right <= R.vw + 0.5 && t.avsRight <= R.vw + 0.5 && t.sw <= t.cw + 1), W + 'px: nothing runs off the screen', R);
    ok(nc.n >= 1, W + 'px: before the field loads the tile still shows my group', nc);
    if (W === 320) await p.screenshot({ path: '/tmp/v2301_tiles.png', clip: { x: 0, y: 0, width: 320, height: 330 } });
    await c.close();
  }
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
