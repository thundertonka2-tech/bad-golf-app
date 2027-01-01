// qa_v2292_year_in_review.js -- v2292 (Tyler 12/16, Kevin's request): Year in review tile + slide show.
//   node qa/qa_v2292_year_in_review.js golf-app.html
const L = require('./lib_mobile.js');
(async () => {
  const FILE = process.argv[2] || 'golf-app.html', fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const { srv, base } = await L.startServer(FILE), engine = process.env.BG_WEBKIT ? require('playwright').webkit : null, b = engine ? await engine.launch() : await L.launch();
  const p = await L.newPage(b, base, L.VIEWPORTS.main, {}); await L.boot(p, base); await L.sleep(1500);
  await p.evaluate(() => document.querySelectorAll('.modal-overlay.show').forEach(e => e.remove()));
  // 1. the window: Dec 1 - Jan 31, every year; January shows the year that just ended
  const W = await p.evaluate(() => [[2026, 10, 30, 23], [2026, 11, 1, 0], [2026, 11, 31, 23], [2027, 0, 1, 0], [2027, 0, 31, 23], [2027, 1, 1, 0], [2027, 6, 4, 9], [2027, 11, 1, 0], [2028, 0, 15, 9]].map(a => bgYirYear(new Date(a[0], a[1], a[2], a[3], a[3] === 23 ? 59 : 0))));
  ok(JSON.stringify(W) === JSON.stringify([0, 2026, 2026, 2026, 2026, 0, 0, 2027, 2027]), 'date window', W);
  // 2. the numbers, by hand
  const M = await p.evaluate(() => {
    const P = [4, 4, 5, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4], at = (y, m, d) => new Date(y, m, d, 12).getTime();
    const R = (c, t, g, money, x) => { const h = P.slice(); for (let i = 0; i < g - 71; i++) h[i % 18]++; return Object.assign({ gameCode: c, date: t, course: 'A Club', courseId: 'a', gross: g, differential: g - 72, rating: 72, slope: 113, teeLabel: 'Blue', holesScored: 18, complete: true, pars: P, holeScores: h, money }, x); };
    const H = [R('P1', at(2025, 5, 1), 90, 99), R('A1', at(2026, 2, 1), 80, 10), R('A2', at(2026, 2, 3), 85, -30, { course: 'B Club', courseId: 'b' }), R('A3', at(2026, 3, 1), 78, 20), R('A4', at(2026, 3, 2), 90, 15), R('A5', at(2026, 3, 3), 88, 0),
      R('SIM00000001', at(2026, 3, 4), 60, 5, { sim: true, course: 'Sim Games' }), R('A6', at(2026, 4, 4), 40, -2, { holesScored: 9, pars: P.slice(0, 9), holeScores: P.slice(0, 9).map((v, i) => v + (i < 5 ? 1 : 0)), differential: null }),
      R('A7', at(2026, 5, 4), 84, 50, { moneySource: 'event-provisional' })];
    const dec = at(2026, 11, 16), a = bgYirModel(H, 2026, dec), j = bgYirModel(H, 2026, at(2027, 0, 5)), z = bgYirModel(H, 2030, dec);
    const ids = (h, x) => bgYirSlides(bgYirModel(h, 2026, dec), x || null, 'Al Ng').map(s => s.id);
    return { r: a.rounds, full: a.full, nine: a.nine, holes: a.holes, avg: a.avg18, best: a.best18, nc: a.courses.length, top: a.courses[0], prev: a.prev, u: a.units && { net: a.units.net, won: a.units.won, lost: a.units.lost, up: a.units.up, down: a.units.down, st: a.units.streak, c: a.units.courses, big: a.units.big.money, small: a.units.small.money, m: a.units.months.slice(2, 5) },
      b: a.best.map(o => o.s.gross), w: a.worst.map(o => o.s.gross), fin: [a.final, j.final], months: [a.lastMonth, j.lastMonth], z: z.rounds,
      one: ids([R('X', dec, 95, null, { holeScores: null })]), nineOnly: ids([R('X', dec, 45, null, { holesScored: 9, pars: P.slice(0, 9), holeScores: null, differential: null })]), bare: ids([{ date: dec, gross: 100 }]),
      keys: [['grp:matchPlay', ''], ['quotaX2', ''], ['', 'Nassau (group game)'], ['', 'Closest to Pin'], ['', "11's (group game)"], ['', 'Low Net'], ['', 'Most GIRs'], ['', 'Skins won'], ['', 'Cross-group games'], ['', 'Group games'], ['unitcap', 'Unit restrictions']].map(k => _bgYirGameKey(k[0], k[1])) };
  });
  ok(M.r === 7 && M.full === 6 && M.nine === 1 && M.holes === 117, 'rounds exclude last year and the simulator', M);
  ok(Math.abs(M.avg - 84.1667) < 0.01 && M.best === 78, '18-hole average and best leave the nine out', [M.avg, M.best]);
  ok(M.nc === 2 && M.top.name === 'A Club' && M.top.n === 6, 'courses', M.top); ok(M.prev && M.prev.rounds === 1, 'last year', M.prev);
  ok(M.u.net === 18 && M.u.won === 50 && M.u.lost === -32 && M.u.up === 4 && M.u.down === 2 && M.u.st === 3, 'units: waiting event rounds do not count yet', M.u);
  ok(M.u.c.length === 2 && M.u.c[0].v === 43 && M.u.c[1].v === -30 && M.u.big === 20 && M.u.small === -30 && JSON.stringify(M.u.m) === '[-20,40,-2]', 'units by course and month', M.u);
  ok(M.b.join() === '78,80,84' && M.w.join() === '90,88,85', 'best and worst rounds never overlap', [M.b, M.w]);
  ok(M.fin.join() === 'false,true' && M.months.join() === '11,11' && M.z === 0, 'final wording only in January', M.fin);
  ok(M.one.join() === 'cover,rounds,courses,avg,best,end', 'one round: short recap', M.one); ok(M.nineOnly.join() === 'cover,rounds,courses,end', 'one nine-hole round', M.nineOnly); ok(M.bare[0] === 'cover' && M.bare.indexOf('end') > 0, 'bare imported round', M.bare);
  ok(M.keys.join() === 'match,quota,nassau,ctp,elevens,lowNetPool,girPool,skins,cross,,', 'game names fold together', M.keys);
  // 3. the tile and the slide show on a phone
  await p.evaluate(() => {
    const real = bgYirYear; window.__yr = new Date().getFullYear(); window.__now = [window.__yr, 11, 16]; bgYirYear = d => real(d || new Date(window.__now[0], window.__now[1], window.__now[2], 12));
    const mp = mergedPlayerHistory; window.__mp = mp; navigator.canShare = () => true; window.__shared = []; navigator.share = async d => { window.__shared.push(d.files[0]); };
    renderHome(); window.__snap = () => JSON.stringify(window.__fakeDB.games.filter(r => r.data && r.data.players).map(r => [r.code, r.data.scores, r.data.games, r.data.settledMoney || null, r.data.finishedAt || null]).concat(window.__fakeDB.tournaments)); });
  await L.sleep(1500);
  const tile = id => p.evaluate(i => { const e = document.getElementById(i), r = e.getBoundingClientRect(), s = e.parentElement.getBoundingClientRect(); return { hidden: e.hidden, h: r.height, in: r.left >= s.left - 1 && r.right <= s.right + 1, prev: e.previousElementSibling && e.previousElementSibling.id, next: e.nextElementSibling && e.nextElementSibling.id, t: e.innerText }; }, id);
  await p.evaluate(() => { bgDykShow = (o => () => o('yir'))(bgDykShow); bgDykShow(); });   // v2487: the tile shares its spot with the Did you know? videos; hold it on its turn
  const t1 = await tile('home-yir-tile'); ok(!t1.hidden && t1.h >= 44 && t1.in && t1.prev === 'home-hcp-card', 'Home tile sits right under the stats card', t1);
  const pic = await p.evaluate(async () => { const e = document.getElementById('home-yir-tile'), i = e.querySelector('img'); await i.decode().catch(() => {}); renderHome(); await new Promise(r => setTimeout(r, 800)); return { w: i.naturalWidth, src: i.getAttribute('src'), same: e.querySelector('img') === i, go: !!e.querySelector('.bg-yir-go') }; });
  ok(pic.w > 300 && /newyear/.test(pic.src) && pic.same && pic.go, "New Year's picture loads and a Home repaint does not restart it", pic);
  await p.evaluate(() => switchTab('stats')); await L.sleep(1200); const t2 = await tile('stats-yir-tile'); ok(!t2.hidden && t2.h >= 44 && t2.next === 'btn-hcp-tools', 'Stats tile sits right above Handicap tools', t2);
  await p.evaluate(() => { window.__now = [window.__yr + 1, 1, 1]; renderHome(); }); await L.sleep(1200); ok((await tile('home-yir-tile')).hidden && (await tile('home-yir-tile')).h === 0, 'gone on February 1');
  await p.evaluate(() => { window.__now = [window.__yr, 11, 16]; switchTab('home'); renderHome(); }); await L.sleep(1200);
  await p.evaluate(() => { window.__s0 = window.__snap(); });
  await p.tap('#home-yir-tile'); await L.sleep(2500);
  const st = () => p.evaluate(() => { const o = document.getElementById('bg-yir'); if (!o) return null; const e = o.querySelector('.bg-yir-ch em').textContent.split('/'); return { at: +e[0], n: +e[1], w: parseFloat(((o.querySelector('.bg-yir-prog').children[+e[0] - 1] || {}).firstChild || { style: {} }).style.width) || 0, sk: !!o.querySelector('.bg-yir-sk') }; });
  let s = await st(); console.log('slides at open', s.n); ok(s && s.n >= 10 && s.at === 1, 'opens on the cover', s);
  await L.sleep(4200); s = await st(); ok(s.at === 2, 'moves on by itself', s);
  await p.tap('#bg-yir-pp'); const w1 = (await st()).w; await L.sleep(900); const w2 = (await st()); ok(w2.w === w1 && w2.at === 2, 'pause holds', [w1, w2]);
  const box = await p.evaluate(() => { const r = document.querySelector('.bg-yir-card').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await p.touchscreen.tap(box.x + box.w * 0.8, box.y + box.h / 2); await L.sleep(200); ok((await st()).at === 3, 'tap right = next', await st());
  await p.touchscreen.tap(box.x + box.w * 0.1, box.y + box.h / 2); await L.sleep(200); ok((await st()).at === 2, 'tap left = back', await st());
  const swipe = d => p.evaluate(a => { const c = document.querySelector('.bg-yir-card'), r = c.getBoundingClientRect(), y = r.top + 200, x = r.left + r.width / 2, o = (t, X) => c.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: X, clientY: y, pointerType: 'touch', pointerId: 5 })); o('pointerdown', x); o('pointerup', x + a); }, d);
  await swipe(-120); ok((await st()).at === 3, 'swipe left = next', await st()); await swipe(120); ok((await st()).at === 2, 'swipe right = back', await st());
  await p.tap('#bg-yir-share'); await L.sleep(1200); const f = await p.evaluate(async () => { const f = window.__shared[0]; if (!f) return null; const i = await createImageBitmap(f); return [f.name, f.type, f.size, i.width, i.height]; }); ok(f && f[1] === 'image/png' && f[3] === 1080 && f[4] === 1350 && f[2] > 20000, 'share sends a 1080 x 1350 picture', f);
  s = await st(); console.log('slides', s.n); const bad = []; for (const [w, h] of [[320, 568], [375, 667], [390, 844], [430, 932], [844, 390]]) { await p.setViewportSize({ width: w, height: h });
    await p.evaluate(() => { const g = document.getElementById('bg-yir-prev'); while (!g.disabled) g.click(); }); s = await st();
    for (let i = 0; i < s.n; i++) { const r = await p.evaluate(() => { const o = document.getElementById('bg-yir'), b = o.querySelector('.bg-yir-body'); const c = ['bg-yir-x', 'bg-yir-share', 'bg-yir-next', 'bg-yir-prev', 'bg-yir-pp'].every(i => { const r = document.getElementById(i).getBoundingClientRect(); return r.height >= 44 && r.width >= 44 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }); const side = [...b.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length; return { c, side, x: b.scrollWidth - b.clientWidth }; }); if (!r.c || r.side || r.x > 1) bad.push([w, i, r]); await p.evaluate(() => document.getElementById('bg-yir-next').click()); } }
  ok(!bad.length, 'nothing runs off the screen, every button is 44px and on screen', bad.slice(0, 3));
  ok((await st()).at === s.n, 'last slide', [await st(), s]); await L.sleep(1500); ok((await st()).at === s.n, 'stays on the last slide');
  await p.tap('#bg-yir-pp'); ok((await st()).at === 1, 'watch again starts over', await st());
  await p.keyboard.press('Escape'); await L.sleep(200); ok(!(await st()), 'Escape / Android back closes it');
  await p.evaluate(() => bgYirOpen()); await L.sleep(900); await p.evaluate(() => { const t = performance.now(); bgDismissTop(); }); ok(!(await st()), 'bgDismissTop closes it');
  ok(await p.evaluate(() => window.__snap() === window.__s0), 'every round and event is exactly as it was before opening');
  ok(!p.__errs.length, 'no page errors', p.__errs);
  console.log(fails.length ? 'FAIL\n  ' + fails.join('\n  ') : 'PASS', (n - fails.length) + '/' + n); await b.close(); srv.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
