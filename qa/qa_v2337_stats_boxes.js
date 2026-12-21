// qa/qa_v2337_stats_boxes.js -- Tyler 12/21: Putts / GIR / Fairways by player are stat boxes with the days lined up under them, not lines of text.
//   node qa/qa_v2337_stats_boxes.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3]; const fails = []; let n = 0;
  const ok = (c, m, d) => { n++; if (!c) fails.push(m + '  ' + JSON.stringify(d).slice(0, 500)); };
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {});
  for (const [w, theme] of [[320, 'dark'], [390, 'light'], [740, 'dark']]) {
    const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + FILE); await p.waitForTimeout(1500);
    const R = await p.evaluate(theme => {
      document.documentElement.setAttribute('data-theme', theme); document.body.classList.toggle('dark', theme === 'dark');
      const PARS = [4,4,3,5,4,4,3,5,4,4,4,3,5,4,4,3,5,4]; const PL = [['a', 'Hoon Choi'], ['b', 'Johnnell Test'], ['c', 'Bartholomew Featherstonehaugh']];
      const mk = (d, o) => { o = o || {}; const g = { code: 'S' + d, pars: PARS, sis: PARS.map((_, i) => i + 1), t2: { day: d, tournamentId: 't' }, trackPutts: true, trackGirs: true, trackFairways: !o.noFw, players: PL.map(q => ({ id: q[0], name: q[1], hcp: 0 })), scores: {}, puttsData: {}, fairwaysData: {}, sandData: {} };
        PL.forEach((q, k) => { g.scores[q[0]] = PARS.map((x, h) => x + ((h + k + d) % 3 ? 1 : 0)); g.puttsData[q[0]] = PARS.map((x, h) => 1 + ((h + k) % 2 ? 1 : (h % 5 ? 1 : 2))); g.fairwaysData[q[0]] = PARS.map((x, h) => x > 3 ? (h + k + d) % (k + 2) !== 0 : null); }); return g; };
      const rows = (gs, x) => { const box = document.createElement('div'); box.innerHTML = _bgPsRowsHtml(gs.map(g => Object.assign({ rg: g, puttsUsed: true, girUsed: true, fwUsed: g.trackFairways, sandUsed: false, mullUsed: false }, x || {}))); return Array.from(box.querySelectorAll('[data-ps]')).map(e => JSON.parse(e.dataset.ps)); };
      const multi = rows([1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => mk(d, { noFw: d === 5 }))), one = rows([Object.assign(mk(1), { t2: null })]), putts = rows([Object.assign(mk(1), { t2: null })], { girUsed: false, fwUsed: false });
      const host = document.createElement('div'); host.id = 'ps-host'; host.style.cssText = 'position:fixed;inset:0;overflow:auto;z-index:2147483647;background:var(--bg-surface,#16212b);padding:12px';
      host.innerHTML = '<div id="h1">' + multi.map(r => bgGtPsHtml(null, r, {})).join('') + '</div><div id="h2">' + one.map(r => bgGtPsHtml(null, r, {})).join('') + '</div>'; document.body.appendChild(host);
      const T = host.querySelector('.bg-gt-ps'), boxes = Array.from(T.querySelectorAll('.bg-stt-box')), cells = Array.from(T.querySelectorAll('.bg-gt-psg-c')); const mid = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; };
      return { multi: multi[0], one: one[0], putts: putts[0], html: T.textContent, nBox: boxes.length, nDay: cells.length / 3, off: Math.max.apply(null, cells.map((c, i) => Math.abs(mid(c) - mid(boxes[i % 3])))), over: host.scrollWidth - host.clientWidth,
        clip: Array.from(host.querySelectorAll('.bg-stt-box b,.bg-stt-box span,.bg-gt-psg-c,.bg-gt-psg-l')).filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent), h: T.offsetHeight };
    }, theme);
    ok(R.nBox === 3 && R.nDay === 9, w + ': three boxes and nine days', R); ok(R.off < 1.5, w + ': every day figure sits under its box', R.off); ok(!R.clip.length && R.over <= 0, w + ': nothing cut off or sideways', [R.clip, R.over]);
    ok(!/FW \(|GIR \(|putts \(/.test(R.html), w + ': no old text lines', R.html); ok(R.multi.days[4][1][2] === null && /–/.test(R.html), w + ': a day without fairways shows a dash', R.multi.days[4]);
    ok(R.one.days.length === 0 && R.one.cols.join() === 'Putts,GIR,Fairways' && R.putts.cols.join() === 'Putts', w + ': one round has no day rows; only what was tracked shows', [R.one.cols, R.putts.cols]);
    ok(R.multi.tot[2][0] === R.multi.days.reduce((s, d) => d[1][2] ? [s[0] + +d[1][2][0].split('/')[0], s[1] + +d[1][2][0].split('/')[1]] : s, [0, 0]).join('/') && +R.multi.tot[0][0] === R.multi.days.reduce((s, d) => s + +d[1][0][0], 0), w + ': the days add up to the total', R.multi);
    ok(!errs.length, w + ': no page errors', errs); if (SHOT) await p.screenshot({ path: SHOT + '/ps_' + w + '.png' }); await c.close();
  }
  // Live now: a test round never shows, a real one does (rows in either order)
  { const c = await b.newContext({ viewport: { width: 390, height: 900 } }); await c.route(/supabase\.co|jsdelivr/, r => r.abort()); const p = await c.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(2500);
    const L = await p.evaluate(async () => { const now = Date.now(); const mk = (code, test) => ({ code: code, updated_at: new Date(now).toISOString(), data: { code: code, course: 'X', testRound: test || undefined, createdAt: now, updatedAt: now, pars: Array(18).fill(4), sis: Array.from({ length: 18 }, (_, i) => i + 1), games: {}, players: [{ id: 'a', name: 'Hoon Choi', hcp: 3 }], scores: { a: [4, 5].concat(Array(16).fill(null)) } } });
      supaReady = true; supaOnline = true; let data = []; supa = { from: () => { const q = { select: () => q, not: () => q, order: () => q, limit: async () => ({ data: data }) }; return q; } };
      friendNameSet = async () => new Set([normalizeNameSegment('Hoon Choi')]); bgAmInRound = () => false; getSharedTombstones = async () => ({ rounds: new Set() });
      const run = async d => { data = d; await renderCrewLive(); return Array.from(document.querySelectorAll('#crew-live .crew-live-row')).map(e => e.dataset.code); };
      const both = await run([mk('PS27D9G1', true), mk('REAL1')]), only = await run([mk('PS27D9G1', true)]); return { both, only, card: document.getElementById('home-livenow-card').style.display }; });
    ok(JSON.stringify(L.both) === '["REAL1"]' && !L.only.length && L.card === 'none', 'Live now: test rounds left out, card hidden when that was all', L); await c.close(); }
  console.log(fails.length ? 'FAIL ' + fails.length + '/' + n + '\n' + fails.join('\n') : 'PASS ' + n); await b.close(); process.exit(fails.length ? 1 : 0);
})();
