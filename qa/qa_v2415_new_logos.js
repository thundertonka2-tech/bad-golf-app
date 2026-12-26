// qa_v2415_new_logos.js -- the ten new team logos (picker, team look, tourney picture, PDF) and the ten ready-made trip logos.
const run = dark => async ({ page, ev, ok, tag, shot }) => {
  const d = dark ? 'dark' : 'light';
  const A = await ev(async D => { document.documentElement.setAttribute('data-theme', D); window.__set = null; t2MergeSettings = async (i, fn) => { const s = {}; fn(s); window.__set = s; return true; }; renderT2Home = async () => {};
    _t2Current = { id: 'E1', name: 'Cup', team_a_name: 'The Shankfathers', team_b_name: 'Team Rats', settings: {} };
    const o = { n: T2_TEAM_AVATARS.length, bad: [] };
    for (const a of T2_TEAM_AVATARS) for (const e of ['png', 'jpg']) { const r = await fetch('assets/event-pics/' + a[0] + '.' + e); if (!r.ok) o.bad.push(a[0] + e); }
    for (const a of BG_TL_READY) { const r = await fetch('assets/trip-logos/' + a[0] + '.webp'); if (!r.ok) o.bad.push(a[0]); }
    o.auto = t2LogoHtml(t2TeamLogo(_t2Current, 'A'), 40); o.rats = t2LogoHtml(t2TeamLogo(_t2Current, 'B'), 40); o.old = t2LogoHtml({ av: 'sharks' }, 40); o.photo = t2LogoHtml({ img: 'data:image/jpeg;base64,AAAA' }, 40);
    const nm = T2_TEAM_KEYS.map(k => t2TeamName({ settings: { teamCount: 12 } }, k)); o.nm = nm; o.wear = nm.filter(x => /event-pics/.test(t2LogoHtml(t2LogoOrAv(null, x), 30))).length;
    t2OpenLogoPicker('A'); await W(900); const T = [...document.querySelectorAll('#t2-logo-panel .t2-av')]; o.tiles = T.length; o.first = T[0].dataset.k; o.w = T[0].getBoundingClientRect().width; o.load = T.filter(t => t.querySelector('img').naturalWidth > 0).length; o.fit = document.querySelector('#t2-logo-panel > div').scrollWidth <= document.querySelector('#t2-logo-panel > div').clientWidth; return o; }, d);
  ok(A.n === 10 && !A.bad.length && A.tiles === 10 && A.load === 10 && A.first === 'shankfathers' && A.w >= 60 && A.fit, tag + ': picker: ten new logos, all load, the one with the team name first', A);
  ok(/shankfathers\.png/.test(A.auto) && /border-radius:0px/.test(A.auto) && /rats\.webp/.test(A.rats) && A.old === '' && /background-image/.test(A.photo), tag + ': a team named like a logo wears it, no box; a photo stays', A);
  ok(new Set(A.nm).size === 12 && A.wear === 10, tag + ': twelve different starting names, ten with a logo', A.nm); await shot('team_' + d + '.jpg');
  await page.tap('#t2-logo-panel .t2-av[data-k="tanked"]'); await page.waitForTimeout(900);
  const S = await ev(async () => { const l = __set && __set.logoA; return { k: l && l.k, img: !!(l && _bgSafeLogoImg(l.img)), len: l && l.img.length, open: !!document.getElementById('t2-logo-panel'), html: t2LogoHtml(l, 40).slice(0, 90), pdf: (await _bgBookLogo(l)).slice(0, 22), bogus: t2LogoHtml({ img: l.img, k: 'x"onerror=1' }, 40).indexOf('onerror') }; });
  ok(S.k === 'tanked' && S.img && S.len < 24000 && !S.open && /tanked\.png/.test(S.html) && S.pdf === 'data:image/png;base64,' && S.bogus < 0, tag + ': picked: saved with a copy for older builds, shows see-through, PDF too', S);
  await ev(async () => { window.isSignedIn = () => true; try { isSignedIn = () => true; } catch (e) {} setEventImg = async (id, u) => { window.__pic = u; return true; }; editEventImageFor('E1'); await W(1500); });
  ok(await page.evaluate(() => document.querySelectorAll('.bg-evpic-b[data-k]').length === BG_EVENT_PICS.length + 10 && ![...document.querySelectorAll('.bg-evpic-b img')].some(i => /team-avatars/.test(i.src))), tag + ': tourney picture sheet: the new ones, none of the old');
  await page.evaluate(() => document.querySelector('.bg-evpic-b[data-k="moose"]').scrollIntoView({ block: 'center' })); await page.waitForTimeout(500); await shot('pic_' + d + '.jpg'); await page.tap('.bg-evpic-b[data-k="moose"]'); await page.waitForTimeout(900);
  const P = await page.evaluate(() => ({ ok: !!window.__pic && _bgEvPicOk(__pic), cut: bgEvCut(window.__pic || ''), is: _bgEvIsCut(bgEvCut(window.__pic || '')), st: _bgEvPicIsStock(window.__pic || 'x,') }));
  ok(P.ok && /event-pics\/moose\.png$/.test(P.cut) && P.is && P.st, tag + ': as a tourney picture it shows without the blue', Object.assign(P, { cut: P.cut.slice(0, 60) }));
  await ev(async () => { const t = { id: 'T1', name: 'Guys trip', place: 'Myrtle Beach, SC', start_date: '2027-04-01', end_date: '2027-04-04', logo: null }; window.__t = t; window.__up = []; window.__down = 0; _bgTxData = () => ({ t, admin: true }); const f = supa.from.bind(supa);
    supa.from = x => { if (x !== 'trips') return f(x); return { update: v => ({ eq: () => ({ select: async () => { __up.push(v); return window.__down ? { error: 1 } : { data: [{ id: 'T1' }] }; } }) }) }; }; bgTripLogoSheet('T1'); await W(1200); });
  const G = await page.evaluate(() => { const a = [...document.querySelectorAll('.bg-tl-a')], r = a[0].getBoundingClientRect(), m = document.querySelector('.bg-tl'); return { n: a.length, f: a[0].dataset.a, w: r.width, h: r.height, load: a.filter(x => x.querySelector('img').naturalWidth > 0).length, on: document.querySelectorAll('.bg-tl-a.is-on').length, mk: document.querySelectorAll('.bg-tl-s.is-on').length, old: document.querySelectorAll('.bg-tl-s[data-s^="a:"]').length, fit: m.scrollWidth <= m.clientWidth }; });
  ok(G.n === 10 && G.f === 'myrtle-beach' && G.w >= 44 && Math.abs(G.w - G.h) < 2 && G.load === 10 && !G.on && G.mk === 1 && !G.old && G.fit, tag + ': trip logo: ten ready-made, the trip\'s own place first', G);
  await page.tap('.bg-tl-a[data-a="las-vegas"]'); await page.waitForTimeout(700); await shot('trip_' + d + '.jpg');
  const H = () => page.evaluate(() => [document.querySelectorAll('.bg-tl-a.is-on').length, document.querySelectorAll('.bg-tl-s.is-on').length].join());
  ok(await H() === '1,0', tag + ': tapped one is marked'); await page.tap('.bg-tl-s[data-s="palm"]'); await page.waitForTimeout(700); ok(await H() === '0,1', tag + ': making your own takes over'); await page.tap('.bg-tl-a[data-a="orlando"]'); await page.waitForTimeout(700);
  await page.evaluate(() => { window.__down = 1; }); await page.tap('.bg-tl-go'); await page.waitForTimeout(700); ok(await page.evaluate(() => !!document.getElementById('bg-tl-ov') && !__t.logo), tag + ': a failed save keeps the sheet open');
  await page.evaluate(() => { window.__down = 0; }); await page.waitForTimeout(1200); await page.tap('.bg-tl-go'); await page.waitForTimeout(700);
  const Z = await ev(async () => { const o = { up: __up[__up.length - 1], open: !!document.getElementById('bg-tl-ov'), html: bgTripLogoHtml(__t) }; bgTripLogoSheet('T1'); await W(700); o.on = (document.querySelector('.bg-tl-a.is-on') || { dataset: {} }).dataset.a; o.rm = !!document.querySelector('.bg-tl-rm'); return o; });
  ok(Z.up.logo.a === 'orlando' && !Z.open && /trip-logos\/orlando\.webp/.test(Z.html) && Z.on === 'orlando' && Z.rm, tag + ': saved, shows on the trip, marked when opened again', Z);
};
require('./_t.js')('qa_v2415_new_logos', [{ vp: 'small', run: run(true) }, { vp: 'main', run: run(false) }]);
