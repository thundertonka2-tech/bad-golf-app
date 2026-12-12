// qa_v2263_tap_targets_home_reorder.js -- round 11.
// 44px tap targets: Home "Join round" / "Resume scoring" and "Show all N rounds" (were 36px tall), and the round-setup
// player reorder arrows (were 34 x 32). The arrows keep their look and place; the finger gets 44 x 44. Tap size is
// MEASURED the way the v2260 mobile audit does: how far from the centre a finger still lands on the control.
//   node qa_v2263_tap_targets_home_reorder.js golf-app.html        (QA_SHOTS=dir saves pictures)
const H = require('./qa_v2263_round_lib.js'); const path = require('path');
const SHOT = process.env.QA_SHOTS || '';
const MEASURE = `window.__tap = function (el) {
  const owner = e => { while (e && e.nodeType === 1) { if (e.matches('button, a[href], [role=button], input, select, label, summary')) return e; e = e.parentElement; } return null; };
  const same = hit => !!hit && (hit === el || el.contains(hit) || owner(hit) === el);
  el.scrollIntoView({ block: 'center', inline: 'center' });
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const reach = (dx, dy) => { let k = 0; for (let d = 2; d <= 34; d++) { const q = d - 0.3, x = cx + dx * q, y = cy + dy * q; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) { k = d; continue; } if (same(document.elementFromPoint(x, y))) k = d; else break; } return k; };
  const centre = same(document.elementFromPoint(cx, cy));
  return { w: Math.round(r.width), h: Math.round(r.height), tw: centre ? Math.max(Math.round(r.width), reach(-1, 0) + reach(1, 0)) : 0, th: centre ? Math.max(Math.round(r.height), reach(0, -1) + reach(0, 1)) : 0, l: r.left, r: r.right, t: r.top, b: r.bottom };
};`;
H.runTest('qa_v2263_tap_targets_home_reorder', process.argv[2], { pre: `window.__QA_DB_HOOK=function(DB,h){ for(var i=0;i<8;i++){ var g=h.mkRound('FINX'+i,{finished:true,createdAt:h.NOW-(12+i)*864e5}); DB.games.push({code:g.code,data:g,updated_at:h.iso(h.NOW-(12+i)*864e5),type:'game',owner_uid:h.U1}); } };` }, async (p, ok, H) => {
  await p.evaluate(MEASURE);
  for (const W of [390, 320]) {
    await p.setViewportSize({ width: W, height: 844 });
    // ---- Home ----
    await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); switchTab('home'); }); await H.sleep(2200);
    const HM = await p.evaluate(() => { const vis = e => !!e.offsetParent && e.getBoundingClientRect().height > 0;
      return { join: [...document.querySelectorAll('#panel-home .home-invite-btn')].filter(vis).map(e => Object.assign(__tap(e), { txt: e.textContent.trim() })), more: [...document.querySelectorAll('#home-rounds-showmore')].filter(vis).map(e => Object.assign(__tap(e), { txt: e.textContent.trim() })), over: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; });
    ok(HM.join.length >= 1 && HM.join.some(x => /Join round|Resume scoring/.test(x.txt)), W + ' Home shows a live tile with Join round / Resume scoring', HM.join);
    ok(HM.join.every(x => x.h >= 44 && x.th >= 44 && x.tw >= 44), W + ' Home: Join round / Resume scoring is 44px tall (the button itself, not just a hidden pad)', HM.join);
    ok(HM.more.length === 1 && /^Show all \d+ rounds$/.test(HM.more[0].txt), W + ' Home shows "Show all N rounds"', HM.more);
    ok(HM.more.every(x => x.h >= 44 && x.th >= 44 && x.tw >= 44), W + ' Home: Show all N rounds is 44px tall', HM.more);
    ok(!HM.over, W + ' Home: nothing wider than the screen');
    if (SHOT && W === 390) { await p.evaluate(() => { const e = document.querySelector('#panel-home .home-invite-btn'); if (e) e.scrollIntoView({ block: 'center' }); }); await H.sleep(200); await p.screenshot({ path: path.join(SHOT, 'home_join_round_390.jpg'), type: 'jpeg', quality: 80 }); }
    // "Show all" still works
    const exp = await p.evaluate(async () => { const bn = document.getElementById('home-rounds-showmore'); const a = bn.textContent; bn.click(); await new Promise(r => setTimeout(r, 500)); const b2 = bn.textContent; bn.click(); await new Promise(r => setTimeout(r, 300)); return [a, b2]; });
    ok(/Show all/.test(exp[0]) && /Show fewer/.test(exp[1]), W + ' Home: Show all / Show fewer still toggles', exp);
  }
  // ---- round setup: reorder arrows (a fresh page straight from the file, like the other setup tests) ----
  const path2 = require('path'); const b2 = await H.launch();
  for (const W of [390, 320]) {
    const ctx = await b2.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const q = await ctx.newPage(); const errs = []; q.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await q.goto('file://' + path2.resolve(process.argv[2] || 'golf-app.html')); await q.waitForTimeout(2300); await q.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await q.evaluate(MEASURE);
    // ---- round setup: reorder arrows ----
    await q.evaluate(async () => { switchTab('home'); document.getElementById('btn-new-game').click(); await new Promise(r => setTimeout(r, 1500)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      try { selectCourseById('buffalo-creek'); } catch (e) {} try { setupHideCoursePicker(); } catch (e) {} await new Promise(r => setTimeout(r, 700));
      const rows = () => [...document.querySelectorAll('#setup-card-players .player-row')];
      while (rows().length < 3) { try { addPlayerRow('', '', 0, false, false); } catch (e) { break; } }
      ['Abe', 'Bob', 'Cal'].forEach((nm, i) => { const r = rows()[i]; const f = r && r.querySelector('input[id^="player-first"], .player-first, input[placeholder="First"]'); if (f) { f.value = nm; f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); } });
      await new Promise(r => setTimeout(r, 400)); });
    const ST = await q.evaluate(() => { const rows = [...document.querySelectorAll('#setup-card-players .player-row')]; const row = rows[1];
      const up = row.querySelector('.reorder-up'), dn = row.querySelector('.reorder-down'); const U = __tap(up), D = __tap(dn);
      const ur = up.getBoundingClientRect(), dr = dn.getBoundingClientRect(); const cy = ur.top + ur.height / 2;
      const at = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('.reorder-up') ? 'up' : e.closest('.reorder-down') ? 'down' : e.closest('.player-remove, .remove') ? 'remove' : (e.tagName === 'INPUT' ? 'input' : e.tagName.toLowerCase())) : 'none'; };
      const hcp = row.querySelector('input[type=text], input[inputmode], input[id*=hcp], .player-hcp'); const rm = [...row.querySelectorAll('button')].find(x => /Remove/.test(x.textContent));
      const hr = (row.querySelector('.player-hcp, input[id*="hcp"]') || {}).getBoundingClientRect ? (row.querySelector('.player-hcp, input[id*="hcp"]')).getBoundingClientRect() : null; const rr = rm ? rm.getBoundingClientRect() : null;
      return { n: rows.length, U, D, svg: !!up.querySelector('svg') && !!dn.querySelector('svg'), gapMid: at((ur.right + dr.left) / 2, cy), upEdge: at(ur.left - 4, cy), dnEdge: at(dr.right + 4, cy), upTop: at(ur.left + ur.width / 2, ur.top - 5), dnBot: at(dr.left + dr.width / 2, dr.bottom + 5),
        hcpOwn: hr ? at(hr.right - 2, hr.top + hr.height / 2) : 'n/a', rmOwn: rr ? at(rr.left + 2, rr.top + rr.height / 2) : 'n/a', rowH: Math.round(row.getBoundingClientRect().height), over: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; });
    ok(ST.n >= 3 && ST.svg, W + ' setup: three players, each with its two arrows', ST);
    ok(ST.U.w === 34 && ST.U.h === 32 && ST.D.w === 34 && ST.D.h === 32, W + ' setup: the arrows look exactly as before (34 x 32)', [ST.U, ST.D]);
    ok(ST.U.tw >= 44 && ST.U.th >= 44 && ST.D.tw >= 44 && ST.D.th >= 44, W + ' setup: each arrow is a 44 x 44 target to the finger', [ST.U, ST.D]);
    ok(ST.upEdge === 'up' && ST.dnEdge === 'down' && /^(up|down)$/.test(ST.gapMid), W + ' setup: the space beside each arrow belongs to that arrow, and the gap between them to one of them', ST);
    ok(ST.hcpOwn !== 'up' && ST.hcpOwn !== 'down' && ST.rmOwn === 'remove', W + ' setup: the handicap box and Remove keep their own edges', [ST.hcpOwn, ST.rmOwn]);
    ok(!ST.over, W + ' setup: nothing wider than the screen');
    // a tap in the new part of the target really moves the player
    const names = () => q.evaluate(() => [...document.querySelectorAll('#setup-card-players .player-row')].map(r => { const f = r.querySelector('input[placeholder="First"]'); return f ? f.value : ''; }).join(','));
    const before = await names();
    const pt = await q.evaluate(() => { const up = document.querySelectorAll('#setup-card-players .player-row')[1].querySelector('.reorder-up'); up.scrollIntoView({ block: 'center' }); const r = up.getBoundingClientRect(); return { x: r.left - 4, y: r.top - 4 }; });
    await q.touchscreen.tap(pt.x, pt.y); await H.sleep(500);
    const after = await names();
    ok(before === 'Abe,Bob,Cal' && after === 'Bob,Abe,Cal', W + ' setup: a tap just outside the arrow (inside its 44px area) moves the player up', [before, after]);
    if (SHOT && W === 390) { await q.evaluate(() => { const e = document.getElementById('setup-card-players'); if (e) e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }); await H.sleep(200); await q.screenshot({ path: path.join(SHOT, 'setup_reorder_arrows_390.jpg'), type: 'jpeg', quality: 80 }); }
    ok(!errs.length, W + ' setup: no page errors', errs);
    await ctx.close();
  }
  await b2.close();
});
