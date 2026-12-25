// qa/qa_v2393_event_pictures.js -- Tyler 12/25: saved pictures on Name & logo. Group pictures, saved ones, team pictures, my own photo; one tap sets it.
// Needs http (a file:// canvas is tainted): BG_URL=http://127.0.0.1:8790/golf-app.html node qa/qa_v2393_event_pictures.js [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const URL = process.env.BG_URL || 'http://127.0.0.1:8790/golf-app.html', SHOT = process.argv[2] || '/tmp'; const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const [W, H, dark] of [[390, 844, false], [320, 640, true], [844, 390, false]]) {
    const tag = W + 'x' + H; const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co|jsdelivr/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); await p.goto(URL); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, 64, 64); const mine = c.toDataURL('image/jpeg'); x.fillStyle = '#3a3'; x.fillRect(0, 0, 64, 64); const theirs = c.toDataURL('image/jpeg');
      const E1 = '11111111-1111-4111-8111-111111111111', E2 = '22222222-2222-4222-8222-222222222222';
      window.__cloud = { [E2]: theirs }; window.__pics = [{ id: 'p1', owner: 'me', img: mine }, { id: 'p2', owner: 'friend', img: theirs }]; window.__noTable = false; window.__refuse = false;
      isSignedIn = () => true; _authUser = { id: 'me' }; isAdmin = () => false; t2CanManage = () => true; supaOnline = true; supaReady = true;
      const q = (tbl) => { const o = { f: {} }; const done = () => { if (tbl === 'event_pics') { if (window.__noTable) return { data: null, error: { code: '42P01' } }; if (o.del) { const g = window.__pics.filter(z => z.id === o.f.id); window.__pics = window.__pics.filter(z => z.id !== o.f.id); return { data: g, error: null }; } return { data: window.__pics, error: null }; }
          if (tbl === 'tournaments') return { data: o.one ? { name: 'SR SUNDAY INVITATIONAL 12/27' } : [{ id: E2, name: 'Old event' }], error: null };
          return { data: o.one ? { data: JSON.parse(JSON.stringify(window.__cloud)) } : [], error: null }; };
        const h = { select: () => h, order: () => h, limit: () => h, in: () => h, eq: (k, v) => { o.f[k] = v; return h; }, maybeSingle: () => { o.one = 1; return h; }, delete: () => { o.del = 1; return h; },
          insert: r => { if (tbl === 'event_pics' && !window.__noTable) window.__pics.unshift(Object.assign({ id: 'n' + Math.random(), owner: 'me' }, r)); return Promise.resolve({ error: null }); },
          upsert: r => { if (window.__refuse) return Promise.resolve({ error: { code: '42501', message: 'refused' } }); window.__sent = r.data; window.__cloud = r.data; return Promise.resolve({ error: null }); }, then: (a, z) => Promise.resolve(done()).then(a, z) }; return h; };
      supa = { from: q, rpc: () => Promise.resolve({ data: null, error: {} }), auth: { getSession: async () => ({ data: {} }) } };
      window.__toasts = []; showToast = m => { window.__toasts.push(m); };
      window.__E1 = E1; _t2Current = { id: E1, name: 'SR SUNDAY INVITATIONAL 12/27', settings: {} }; await openT2IdentityEditor(_t2Current);
    }, dark);
    await p.tap('#t2id-pick'); await p.waitForSelector('#bg-evpic-ov .bg-evpic-b'); await p.waitForTimeout(900);
    const R = await p.evaluate(async () => { const o = document.getElementById('bg-evpic-ov'), s = o.querySelector('.bg-evpic').getBoundingClientRect(), im = [...o.querySelectorAll('img')]; im.forEach(i => i.loading = 'eager'); await new Promise(r => setTimeout(r, 900));
      const c = [...o.querySelectorAll('.bg-evpic-b')], g = c.map(z => z.getBoundingClientRect()); const top = document.elementFromPoint(innerWidth / 2, s.top + s.height / 2);
      return { first: c[0].getAttribute('aria-label'), n: c.length, loaded: im.filter(i => i.naturalWidth > 0).length, saved: o.querySelectorAll('.bg-evpic-sv .bg-evpic-b').length, svShown: !o.querySelector('.bg-evpic-sv').hidden, x: o.querySelectorAll('.bg-evpic-x').length, min: Math.min(...g.map(z => Math.min(z.width, z.height))), sq: g.every(z => Math.abs(z.width - z.height) < 1.5), fits: g.every(z => z.left >= 0 && z.right <= innerWidth), sx: document.documentElement.scrollWidth > innerWidth + 1, front: !!(top && top.closest('#bg-evpic-ov')), priv: !o.querySelector('.bg-evpic-pv').hidden }; });
    ok(R.first === 'Senior Sunday', tag + ' the picture that fits the name comes first', R.first); ok(R.n === 28 && R.loaded === 28, tag + ' 4 group + 2 saved + 22 team, all load', R); ok(R.saved === 2 && R.svShown && R.x === 1 && R.priv, tag + ' saved ones show once each, only mine has a delete', R);
    ok(R.min >= 80 && R.sq && R.fits && !R.sx && R.front, tag + ' big square tiles, nothing off screen, on top', R); await p.screenshot({ path: SHOT + '/v2393_' + tag + '.png' });
    await p.tap('#bg-evpic-ov .bg-evpic-x'); await p.waitForTimeout(200); ok(await p.evaluate(() => window.__pics.length === 1 && document.querySelectorAll('.bg-evpic-sv .bg-evpic-b').length === 1), tag + ' delete removes mine in one tap');
    await p.tap('#bg-evpic-ov .bg-evpic-b'); await p.waitForTimeout(900);
    const S = await p.evaluate(() => ({ closed: !document.getElementById('bg-evpic-ov'), keys: Object.keys(window.__sent || {}).length, mine: _bgEvPicOk((window.__sent || {})[window.__E1]), stock: _bgEvPicIsStock((window.__sent || {})[window.__E1] || ''), kb: Math.round(((window.__sent || {})[window.__E1] || '').length / 1024), prev: document.getElementById('t2id-img').style.backgroundImage.slice(0, 20), toast: window.__toasts.slice(-1)[0] }));
    ok(S.closed && S.keys === 2 && S.mine && S.stock && S.kb < 90 && /data:image/.test(S.prev) && S.toast === 'Picture saved', tag + ' one tap sets it, other events untouched, preview updates', S); await p.screenshot({ path: SHOT + '/v2393_after_' + tag + '.png' });
    if (W === 390) {
      const dec = await p.evaluate(() => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = window.__cloud[window.__E1]; })); ok(dec === 256, 'the saved picture still opens', dec);
      await p.tap('#t2id-pick'); await p.waitForSelector('#bg-evpic-ov .bg-evpic-f', { state: 'attached' }); await p.waitForTimeout(400); await p.setInputFiles('#bg-evpic-ov .bg-evpic-f', path.join(__dirname, '..', 'BadGolfIcon.jpg')); await p.waitForTimeout(1200);
      ok(await p.evaluate(() => !document.getElementById('bg-evpic-ov') && window.__pics.length === 2 && window.__pics[0].img === window.__cloud[window.__E1]), 'my own photo is set and kept in Saved pictures');
      await p.evaluate(() => { window.__refuse = true; window.__toasts = []; }); const was = await p.evaluate(() => window.__cloud[window.__E1]); await p.tap('#t2id-pick'); await p.waitForSelector('#bg-evpic-ov .bg-evpic-b'); await p.waitForTimeout(300); await p.tap('#bg-evpic-ov .bg-evpic-b'); await p.waitForTimeout(3200);
      const F = await p.evaluate(async w => ({ t: window.__toasts, open: !!document.getElementById('bg-evpic-ov'), local: (await getEventImg(window.__E1)) === w, dirty: !!_singletonDirty[KEY_EVENT_IMGS] }), was); ok(F.t.some(x => /Couldn't save the picture/.test(x)) && !F.t.includes('Picture saved') && F.open && F.local && !F.dirty, 'a refused save says so and changes nothing', F);
      await p.tap('.bg-evpic-no'); await p.evaluate(() => { window.__refuse = false; document.getElementById('t2-identity-ov').remove(); return openT2IdentityEditor(_t2Current); }); await p.tap('#t2id-clear'); await p.waitForTimeout(700); ok(await p.evaluate(async () => window.__cloud[window.__E1] === '' && (await getEventImg(window.__E1)) === '' && Object.values(window.__cloud).filter(Boolean).length === 1), 'Remove clears it in the cloud too');
      await p.evaluate(() => { window.__noTable = true; }); await p.tap('#t2id-pick'); await p.waitForSelector('#bg-evpic-ov .bg-evpic-b'); await p.waitForTimeout(600); const T = await p.evaluate(() => ({ s: document.querySelectorAll('.bg-evpic-sv .bg-evpic-b').length, x: document.querySelectorAll('.bg-evpic-x').length, pv: document.querySelector('.bg-evpic-pv').hidden })); ok(T.s === 1 && T.x === 0 && T.pv, 'without the new table: pictures on my events still show, no promise about saving', T);
    }
    ok(!errs.length, tag + ' no page errors', errs); await ctx.close();
  }
  await b.close(); console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2393_event_pictures ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})();
