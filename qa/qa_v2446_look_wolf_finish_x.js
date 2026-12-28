// qa/qa_v2446_look_wolf_finish_x.js -- v2446 look (Tyler 12/28): the "Wolf pick - hole N" pop-up at Finish has the same X in the
// corner as every other sheet, and the X means "not now" (the same as its own "Go back").
//   X1  the pop-up shows exactly one X, in the top-right corner, at least 44 x 44, with no text of its own
//   X2  the title does not run under the X; nothing is wider than the phone; "Go back" is still there
//   X3  a tap on the X closes the pop-up, the question is answered "not now" (false) and NO pick was saved
//   X4  a pick still works: tapping a player saves the pick and the question is answered true
//   X5  on a second hole in the same pop-up the X is still there (the sheet repaints per hole)
//   node qa/qa_v2446_look_wolf_finish_x.js golf-app.html [--shots=dir]        (fake Supabase, nothing live)
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'); const L = require('./look_lib.js');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
const LOOK = () => { const ov = document.getElementById('wolf-finish-modal'); if (!ov || !ov.isConnected) return null; const box = ov.querySelector('.modal'), br = box.getBoundingClientRect();
  const xs = [...ov.querySelectorAll('.bg-shx')].map(b => { const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), right: Math.round(br.right - r.right), top: Math.round(r.top - br.top), left: r.left, txt: b.textContent, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
  const h = box.querySelector('h2'), rg = document.createRange(); rg.selectNodeContents(h); const tr = rg.getBoundingClientRect();
  return { xs, title: h.textContent, titleRight: tr.right, back: !!ov.querySelector('[data-wfp="back"]'), wide: document.documentElement.scrollWidth - innerWidth, boxWide: box.scrollWidth - box.clientWidth, picks: ov.querySelectorAll('[data-wfp="partner"]').length }; };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const { srv, base } = await L.startServer(FILE);
  const b = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  try {
    const p = await L.newPage(b, base, { width: 390, height: 844 }); await L.boot(p, base);
    // a live round with Wolf where two scored holes have no pick
    const OPEN = `(async () => { const W8 = ms => new Promise(r => setTimeout(r, ms)); await openRecent({ code: 'LIVE1QA' }); await W8(1500); saveGame = async () => true;
      const g = state.game; g.wolfData = g.wolfData || { holes: {} }; g.wolfData.holes = g.wolfData.holes || {}; const m0 = wolfHolesMissingPicks(g) || [];
      let scored = []; for (let h = 1; h <= 18; h++) { if (g.players.every(p => p.scores && p.scores[h - 1] > 0)) scored.push(h); }
      scored.slice(0, 2).forEach(h => { delete g.wolfData.holes[h]; }); window.__qaMiss = wolfHolesMissingPicks(g) || []; window.__qaAns = 'open';
      bgResolveWolfPicks(g, {}).then(v => { window.__qaAns = v; }); await W8(700); return { miss: window.__qaMiss, before: m0, wolf: !!(g.games && g.games.wolf) }; })()`;
    const s0 = await p.evaluate(OPEN); ok(s0.miss.length >= 2, 'set-up: the round has two Wolf holes with no pick', s0);
    let t = await p.evaluate(LOOK); ok(!!t, 'the Wolf pick pop-up opens at Finish');
    if (t) {
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'look01_wolf_finish_x_390.png') });
      ok(t.xs.length === 1, 'X1 exactly one X', t.xs.length); const x = t.xs[0];
      if (x) { ok(x.w >= 44 && x.h >= 44, 'X1 the X is at least 44 x 44', [x.w, x.h]); ok(x.right >= 0 && x.right <= 28 && x.top >= 0 && x.top <= 40, 'X1 the X sits in the top-right corner', x); ok(x.txt === '', 'X1 the X has no text of its own', x.txt);
        ok(t.titleRight <= x.left + 1, 'X2 the title does not run under the X', { title: t.titleRight, x: x.left }); }
      ok(/Wolf pick/.test(t.title), 'X2 the title is the Wolf pick title', t.title); ok(t.back, 'X2 "Go back" is still on the sheet'); ok(t.wide <= 1 && t.boxWide <= 1, 'X2 nothing is wider than the phone', t);
      const before = await p.evaluate(() => JSON.stringify(state.game.wolfData.holes));
      if (x) { await p.mouse.click(x.cx, x.cy); await p.waitForTimeout(500); }
      const a = await p.evaluate(() => ({ open: !!document.getElementById('wolf-finish-modal'), ans: window.__qaAns, holes: JSON.stringify(state.game.wolfData.holes) }));
      ok(!a.open, 'X3 a tap on the X closes the pop-up'); ok(a.ans === false, 'X3 the X answers "not now" (the round is not finished)', a.ans); ok(a.holes === before, 'X3 the X saves no pick');
    }
    // X4 + X5: open again, pick on the first hole, the second hole still has its X
    await p.evaluate(OPEN); t = await p.evaluate(LOOK); ok(!!t && t.picks >= 1, 'X4 the pop-up opens again with players to pick', t && t.picks);
    if (t) { const h1 = t.title; await p.evaluate(() => document.querySelector('#wolf-finish-modal [data-wfp="partner"]').click()); await p.waitForTimeout(500);
      const t2 = await p.evaluate(LOOK); ok(!!t2 && t2.title !== h1, 'X5 the pop-up moves on to the next hole', t2 && t2.title); ok(!!t2 && t2.xs.length === 1 && t2.xs[0].w >= 44, 'X5 the next hole has its X too', t2 && t2.xs);
      if (t2) { await p.evaluate(() => document.querySelector('#wolf-finish-modal [data-wfp="lone"]').click()); await p.waitForTimeout(500); }
      const a = await p.evaluate(() => ({ open: !!document.getElementById('wolf-finish-modal'), ans: window.__qaAns, saved: window.__qaMiss.map(h => (state.game.wolfData.holes[h] || {}).choice) }));
      ok(!a.open && a.ans === true, 'X4 after the picks the question is answered true and the pop-up is gone', a); ok(a.saved[0] === 'partner' && a.saved[1] === 'lone', 'X4 the picks were saved', a.saved); }
    ok(!p.__errs.length, 'no page errors', p.__errs.slice(0, 3));
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_look_wolf_finish_x on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_look_wolf_finish_x on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
