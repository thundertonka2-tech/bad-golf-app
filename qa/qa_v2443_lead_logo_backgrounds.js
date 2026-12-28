'use strict';
// qa_v2443_lead_logo_backgrounds.js -- v2443: the logo maker's Picture row ("Make a logo" for a tourney, "Trip logo" for a trip) got 20 illustrated
// backgrounds (assets/logo-bg/*.webp, saved as m.s = "b:<name>"). On a phone (390x844 and 320x568):
//   * all 23 picture buttons are there, every picture loads (no broken image), 44px+ and round, nothing wider than the phone;
//   * tapping a background marks it and draws THAT picture in the round preview, with the words still on the ring;
//   * Save hands back a picture the app accepts (a data: address under the size limit) for every background, in every colour, with the longest words;
//   * a trip saves { img, m: { s: 'b:...' } } and opens again with that background marked;
//   * a logo saved before v2443 with a drawn scene (m.s = 'desert'), an old team picture (a:...) or a background that no longer exists opens without an error.
//   node qa/qa_v2443_lead_logo_backgrounds.js golf-app.html [folder for screenshots]        (BG_WEBKIT=1 = the iPhone engine)      fake Supabase, nothing live
const L = require('./lib_mobile.js');
if (process.env.BG_WEBKIT) { const pw = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })(); L.launch = () => pw.webkit.launch(); }
const ENG = process.env.BG_WEBKIT ? 'iphone-engine_' : '';
const run = vpName => async ({ page, ev, ok, tag, shot }) => {
  const fits = () => page.evaluate(() => { const m = document.querySelector('#bg-tl-ov .bg-tl'), W = window.innerWidth, out = [...document.querySelectorAll('#bg-tl-ov .bg-btn, #bg-tl-ov input:not([hidden]), #bg-tl-ov canvas')].filter(e => e.offsetParent).filter(e => { const r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > W + 0.5; }).length;
    return { modal: m.scrollWidth <= m.clientWidth + 1, doc: document.documentElement.scrollWidth <= W + 1, out, x: window.scrollX, full: m.getBoundingClientRect().width >= W - 1 || m.getBoundingClientRect().width >= 380 }; });
  // ---------- 1. a tourney: "Make a logo" ----------
  await ev(async () => { window.__saved = []; bgTripLogoSheet(null, { name: 'Kerbo Cup 2027', save: u => { window.__saved.push(u); } }); await W(900); });
  const A = await ev(async () => { const ov = document.getElementById('bg-tl-ov'), B = [...ov.querySelectorAll('.bg-tl-s')], o = { title: ov.querySelector('h2').textContent, n: B.length, bgs: B.filter(b => /^b:/.test(b.dataset.s)).length, list: BG_TL_BG.length, ready: ov.querySelectorAll('.bg-tl-a').length, broken: [], small: [], files: [], lbl: 0 };
    for (const b of B) { b.scrollIntoView({ block: 'center' }); const im = b.querySelector('img'); for (let i = 0; i < 60 && im && !(im.complete && im.naturalWidth > 0); i++) await W(100);
      if (!im || !(im.naturalWidth > 0)) o.broken.push(b.dataset.s); const r = b.getBoundingClientRect(); if (r.width < 44 || r.height < 44 || Math.abs(r.width - r.height) > 1.5) o.small.push([b.dataset.s, Math.round(r.width), Math.round(r.height)]); if (b.getAttribute('aria-label')) o.lbl++; }
    for (const s of BG_TL_BG) { const r = await fetch('assets/logo-bg/' + s[0].slice(2) + '.webp'); if (!r.ok || !/webp/.test(r.headers.get('content-type') || '')) o.files.push(s[0]); }
    o.dup = new Set(BG_TL_BG.map(s => s[0])).size !== BG_TL_BG.length || new Set(BG_TL_BG.map(s => s[1])).size !== BG_TL_BG.length; o.top = ov.querySelector('.bg-tl-t').value; o.rm = !!ov.querySelector('.bg-tl-rm'); o.own = getComputedStyle(ov.querySelector('.bg-tl-ph')).display; return o; });
  ok(A.title === 'Make a logo' && A.n === 23 && A.bgs === 20 && A.list === 20 && A.ready === 0 && !A.dup && A.lbl === 23, tag + ': tourney maker: 23 picture buttons (20 backgrounds + plane, trophy, drinks), each named', A);
  ok(!A.broken.length && !A.files.length, tag + ': every picture loads, no broken image', [A.broken, A.files]);
  ok(!A.small.length, tag + ': every picture button is round and 44px or more', A.small);
  let F = await fits(); ok(F.modal && F.doc && !F.out && !F.x, tag + ': nothing is wider than the phone', F);
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl').scrollTo(0, 0)); await page.waitForTimeout(300); await shot(ENG + 'logo_' + vpName + '_1_tourney_open.jpg');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-s[data-s="b:island-green"]').scrollIntoView({ block: 'center' })); await page.waitForTimeout(300); await shot(ENG + 'logo_' + vpName + '_2_picture_row.jpg');
  // tap every background: marked, drawn in the preview, words still on the ring
  const T = await ev(async () => { const ov = document.getElementById('bg-tl-ov'), cv = ov.querySelector('.bg-tl-pv canvas'), out = { bad: [], seen: 0, kb: {} };
    const px = c => c.getContext('2d').getImageData(0, 0, 360, 360).data, at = (d, x, y) => { const i = (y * 360 + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    const words = d => { let n = 0; for (let y = 0; y < 360; y += 1) for (let x = 0; x < 360; x += 1) { const r = Math.hypot(x - 180, y - 180); if (r > 128 && r < 160) { const p = at(d, x, y); if (p[0] > 235 && p[1] > 235 && p[2] > 225) n++; } } return n; };
    const hashes = new Set();
    for (const s of BG_TL_BG) { const b = ov.querySelector('.bg-tl-s[data-s="' + s[0] + '"]'); b.scrollIntoView({ block: 'center' }); b.click(); await W(350);
      const on = [...ov.querySelectorAll('.bg-tl-s.is-on')].map(x => x.dataset.s), d = px(cv), im = await _bgTlImg(s[0]);
      // the same picture drawn by hand into the same circle: the middle of the preview has to match it
      const ref = document.createElement('canvas'); ref.width = ref.height = 360; const x = ref.getContext('2d'); x.drawImage(im, 180 - 114, 180 - 114, 228, 228); const rd = px(ref); let diff = 0, k = 0;
      for (let y = 100; y <= 260; y += 8) for (let xx = 100; xx <= 260; xx += 8) { if (Math.hypot(xx - 180, y - 180) > 100) continue; const p = at(d, xx, y), q = at(rd, xx, y); diff += Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]); k += 3; }
      const w = words(d); let h = 0; for (let i = 0; i < d.length; i += 997) h = (h * 31 + d[i]) | 0; hashes.add(h);
      // Save has to have something to hand back whatever the colour: the smallest copy the app will try
      let worst = 0; for (const c of Object.keys(BG_TL_COL)) { ov.querySelector('.bg-tl-c[data-c="' + c + '"]').click(); await W(120); const u = await bgCanvasToJpegDataUrl(cv, 0.45); if (!_bgTlSafe(u) || u.length >= 62000) out.bad.push([s[0], c, 'too big even at the lowest quality', u.length]); worst = Math.max(worst, u.length); }
      out.kb[s[0]] = Math.round(worst / 1024);
      if (on.length !== 1 || on[0] !== s[0] || b.getAttribute('aria-pressed') !== 'true') out.bad.push([s[0], 'not marked', on]); if (diff / k > 14) out.bad.push([s[0], 'the preview does not show this picture', Math.round(diff / k)]); if (w < 250) out.bad.push([s[0], 'no words on the ring', w]); out.seen++; }
    out.different = hashes.size; return out; });
  ok(T.seen === 20 && !T.bad.length && T.different === 20, tag + ': each background, tapped, is marked and drawn in the round preview with the words on the ring; a copy small enough to save exists in all 7 colours', T);
  // the longest words, then Save, for every background (the real button)
  const S = await ev(async () => { const out = { bad: [], n: 0, max: 0 };
    for (const s of BG_TL_BG) { window.__saved = []; if (!document.getElementById('bg-tl-ov')) { bgTripLogoSheet(null, { name: 'Kerbo Cup 2027', save: u => { window.__saved.push(u); } }); await W(250); }
      const ov = document.getElementById('bg-tl-ov'), set = (q, v) => { const e = ov.querySelector(q); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; set('.bg-tl-t', 'WWWWWWWW MMMMMMMM WWWWWW'); set('.bg-tl-b', 'MMMMMM 2027 WW');
      ov.querySelector('.bg-tl-s[data-s="' + s[0] + '"]').click(); await W(250); ov.querySelector('.bg-tl-go').click(); for (let i = 0; i < 50 && !window.__saved.length; i++) await W(100);
      const u = window.__saved[0]; if (!u) { out.bad.push([s[0], 'Save did nothing']); const o2 = document.getElementById('bg-tl-ov'); if (o2) o2.remove(); continue; }
      if (!_bgTlSafe(u) || u.length >= 62000 || !/^data:image\/jpeg;base64,/.test(u)) out.bad.push([s[0], 'not a picture the app accepts', u.length]); if (document.getElementById('bg-tl-ov')) out.bad.push([s[0], 'the sheet stayed open']);
      const ok2 = await new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth === 360 && i.naturalHeight === 360); i.onerror = () => r(false); i.src = u; }); if (!ok2) out.bad.push([s[0], 'the saved picture does not open']); out.max = Math.max(out.max, u.length); out.n++; }
    return out; });
  ok(S.n === 20 && !S.bad.length && S.max < 62000, tag + ': Save hands back a 360px picture under the size limit for all 20 backgrounds (longest words)', S);
  // ---------- 2. a trip: "Trip logo" ----------
  await ev(async () => { const t = { id: 'T1', name: 'Guys trip 2027', place: 'Bend, Oregon', start_date: '2027-04-01', end_date: '2027-04-04', logo: null }; window.__t = t; window.__up = []; _bgTxData = () => ({ t, admin: true }); const f = supa.from.bind(supa);
    supa.from = x => { if (x !== 'trips') return f(x); return { update: v => ({ eq: () => ({ select: async () => { __up.push(v); return { data: [{ id: 'T1' }] }; } }) }) }; }; bgTripLogoSheet('T1'); await W(900); });
  const G = await ev(async () => { const ov = document.getElementById('bg-tl-ov'); const B = [...ov.querySelectorAll('.bg-tl-s')]; for (const b of B) { b.scrollIntoView({ block: 'center' }); const im = b.querySelector('img'); for (let i = 0; i < 60 && im && !(im.complete && im.naturalWidth > 0); i++) await W(100); }
    return { title: ov.querySelector('h2').textContent, n: B.length, load: B.filter(b => b.querySelector('img') && b.querySelector('img').naturalWidth > 0).length, ready: ov.querySelectorAll('.bg-tl-a').length, old: ov.querySelectorAll('.bg-tl-s:not([data-s*=":"])').length }; });
  ok(G.title === 'Trip logo' && G.n === 23 && G.load === 23 && G.ready === 10 && G.old === 0, tag + ': trip maker: 10 ready-made + the same 23 pictures, all load', G);
  F = await fits(); ok(F.modal && F.doc && !F.out && !F.x, tag + ': trip maker: nothing is wider than the phone', F);
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-s[data-s="b:volcano"]').scrollIntoView({ block: 'center' })); await page.tap('#bg-tl-ov .bg-tl-s[data-s="b:volcano"]'); await page.waitForTimeout(600);
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl').scrollTo(0, 0)); await page.waitForTimeout(300); await shot(ENG + 'logo_' + vpName + '_3_trip_volcano_preview.jpg');
  await page.evaluate(() => document.querySelector('#bg-tl-ov .bg-tl-go').scrollIntoView({ block: 'center' })); await page.tap('#bg-tl-ov .bg-tl-go'); await page.waitForTimeout(900);
  const Z = await ev(async () => { const up = __up[__up.length - 1] || {}, l = up.logo || {}, o = { s: l.m && l.m.s, safe: _bgTlSafe(l.img), len: (l.img || '').length, open: !!document.getElementById('bg-tl-ov'), html: /<img src="data:image\/jpeg/.test(bgTripLogoHtml(__t)), kept: !!(__t.logo && __t.logo.m) };
    bgTripLogoSheet('T1'); await W(800); const ov = document.getElementById('bg-tl-ov'); o.on = [...ov.querySelectorAll('.bg-tl-s.is-on')].map(b => b.dataset.s); o.rm = !!ov.querySelector('.bg-tl-rm'); ov.remove(); return o; });
  ok(Z.s === 'b:volcano' && Z.safe && Z.len < 62000 && !Z.open && Z.html && Z.kept && Z.on.join() === 'b:volcano' && Z.rm, tag + ': trip: saved with the background\'s name, shows on the trip, marked when opened again', Z);
  // ---------- 3. logos saved before v2443 ----------
  const O = await ev(async () => { const out = {}; const blank = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4 * 211) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size < 8; };
    const img = (() => { const c = document.createElement('canvas'); _bgTlDraw(c, { s: 'desert', c: 'red', t: 'Old trip', b: '2026' }, null); return c.toDataURL('image/jpeg', 0.7); })();
    for (const s of ['desert', 'palm', 'mountain', 'coast', 'links', 'night', 'a:sharks', 'b:not-there', 'g:trip', '', 'x"><img src=x onerror=window.__xss=1>']) { __t.logo = { img: img, m: { s: s, c: 'red', t: 'Old trip', b: '2026' } }; let err = '';
      try { bgTripLogoSheet('T1'); await W(700); } catch (e) { err = String(e); } const ov = document.getElementById('bg-tl-ov'); if (!ov) { out[s] = { err: err || 'no sheet' }; continue; } const cv = ov.querySelector('.bg-tl-pv canvas');
      const o = out[s || '(none)'] = { err, blank: blank(cv), on: [...ov.querySelectorAll('.bg-tl-s.is-on')].map(b => b.dataset.s).join(), top: ov.querySelector('.bg-tl-t').value, col: [...ov.querySelectorAll('.bg-tl-c.is-on')].map(b => b.dataset.c).join() };
      if (s === 'desert') { const ref = document.createElement('canvas'); _bgTlDraw(ref, { s: 'desert', c: 'red', t: 'Old trip', b: '2026' }, null); const a = cv.getContext('2d').getImageData(0, 0, 360, 360).data, b = ref.getContext('2d').getImageData(0, 0, 360, 360).data; let d = 0; for (let i = 0; i < a.length; i += 401) d += Math.abs(a[i] - b[i]); o.sameAsBefore = d / (a.length / 401) < 3;
        __up.length = 0; ov.querySelector('.bg-tl-go').click(); await W(900); const l = (__up[0] || {}).logo || {}; o.resave = (l.m && l.m.s) + '|' + _bgTlSafe(l.img) + '|' + !document.getElementById('bg-tl-ov'); }
      const o2 = document.getElementById('bg-tl-ov'); if (o2) o2.remove(); }
    out.xss = !!window.__xss; return out; });
  const olds = Object.keys(O).filter(k => k !== 'xss'), badOld = olds.filter(k => O[k].err || O[k].blank || O[k].top !== 'Old trip' || O[k].col !== 'red');
  ok(olds.length === 11 && !badOld.length && !O.xss, tag + ': a logo saved with an old scene name, an old team picture, a missing background or junk opens, with its words and colour and a picture in the preview', badOld.map(k => [k, O[k]]));
  ok(O.desert && O.desert.sameAsBefore && O.desert.resave === 'desert|true|true', tag + ': an old "desert" logo looks as it did and saves again as it was', O.desert);
  await ev(async () => { __t.logo = { img: __up.length && __up[0].logo ? __up[0].logo.img : null, m: { s: 'desert', c: 'red', t: 'Old trip', b: '2026' } }; bgTripLogoSheet('T1'); await W(800); }); await shot(ENG + 'logo_' + vpName + '_4_old_desert_logo.jpg');
  F = await fits(); ok(F.modal && F.doc && !F.out && !F.x, tag + ': old logo open: nothing is wider than the phone', F);
};
require('./_t.js')('qa_v2443_lead_logo_backgrounds', [{ vp: 'main', run: run('390x844') }, { vp: 'small', run: run('320x568') }]);
