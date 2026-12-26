// qa_v2263_tap_targets_44.js -- v2263 (tourney) 13: 44px tap targets on the tournament and league cards -- "Make link",
// "Collapse" on the tournament card, "Collapse" on the league card, and the league card's close arrow (were 36 / 36 /
// 36 / 30px). Nothing else on the cards moves, and both still work.
//   node qa_v2263_tap_targets_44.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_tap_targets_44');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    const t = await o.p.evaluate(`(async () => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); switchTab('tourneys'); await wait(2500); { const r0 = document.querySelector('#t2-list .t2-collapsed-row'); if (r0) { r0.click(); await wait(1500); } }
      const sz = b => b ? { w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) } : null; const out = {};
      out.make = sz(document.querySelector('#t2-list .t2wl-make')); out.col = sz(document.querySelector('#t2-list .t2-collapse-row'));
      const hd = document.querySelector('#t2-list .t2-row.bg-t2x-hd'); out.hdH = hd ? Math.round(hd.getBoundingClientRect().height) : 0;
      out.over = document.documentElement.scrollWidth - innerWidth; const c = document.querySelector('#t2-list .t2-collapse-row'); if (c) c.scrollIntoView({ block: 'center' }); return out; })()`);
    T.ok(!!t.make && t.make.h >= 44, tag + ': "Make link" is 44px tall', t.make);
    T.ok(!!t.col && t.col.h >= 44, tag + ': "Collapse" on the tournament card is 44px tall', t.col);
    T.ok(t.over <= 0, tag + ': Tournaments tab: nothing sideways', t.over);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT.replace(/(\.jpe?g)$/i, '_tourney$1'), type: 'jpeg', quality: 85 });
    const tc = await o.p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); const n0 = document.querySelectorAll('#t2-list .t2-collapse-row').length; document.querySelector('#t2-list .t2-collapse-row').click(); await wait(900); return { n0, n1: document.querySelectorAll('#t2-list .t2-collapse-row').length }; });
    T.ok(tc.n1 === tc.n0 - 1, tag + ': Collapse still folds the tournament card', tc);
    const g = await o.p.evaluate(`(async () => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); switchTab('league'); await wait(2500); const row = document.querySelector('.lg-collapsed-row'); if (row) { row.click(); await wait(2500); }
      const sz = b => b ? { w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height), x: Math.round(b.getBoundingClientRect().x), r: Math.round(b.getBoundingClientRect().right), y: Math.round(b.getBoundingClientRect().y) } : null; const out = {};
      const shut = document.querySelector('.lg-row-shut'); out.shut = sz(shut); out.col = sz(document.querySelector('.lg-row-collapse')); const hd = document.querySelector('.lg-row.bg-t2x-hd'); out.hd = sz(hd);
      const ico = shut ? shut.querySelector('svg') : null; out.ico = sz(ico); if (shut && hd) { const keep = shut.style.cssText; shut.style.cssText = 'width:30px;height:30px;margin:-4px -4px 0 0'; out.hdOld = sz(hd); shut.style.cssText = keep; } out.over = document.documentElement.scrollWidth - innerWidth; out.vw = innerWidth; return out; })()`);
    T.ok(!!g.shut && g.shut.w >= 44 && g.shut.h >= 44, tag + ': the league card\'s close arrow is a 44 x 44 tap target', g.shut);
    T.ok(!!g.ico && g.ico.w <= 20, tag + ': the arrow itself keeps its small look', g.ico);
    T.ok(!!g.col && g.col.h >= 44, tag + ': "Collapse" on the league card is 44px tall', g.col);
    T.ok(!!g.hd && !!g.hdOld && g.hd.h === g.hdOld.h && g.hd.w === g.hdOld.w && !!g.shut && g.shut.r <= g.vw, tag + ': the league header tile is the same size as with the old 30px arrow, and the arrow stays on screen', [g.hd, g.hdOld, g.shut]);
    T.ok(g.over <= 0, tag + ': Leagues tab: nothing sideways', g.over);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT.replace(/(\.jpe?g)$/i, '_league$1'), type: 'jpeg', quality: 85 });
    // the arrow still closes the card (tap near its edge, outside the old 30px box)
    await o.p.touchscreen.tap(g.shut.x + 4, g.shut.y + g.shut.h - 4); await o.p.waitForTimeout(3000);
    const shutOk = await o.p.evaluate(() => ({ open: document.querySelectorAll('.lg-row-shut').length, rows: document.querySelectorAll('.lg-collapsed-row').length }));
    T.ok(shutOk.open === 0 && shutOk.rows >= 1, tag + ': tapping the edge of the arrow\'s tap area closes the league card', shutOk);
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
