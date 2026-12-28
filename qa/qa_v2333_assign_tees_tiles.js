// qa/qa_v2333_assign_tees_tiles.js -- Tyler 12/21: Assign tees with the newer look -- player tiles with bubbles, a tee chip row for everyone.
//   node qa/qa_v2333_assign_tees_tiles.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  for (const W of [390, 320]) {
    const c = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark' }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + FILE); await p.waitForTimeout(1800);
    await p.evaluate(async () => { document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
      _t2Current = { id: 'E1', settings: {} }; window.__saved = null;
      getCourseScorecard = async () => ({ pars: new Array(18).fill(4), tees: [{ label: 'Black', yards: 6801, rating: 73.1, slope: 135 }, { label: 'Blue', yards: 6402, rating: 71.2, slope: 130 }, { label: 'White', yards: 6011, rating: 69.4, slope: 125 }] });
      t2GetPlayers = async () => [{ id: 'p1', display_name: 'Tyler OConnor', handicap: 7 }, { id: 'p2', display_name: 'Apple Test Review (no delete)', handicap: 0 }, { id: 'p3', display_name: 'Big Bets', handicap: 18 }, { id: 'p4', display_name: 'Bob Vandyke', handicap: 0 }, { id: 'p5', display_name: 'Deez Nuts', handicap: 18 }];
      t2MergeSettings = async (id, fn) => { const s = {}; fn(s); window.__saved = s; return true; }; renderT2Home = async () => {};
      await t2AssignDayTees(1, 'c1'); });
    await p.waitForTimeout(400);
    let X = await p.evaluate(() => { const tiles = [...document.querySelectorAll('.pt-tile')]; const vw = innerWidth;
      return { n: tiles.length, av: tiles.every(t => !!t.querySelector('.bg-ss-av')), names: tiles.map(t => t.querySelector('.pt-nm b').textContent), chips: [...document.querySelectorAll('.pt-chip')].map(c => c.textContent), inside: tiles.every(t => t.getBoundingClientRect().right <= vw), oldBox: !!document.getElementById('pt-all-apply') }; });
    ok(X.n === 5 && X.av && /^Apple/.test(X.names[0]) && X.chips.length === 3 && X.inside && !X.oldBox, W + ': a tile per player with his bubble (A-Z), a tee chip per tee, nothing off the edge', X);
    X = await p.evaluate(async () => { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const ov = document.querySelector('.modal-overlay.show .pt-modal').parentNode; const r = ov.querySelector('.modal').getBoundingClientRect(); return { full: ov.classList.contains('bg-mfull'), w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight }; });
    ok(X.full && X.w === X.vw && X.h >= X.vh - 1, W + ': the tee screen fills the phone', X);
    await p.click('.pt-chip[data-l="Blue"]'); await p.waitForTimeout(200);
    X = await p.evaluate(() => ({ vals: [...document.querySelectorAll('.ptee')].map(s => s.value), on: document.querySelector('.pt-chip.is-on') && document.querySelector('.pt-chip.is-on').dataset.l, adj: document.querySelector('.pt-adj').textContent }));
    ok(X.vals.every(v => v === 'Blue') && X.on === 'Blue' && /plays/.test(X.adj), W + ': tap Blue -> everyone on Blue, chip lit, "plays N" shows', X);
    await p.selectOption('.ptee[data-pid="p3"]', 'White'); await p.waitForTimeout(150);
    if (W === 390) await p.screenshot({ path: SHOT + '/v2333_tees.png' });
    await p.click('#pt-save'); await p.waitForTimeout(300);
    X = await p.evaluate(() => window.__saved && window.__saved.playerTees && window.__saved.playerTees.c1);
    ok(X && X.p3 === 'White' && X.p1 === 'Blue' && Object.keys(X).length === 5, W + ': Save stores each player\u2019s tee', X);
    // a small yes/no prompt stays a small card
    X = await p.evaluate(async () => { uiConfirm('Delete this expense?', { title: 'Delete?' }); await new Promise(r => setTimeout(r, 300)); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const ovs = [...document.querySelectorAll('.modal-overlay.show, .bdg-ov')].filter(o => getComputedStyle(o).display !== 'none'); const o = document.getElementById('ui-confirm-modal') || ovs[ovs.length - 1];   /* v2442 full run: measure the prompt itself -- the full-screen sheet opened earlier in this test now sits after it in the page, so "the last pop-up" was the sheet, not the prompt */ const m = o && (o.querySelector('.modal') || o.firstElementChild); const r = m ? m.getBoundingClientRect() : {}; const top = m ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null; return { full: o && o.classList.contains('bg-mfull'), h: Math.round(r.height || 0), vh: innerHeight, onTop: !!(top && m.contains(top)) }; });
    ok(!X.full && X.h > 0 && X.onTop && X.h < X.vh * 0.6, W + ': a yes/no prompt stays a small card', X);
    // a medium pop-up (the Units history shape: a title and a short list) fills the phone too
    X = await p.evaluate(async () => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); await new Promise(r => setTimeout(r, 100));
      const ov = document.createElement('div'); ov.id = 'bet-hist-modal'; ov.className = 'modal-overlay show'; ov.style.zIndex = '6300';
      ov.innerHTML = '<div class="modal" style="max-width:480px;width:96%;display:flex;flex-direction:column;max-height:88vh"><h2>Steve Miller \u00b7 Units</h2>' + '<div style="height:' + Math.round(innerHeight * 0.32) + 'px">rows</div></div>';
      document.body.appendChild(ov); await new Promise(r => setTimeout(r, 200)); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const r = ov.querySelector('.modal').getBoundingClientRect(); const o = { full: ov.classList.contains('bg-mfull'), h: Math.round(r.height), vh: innerHeight }; ov.remove(); return o; });
    ok(X.full && X.h >= X.vh - 1, W + ': a medium pop-up (Units history) fills the phone', X);
    ok(!errs.length, W + ': no page errors', errs.slice(0, 3));
    await c.close();
  }
  console.log(fails.length ? fails.map(f => '  \u2717 ' + f).join('\n') : ''); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
