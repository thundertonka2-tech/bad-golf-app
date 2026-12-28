'use strict';
// qa_v2446_look_logo_maker_starts_blue.js -- v2446 look (Tyler 12/28): the logo maker always STARTS on the "Bad Golf blue" background
// (b:sunburst, first in the Picture row since v2443) and that picture is marked as selected when the maker opens.
// On a phone (390x844 and 320x568), fake Supabase, made-up trips:
//   S1  a tourney ("Make a logo"): exactly one picture is marked, it is Bad Golf blue, and the round preview shows that picture
//   S2  trips with no logo, whatever the name suggests (desert / beach / mountain / casino / plain): the maker starts on Bad Golf blue;
//       the words it starts with are what they were (from the trip's name); since v2447 the ring starts navy (qa_v2447_look_logo_ring_navy)
//   S3  Save without touching anything saves a Bad Golf blue logo ({ m: { s: 'b:sunburst' } }) the app accepts
//   S4  a logo that was MADE and saved still opens as saved: an old drawn scene ('desert'), another background ('b:volcano'), a bundled picture ('g:trip')
//   S5  a ready-made logo and his own picture still open showing that picture, with no background marked; the first tap on a colour then makes a Bad Golf blue badge
//   S6  the badge a trip shows before anybody made a logo is unchanged (still drawn from the name)
//   node qa/qa_v2446_look_logo_maker_starts_blue.js golf-app.html [folder for screenshots]
const run = vpName => async ({ page, ev, ok, tag, shot }) => {
  const ON = () => page.evaluate(() => { const ov = document.getElementById('bg-tl-ov'); if (!ov) return null; return { s: [...ov.querySelectorAll('.bg-tl-s.is-on')].map(b => b.dataset.s), pressed: [...ov.querySelectorAll('.bg-tl-s[aria-pressed="true"]')].map(b => b.dataset.s), c: [...ov.querySelectorAll('.bg-tl-c.is-on')].map(b => b.dataset.c).join(), a: [...ov.querySelectorAll('.bg-tl-a.is-on')].map(b => b.dataset.a).join(), top: ov.querySelector('.bg-tl-t').value, bot: ov.querySelector('.bg-tl-b').value, title: ov.querySelector('h2').textContent, first: ov.querySelector('.bg-tl-s').dataset.s, firstName: ov.querySelector('.bg-tl-s').getAttribute('aria-label') }; });
  // does the preview show the Bad Golf blue picture? compare with the same badge drawn fresh on that picture, and with the old drawn scene
  const SAME = () => ev(async () => { const ov = document.getElementById('bg-tl-ov'), cv = ov.querySelector('.bg-tl-pv canvas'); const O = { s: 'b:sunburst', c: (ov.querySelector('.bg-tl-c.is-on') || { dataset: {} }).dataset.c, t: ov.querySelector('.bg-tl-t').value, b: ov.querySelector('.bg-tl-b').value };
    const im = await _bgTlImg('b:sunburst'); for (let i = 0; i < 30 && cv.width !== 360; i++) await W(100); await W(300); const ref = document.createElement('canvas'); _bgTlDraw(ref, O, im); const old = document.createElement('canvas'); _bgTlDraw(old, Object.assign({}, O, { s: 'links' }), null);
    const px = c => c.getContext('2d').getImageData(0, 0, 360, 360).data; const a = px(cv), b = px(ref), c = px(old); let d1 = 0, d2 = 0, k = 0; for (let i = 0; i < a.length; i += 4 * 97) { d1 += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); d2 += Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]); k++; } return { blue: d1 / k, oldScene: d2 / k, img: !!im }; });
  const fits = () => page.evaluate(() => { const m = document.querySelector('#bg-tl-ov .bg-tl'), W = window.innerWidth; return m.scrollWidth <= m.clientWidth + 1 && document.documentElement.scrollWidth <= W + 1; });
  // ---------- S1: a tourney ----------
  await ev(async () => { window.__saved = []; bgTripLogoSheet(null, { name: 'Spring Scramble 2027', save: u => { window.__saved.push(u); } }); await W(900); });
  let A = await ON(); ok(!!A && A.title === 'Make a logo' && A.first === 'b:sunburst' && A.firstName === 'Bad Golf blue', tag + ': S1 Bad Golf blue is the first picture in the row', A);
  ok(!!A && A.s.join() === 'b:sunburst' && A.pressed.join() === 'b:sunburst', tag + ': S1 tourney maker opens with Bad Golf blue marked (and only it)', A && [A.s, A.pressed]);
  let P = await SAME(); ok(P.img && P.blue < 3 && P.oldScene > 8, tag + ': S1 the preview shows the Bad Golf blue picture, not the old drawn scene', P); ok(await fits(), tag + ': S1 nothing is wider than the phone');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl').scrollTo(0, 0)); await page.waitForTimeout(250); await shot('look06_logo_maker_tourney_' + vpName + '.jpg');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-s').scrollIntoView({ block: 'center' })); await page.waitForTimeout(250); await shot('look06_logo_maker_picture_row_' + vpName + '.jpg');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-go').scrollIntoView({ block: 'center' })); await page.tap('#bg-tl-ov .bg-tl-go'); await page.waitForTimeout(900);
  const T = await ev(async () => ({ n: __saved.length, safe: _bgTlSafe(__saved[0]), len: (__saved[0] || '').length, open: !!document.getElementById('bg-tl-ov') })); ok(T.n === 1 && T.safe && T.len < 62000 && !T.open, tag + ': S1 Save hands the tourney a picture the app accepts', T);
  // ---------- S2 + S3 + S6: trips with no logo ----------
  await ev(async () => { window.__up = []; window.__t = null; _bgTxData = () => ({ t: window.__t, admin: true }); const f = supa.from.bind(supa); supa.from = x => { if (x !== 'trips') return f(x); return { update: v => ({ eq: () => ({ select: async () => { __up.push(v); return { data: [{ id: 'T1' }] }; } }) }) }; }; });
  const TRIPS = [['Desert Rats 2027', 'Scottsdale, AZ', 'desert', 'red'], ['Beach Week 2027', 'Myrtle Beach, SC', 'palm', 'teal'], ['Mountain Open 2027', 'Park City, UT', 'mountain', 'navy'], ['Casino Classic 2027', 'Reno', 'night', 'purple'], ['Buddies Trip 2027', 'Tulsa', 'links', 'green']];
  for (const [name, place, scene, col] of TRIPS) { const auto = await ev(async a => { window.__t = { id: 'T1', name: a[0], place: a[1], start_date: '2027-04-01', end_date: '2027-04-04', logo: null }; const o = _bgTlAuto(__t); bgTripLogoSheet('T1'); await W(700); return o; }, [name, place]);
    A = await ON(); ok(auto.s === scene && auto.c === col, tag + ': S6 "' + name + '": the badge a trip shows before a logo is made is still drawn from the name (' + scene + ')', auto);
    ok(!!A && A.title === 'Trip logo' && A.s.join() === 'b:sunburst' && !A.a, tag + ': S2 "' + name + '": the maker starts on Bad Golf blue, marked', A && [A.s, A.a]);
    ok(!!A && A.c === 'navy' /* v2447 (Tyler 12/28): the ring starts navy; v2446 took it from the name */ && A.top === auto.t && A.bot === auto.b, tag + ': S2 "' + name + '": the words it starts with are unchanged, the ring starts navy', A && [A.c, A.top, A.bot]); }
  P = await SAME(); ok(P.blue < 3 && P.oldScene > 8, tag + ': S2 trip maker: the preview shows the Bad Golf blue picture', P);
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl').scrollTo(0, 0)); await page.waitForTimeout(250); await shot('look06_logo_maker_trip_' + vpName + '.jpg');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-go').scrollIntoView({ block: 'center' })); await page.tap('#bg-tl-ov .bg-tl-go'); await page.waitForTimeout(900);
  const Z = await ev(async () => { const l = (__up[__up.length - 1] || {}).logo || {}; return { s: l.m && l.m.s, c: l.m && l.m.c, safe: _bgTlSafe(l.img), len: (l.img || '').length, open: !!document.getElementById('bg-tl-ov') }; });
  ok(Z.s === 'b:sunburst' && Z.c === 'navy' /* v2447: was 'green', from the name */ && Z.safe && Z.len < 62000 && !Z.open, tag + ': S3 Save without touching anything saves a Bad Golf blue logo', Z);
  // ---------- S4: logos that were made and saved open as saved ----------
  const img = await ev(async () => { const c = document.createElement('canvas'); _bgTlDraw(c, { s: 'desert', c: 'red', t: 'Old trip', b: '2026' }, null); return c.toDataURL('image/jpeg', 0.7); });
  for (const [s, want] of [['desert', ''], ['b:volcano', 'b:volcano'], ['g:trip', 'g:trip'], ['b:sunburst', 'b:sunburst']]) { await ev(async a => { __t.logo = { img: a[1], m: { s: a[0], c: 'black', t: 'Old trip', b: '2026' } }; bgTripLogoSheet('T1'); await W(800); }, [s, img]); A = await ON();
    ok(!!A && A.s.join() === want && A.c === 'black' && A.top === 'Old trip' && A.bot === '2026', tag + ': S4 a saved "' + s + '" logo opens as saved (picture, colour, words)', A && [A.s, A.c, A.top, A.bot]);
    if (s === 'desert') { const d = await ev(async () => { const cv = document.querySelector('#bg-tl-ov .bg-tl-pv canvas'); const ref = document.createElement('canvas'); _bgTlDraw(ref, { s: 'desert', c: 'black', t: 'Old trip', b: '2026' }, null); const a = cv.getContext('2d').getImageData(0, 0, 360, 360).data, b = ref.getContext('2d').getImageData(0, 0, 360, 360).data; let x = 0, k = 0; for (let i = 0; i < a.length; i += 401) { x += Math.abs(a[i] - b[i]); k++; } return x / k; }); ok(d < 2, tag + ': S4 the old drawn desert logo still looks as it did', d); } }
  // ---------- S5: a ready-made logo / his own picture ----------
  await ev(async () => { __t.logo = { a: 'orlando' }; bgTripLogoSheet('T1'); await W(800); }); A = await ON(); ok(!!A && A.a === 'orlando' && !A.s.length && !A.c, tag + ': S5 a ready-made logo opens showing that logo, no background marked', A && [A.a, A.s, A.c]);
  await ev(async a => { __t.logo = { img: a }; bgTripLogoSheet('T1'); await W(800); }, img); A = await ON(); ok(!!A && !A.a && !A.s.length && !A.c, tag + ': S5 his own picture opens showing that picture, no background marked', A && [A.a, A.s, A.c]);
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-c[data-c="teal"]').scrollIntoView({ block: 'center' })); await page.tap('#bg-tl-ov .bg-tl-c[data-c="teal"]'); await page.waitForTimeout(600); A = await ON();
  ok(!!A && A.s.join() === 'b:sunburst' && A.c === 'teal' /* v2447: teal, so this does not pass just because navy is now the start */, tag + ': S5 the first tap on a colour starts a Bad Golf blue badge in that colour', A && [A.s, A.c]);
  await page.evaluate(() => { const o = document.getElementById('bg-tl-ov'); if (o) o.remove(); });
};
require('./_t.js')('qa_v2446_look_logo_maker_starts_blue', [{ vp: 'main', run: run('390') }, { vp: 'small', run: run('320') }]);
