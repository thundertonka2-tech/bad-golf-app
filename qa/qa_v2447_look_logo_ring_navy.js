'use strict';
// qa_v2447_look_logo_ring_navy.js -- v2447 look (Tyler 12/28): a NEW logo's ring starts on Navy (the logo maker's own first colour),
// to go with the Bad Golf blue background it starts on. Before, the ring colour was guessed from the name (green, red, teal, purple ...).
// On a phone (390x844 and 320x568), fake Supabase, made-up trips:
//   N1  navy is one of the maker's own colours (the first swatch), not a new colour
//   N2  a tourney ("Make a logo") opens with exactly one colour marked, Navy, and the preview's ring is drawn in that navy
//   N3  trips with no logo, whatever the name suggests: the maker opens on Navy (and still on Bad Golf blue)
//   N4  Save without touching anything saves { m: { s: 'b:sunburst', c: 'navy' } }
//   N5  a logo that was made and saved opens with ITS colour (every colour in the row), and saves again in it
//   N6  a ready-made logo / his own picture still opens with no colour marked
//   N7  the badge a trip shows before anybody made a logo still takes its colour from the name
//   node qa/qa_v2447_look_logo_ring_navy.js golf-app.html [folder for screenshots]
const run = vpName => async ({ page, ev, ok, tag, shot }) => {
  const ON = () => page.evaluate(() => { const ov = document.getElementById('bg-tl-ov'); if (!ov) return null; const C = [...ov.querySelectorAll('.bg-tl-c')]; return { c: C.filter(b => b.classList.contains('is-on')).map(b => b.dataset.c), pressed: C.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.c), first: C[0].dataset.c, firstName: C[0].getAttribute('aria-label'), n: C.length, s: [...ov.querySelectorAll('.bg-tl-s.is-on')].map(b => b.dataset.s).join(), a: [...ov.querySelectorAll('.bg-tl-a.is-on')].length, title: ov.querySelector('h2').textContent }; });
  // the colour of the ring in the preview: sample the ring band and compare with each palette colour
  const RING = () => ev(async () => { const cv = document.querySelector('#bg-tl-ov .bg-tl-pv canvas'); for (let i = 0; i < 30 && cv.width !== 360; i++) await W(100); await W(400); const x = cv.getContext('2d'); const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const cnt = {}; for (let a = 0; a < 360; a += 3) { const r = 150, px = Math.round(180 + r * Math.cos(a * Math.PI / 180)), py = Math.round(180 + r * Math.sin(a * Math.PI / 180)); const d = x.getImageData(px, py, 1, 1).data; let best = '', bd = 1e9; Object.keys(BG_TL_COL).forEach(k => { const c = hex(BG_TL_COL[k][0]); const e = Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) + Math.abs(c[2] - d[2]); if (e < bd) { bd = e; best = k; } }); if (bd < 40) cnt[best] = (cnt[best] || 0) + 1; }
    const top = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p])[0] || ''; return { top, cnt }; });
  // ---------- N1 + N2: a tourney ----------
  await ev(async () => { window.__saved = []; bgTripLogoSheet(null, { name: 'Spring Scramble 2027', save: u => { window.__saved.push(u); } }); await W(900); });
  let A = await ON(); const pal = await ev(async () => ({ has: !!BG_TL_COL.navy, name: BG_TL_COLN.navy, keys: Object.keys(BG_TL_COL) }));
  ok(pal.has && pal.name === 'Navy' && pal.keys[0] === 'navy' && !!A && A.first === 'navy' && A.firstName === 'Navy' && A.n === pal.keys.length, tag + ': N1 Navy is the maker\'s own first colour', [pal, A && A.first]);
  ok(!!A && A.c.join() === 'navy' && A.pressed.join() === 'navy' && A.s === 'b:sunburst', tag + ': N2 tourney maker opens with Navy marked (and only it), on Bad Golf blue', A);
  let R = await RING(); ok(R.top === 'navy', tag + ': N2 the ring in the preview is navy', R);
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl').scrollTo(0, 0)); await page.waitForTimeout(250); await shot('look01_logo_ring_navy_tourney_' + vpName + '.jpg');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-c').scrollIntoView({ block: 'center' })); await page.waitForTimeout(250); await shot('look01_logo_ring_navy_colour_row_' + vpName + '.jpg');
  const fit = await page.evaluate(() => { const m = document.querySelector('#bg-tl-ov .bg-tl'); return m.scrollWidth <= m.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }); ok(fit, tag + ': nothing is wider than the phone');
  // ---------- N3 + N4 + N7: trips with no logo ----------
  await ev(async () => { window.__up = []; window.__t = null; _bgTxData = () => ({ t: window.__t, admin: true }); const f = supa.from.bind(supa); supa.from = x => { if (x !== 'trips') return f(x); return { update: v => ({ eq: () => ({ select: async () => { __up.push(v); return { data: [{ id: 'T1' }] }; } }) }) }; }; });
  for (const [name, place, col] of [['Desert Rats 2027', 'Scottsdale, AZ', 'red'], ['Beach Week 2027', 'Myrtle Beach, SC', 'teal'], ['Casino Classic 2027', 'Reno', 'purple'], ['Buddies Trip 2027', 'Tulsa', 'green'], ['Mountain Open 2027', 'Park City, UT', 'navy']]) {
    const auto = await ev(async a => { window.__t = { id: 'T1', name: a[0], place: a[1], start_date: '2027-04-01', end_date: '2027-04-04', logo: null }; const o = _bgTlAuto(__t); bgTripLogoSheet('T1'); await W(700); return o; }, [name, place]); A = await ON();
    ok(auto.c === col, tag + ': N7 "' + name + '": the automatic badge still takes its colour from the name (' + col + ')', auto.c);
    ok(!!A && A.c.join() === 'navy' && A.s === 'b:sunburst' && !A.a, tag + ': N3 "' + name + '": the maker opens on Navy', A && [A.c, A.s]); }
  await ev(async () => { window.__t = { id: 'T1', name: 'Desert Rats 2027', place: 'Scottsdale, AZ', start_date: '2027-04-01', end_date: '2027-04-04', logo: null }; bgTripLogoSheet('T1'); await W(700); });
  R = await RING(); ok(R.top === 'navy', tag + ': N3 a "desert" trip: the ring in the preview is navy, not red', R);
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl').scrollTo(0, 0)); await page.waitForTimeout(250); await shot('look01_logo_ring_navy_trip_' + vpName + '.jpg');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-go').scrollIntoView({ block: 'center' })); await page.tap('#bg-tl-ov .bg-tl-go'); await page.waitForTimeout(900);
  const Z = await ev(async () => { const l = (__up[__up.length - 1] || {}).logo || {}; return { s: l.m && l.m.s, c: l.m && l.m.c, safe: _bgTlSafe(l.img), len: (l.img || '').length, open: !!document.getElementById('bg-tl-ov') }; });
  ok(Z.s === 'b:sunburst' && Z.c === 'navy' && Z.safe && Z.len < 62000 && !Z.open, tag + ': N4 Save without touching anything saves a navy ring on Bad Golf blue', Z);
  // ---------- N5: saved logos keep their colour ----------
  const img = await ev(async () => { const c = document.createElement('canvas'); _bgTlDraw(c, { s: 'desert', c: 'red', t: 'Old trip', b: '2026' }, null); return c.toDataURL('image/jpeg', 0.7); });
  for (const c of pal.keys) { await ev(async a => { __t.logo = { img: a[1], m: { s: 'desert', c: a[0], t: 'Old trip', b: '2026' } }; bgTripLogoSheet('T1'); await W(700); }, [c, img]); A = await ON(); R = await RING();
    ok(!!A && A.c.join() === c && R.top === c, tag + ': N5 a saved ' + c + ' logo opens ' + c + ' (marked and drawn)', [A && A.c, R.top]); }
  await ev(async () => { __t.logo = { img: __t.logo.img, m: { s: 'desert', c: 'purple', t: 'Old trip', b: '2026' } }; __up.length = 0; bgTripLogoSheet('T1'); await W(700); }); await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-go').scrollIntoView({ block: 'center' })); await page.tap('#bg-tl-ov .bg-tl-go'); await page.waitForTimeout(900);
  const Z2 = await ev(async () => { const l = (__up[__up.length - 1] || {}).logo || {}; return l.m ? l.m.s + '|' + l.m.c : ''; }); ok(Z2 === 'desert|purple', tag + ': N5 a saved purple logo saves again as it was', Z2);
  // ---------- N6 ----------
  await ev(async () => { __t.logo = { a: 'orlando' }; bgTripLogoSheet('T1'); await W(800); }); A = await ON(); ok(!!A && !A.c.length && A.a === 1, tag + ': N6 a ready-made logo opens with no colour marked', A && [A.c, A.a]);
  await ev(async a => { __t.logo = { img: a }; bgTripLogoSheet('T1'); await W(800); }, img); A = await ON(); ok(!!A && !A.c.length && !A.s, tag + ': N6 his own picture opens with no colour marked', A && [A.c, A.s]);
  await page.evaluate(() => { const o = document.getElementById('bg-tl-ov'); if (o) o.remove(); });
};
require('./_t.js')('qa_v2447_look_logo_ring_navy', [{ vp: 'main', run: run('390') }, { vp: 'small', run: run('320') }]);
