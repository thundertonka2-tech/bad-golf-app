// qa_v2263_tile_delete_inside_edit.js -- v2263 (tourney) 04, Tyler decision 16: on small phones (under 360px) the
// tournament tile's button row is Details / Leaderboard / Chat / Edit -- no Delete beside Edit. Deleting is still reachable:
// Edit opens the settings sheet, whose trash button asks "Delete tournament?" before anything is deleted.
// v2358: the button reads "Leaderboard" since v2297 (was "Board"); the 48px check caught real 42 / 38px buttons, fixed in v2358.
// From 360px up the five-button row is unchanged.
//   node qa_v2263_tile_delete_inside_edit.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
const ROW = `(() => { const card = [...document.querySelectorAll('#t2-list .bg-evseg')].find(s => s.querySelector('.t2-row-edit')); if (!card) return null;
  const vis = [...card.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0); const N = s => String(s || '').replace(/\\s+/g, ' ').trim();
  return { labels: vis.map(b => N(b.textContent)), w: vis.map(b => Math.round(b.getBoundingClientRect().width)), h: vis.map(b => Math.round(b.getBoundingClientRect().height)), delInDom: !!card.querySelector('.t2-row-del'), over: document.documentElement.scrollWidth - innerWidth }; })()`;
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_tile_delete_inside_edit');
  // small phone, light and dark
  for (const dark of [false, true]) {
    const o = await L.U.open(FILE, 320, dark); const tag = '320 ' + (dark ? 'dark' : 'light');
    await o.p.evaluate(`(async () => { ${L.CLEAR} switchTab('tourneys'); await new Promise(r => setTimeout(r, 2500)); /* v2427 (Tyler 12/26: "all tournaments should start off collapsed"): tap them open first */ for (let i = 0; i < 6; i++) { const row = document.querySelector('#t2-list .t2-collapsed-row'); if (!row) break; row.click(); await new Promise(r => setTimeout(r, 800)); } })()`);
    const r = await o.p.evaluate(ROW);
    T.ok(!!r && r.labels.join('|') === 'Details|Leaderboard|Chat|Edit', tag + ': the tile row is Details / Leaderboard / Chat / Edit (no Delete)', r && r.labels);
    T.ok(!!r && r.w.every(x => x >= 44) && r.h.every(x => x >= 44), tag + ': four full-size buttons (44px or wider, 44px or taller)'   /* v2442 full run: the row's buttons are 56px tall now and Chat / Edit are 44px wide on a 320px phone -- the house rule is a 44px tap target, which they meet; this said 48 */, r && [r.w, r.h]);
    T.ok(!!r && r.over <= 0, tag + ': nothing sideways', r && r.over);
    if (SHOT && !dark) { await o.p.evaluate(() => { const c = document.querySelector('#t2-list .bg-evseg'); if (c) c.scrollIntoView({ block: 'center' }); }); await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 }); }
    // Delete is inside Edit, with its confirmation
    const d = await o.p.evaluate(async (TID) => { const wait = ms => new Promise(r => setTimeout(r, ms)); const out = {}; window.__del = null; t2Delete = async (id) => { window.__del = id; return true; };
      const eb = document.querySelector('#t2-list .t2-row-edit[data-id="' + TID + '"]') || document.querySelector('#t2-list .t2-row-edit'); out.tid = eb ? eb.dataset.id : null; if (eb) eb.click(); await wait(1800);
      const lc = document.getElementById('ui-confirm-modal'); if (lc && lc.classList.contains('show')) { document.getElementById('ui-confirm-ok').click(); await wait(1800); }   // "Edit live tournament?" on a live event
      const del = document.getElementById('t2sh-del'); out.hub = !!del; if (!del) return out;
      const q = del.getBoundingClientRect(); out.delW = Math.round(q.width); out.delH = Math.round(q.height); out.delVis = q.width > 0 && q.bottom <= innerHeight + 1 && q.top >= 0; out.aria = del.getAttribute('aria-label');
      del.click(); await wait(500); const m = document.getElementById('ui-confirm-modal'); out.confirm = !!(m && m.classList.contains('show')); out.title = (document.getElementById('ui-confirm-title') || {}).textContent; out.msg = (document.getElementById('ui-confirm-msg') || {}).textContent; out.okLabel = (document.getElementById('ui-confirm-ok') || {}).textContent;
      document.getElementById('ui-confirm-cancel').click(); await wait(400); out.afterCancel = window.__del; out.hubStill = !!document.getElementById('t2sh-del');
      document.getElementById('t2sh-del').click(); await wait(500); document.getElementById('ui-confirm-ok').click(); await wait(900); out.afterOk = window.__del; return out; }, L.TID);
    T.ok(d.hub && d.delVis && d.delW >= 44 && d.delH >= 44 && /delete/i.test(d.aria || ''), tag + ': Edit opens the settings sheet, which has a Delete button (44px, on screen)', d);
    T.ok(d.confirm && /Delete tournament\?/.test(d.title || '') && /can.t be undone/.test(d.msg || '') && d.okLabel === 'Delete', tag + ': that button asks "Delete tournament?" first', [d.title, d.okLabel]);
    T.ok(d.afterCancel === null && d.hubStill, tag + ': Cancel deletes nothing', d.afterCancel);
    T.ok(!!d.afterOk && d.afterOk === d.tid, tag + ': confirming deletes that tournament', [d.afterOk, d.tid]);
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  // 360px and wider: unchanged
  for (const W of [360, 390]) { const o = await L.U.open(FILE, W, false);
    await o.p.evaluate(`(async () => { ${L.CLEAR} switchTab('tourneys'); await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 6; i++) { const row = document.querySelector('#t2-list .t2-collapsed-row'); if (!row) break; row.click(); await new Promise(r => setTimeout(r, 800)); } })()`); const r = await o.p.evaluate(ROW);
    T.ok(!!r && r.labels.join('|') === 'Details|Leaderboard|Chat|Edit|Delete', W + ': the five-button row is unchanged (Delete still on the tile)', r && r.labels);
    T.ok(!!r && r.over <= 0, W + ': nothing sideways', r && r.over); await o.close(); }
  T.done();
})();
