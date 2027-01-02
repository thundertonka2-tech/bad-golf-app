// qa_v2491_smooth_flip.js -- v2491 (Tyler 1/2/2027): "right on the flip to the next video it glitches a little a shows one video then jumps to the next".
//   Watches every painted frame through the flip: the old video holds its last frame until the new one is running, then they cross once. No picture, no gap, no jump back.
//   node qa/qa_v2491_smooth_flip.js golf-app.html [screenshot folder]
const watch = (page, tile, ms) => page.evaluate(([tile, ms]) => new Promise(done => {
  const e = document.getElementById(tile), L = [], t0 = performance.now(), idOf = v => (v.getAttribute('src') || '').replace(/^.*\/|-home\.mp4$/g, '');
  const f = () => { const V = [...e.querySelectorAll('video')].map(v => ({ id: idOf(v), o: +getComputedStyle(v).opacity, z: +getComputedStyle(v).zIndex, t: v.currentTime, r: v.readyState })); L.push({ t: Math.round(performance.now() - t0), V, top: Math.max(0, ...V.map(v => v.o)), full: V.filter(v => v.o > .99).sort((a, b) => a.z - b.z).map(v => v.id), part: V.filter(v => v.o > .01 && v.o <= .99).map(v => v.id) }); if (performance.now() - t0 < ms) requestAnimationFrame(f); else done(L); };
  const c = e.querySelector('video.cur'); ms += (c.duration - c.currentTime) * 1000; requestAnimationFrame(f);   // to its end, and a little more
}), [tile, ms]);
const check = (L, a, b, ok, tag) => {
  const gap = L.filter(x => x.top < .99), blank = L.filter(x => x.V.some(v => v.o > .01 && v.r < 2)), seq = []; L.forEach(x => { const k = x.part.length ? x.part.concat(x.full).sort().join('+') : x.full.slice(-1)[0] || '-'; if (seq[seq.length - 1] !== k) seq.push(k); });
  ok(L.length > 60, tag + ': watched ' + L.length + ' frames'); ok(!gap.length, tag + ': a full picture on every frame', gap.slice(0, 3)); ok(!blank.length, tag + ': never an empty video', blank.slice(0, 3));
  ok(seq[0] === a && seq[seq.length - 1] === b && seq.length <= 3, tag + ': one clean change, ' + a + ' to ' + b, seq);
  const first = L.find(x => x.part.indexOf(b) >= 0 || x.full.indexOf(b) >= 0); ok(first && first.V.find(v => v.id === b).t < .6, tag + ': the new one starts at its beginning', first);
  const last = L.filter(x => x.V.some(v => v.id === a && v.o > .99)).slice(-1)[0], va = last && last.V.find(v => v.id === a); ok(va && va.t > 5, tag + ': the old one holds its last frame', last);
};
const run = async ({ page, ev, ok, tag, shot }) => { const Z = ms => page.waitForTimeout(ms);
  await ev(async () => { switchTab('board'); await W(300); localStorage.setItem('bg_dyk_last', 'maxscore'); switchTab('home'); window.scrollTo(0, 0); await renderHome(); await W(2500); });
  check(await watch(page, 'home-dyk-tile', 3000), 'strokes', 'cross', ok, tag + ' Home');
  const one = await page.evaluate(() => [...document.querySelectorAll('#home-dyk-tile video')].map(v => [v.getAttribute('src'), v.className])); ok(one.filter(x => x[0]).length === 1, tag + ': the old one is let go', one);
  // Year in review's turn, then back: starts clean, the old video never flashes
  await ev(async () => { localStorage.setItem('bg_dyk_last', 'strokes'); bgDykShow('cross'); await W(1800); bgDykShow('yir'); await W(300); }); let s = await page.evaluate(() => [...document.querySelectorAll('#home-dyk-tile video')].map(v => v.getAttribute('src'))); ok(s.every(x => !x), tag + ': nothing left behind during Year in review', s);
  const fr = await page.evaluate(() => new Promise(d => { const e = document.getElementById('home-dyk-tile'), o = [], t0 = performance.now(); bgDykShow('clubs'); const f = () => { const i = e.querySelector('img'); o.push([...e.querySelectorAll('video.on')].map(v => v.getAttribute('src')).concat(i.style.visibility === 'hidden' ? [] : [i.getAttribute('src')])); if (performance.now() - t0 < 1500) requestAnimationFrame(f); else d(o); }; f(); })); ok(fr.every(x => x.every(y => /\/clubs-home/.test(y))), tag + ': after it only the next one shows', fr.find(x => x.some(y => !/clubs/.test(y))));
  await ev(async () => { switchTab('bets'); window.scrollTo(0, 0); await W(2500); }); const at = await page.evaluate(() => [_bgDyk.at, bgDykNext(_bgDyk.at, false)]); check(await watch(page, 'info-dyk-tile', 3000), at[0], at[1], ok, tag + ' Info');
  // full screen: the picture under the video is that video's own first frame
  await page.locator('#info-dyk-tile').click(); await Z(1500); await page.locator('#bg-dyk-next').click(); await Z(1500);
  const q = await page.evaluate(() => { const i = +document.querySelector('.bg-dyk-n').textContent.split(' ')[0]; return [i - 1, i, i + 1].map(k => { const g = document.querySelectorAll('.bg-dyk-sl img')[k - 1]; return g && g.complete && g.naturalWidth; }); }); ok(q.every(x => x > 500), tag + ': full screen, the next picture is there before he swipes', q); await shot('v2491_' + tag.split(' ')[0] + '.jpg');
};
require('./_t.js')('v2491 smooth flip', [{ vp: 'main', run }, { vp: 'small', run }]);
