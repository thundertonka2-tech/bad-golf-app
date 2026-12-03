// qa/qa_v2200_livenow_tiles.js -- Live now: one tile per player (photo, name, gross, net).
//   node qa/qa_v2200_livenow_tiles.js golf-app.html [shot.png]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3];
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const dark of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 700 } }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(3000); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal,.modal.show{display:none!important}' });
    const S = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const mk = col => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 48, 48); x.fillStyle = '#fff'; x.fillRect(12, 12, 24, 24); return c.toDataURL('image/jpeg', 0.8); };
      const AV = mk('#c33');
      const now = Date.now(); const sc = (a) => { const r = Array(18).fill(null); a.forEach((v, i) => r[i] = v); return r; };
      const g = { code: 'LIVE1', course: 'Aroostook Golf Course', players: [{ id: 'a', name: 'Apple Test', firstName: 'Apple', lastName: 'Test', hcp: 0, avatar: AV }, { id: 'b', name: 'IDrive Bombs', firstName: 'IDrive', lastName: 'Bombs', hcp: 9 }, { id: 'c', name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', hcp: 4 }], scores: { a: sc([4, 4]), b: sc([3, 2]), c: [] }, pars: Array(18).fill(4), games: {}, updatedAt: now };
      supaReady = true; supaOnline = true;
      supa = { from: () => { const q = { select: () => q, not: () => q, order: () => q, limit: async () => ({ data: [{ code: 'LIVE1', data: g, updated_at: new Date(now).toISOString() }] }) }; return q; } };
      friendNameSet = async () => new Set(['apple test', 'idrive bombs', 'kevin wells'].map(x => normalizeNameSegment(x)));
      bgAmInRound = () => false; getSharedTombstones = async () => ({ rounds: new Set() });
      document.querySelectorAll('.panel.active').forEach(x => x.classList.remove('active')); document.getElementById('panel-home').classList.add('active');
      await renderCrewLive();
      const card = document.getElementById('home-livenow-card'); card.style.display = ''; card.scrollIntoView();
      const tiles = [...document.querySelectorAll('#crew-live .bg-lv-p')];
      const r = tiles.map(t => ({ nm: t.querySelector('.bg-lv-nm').textContent, g: (t.querySelector('.bg-lv-g') || {}).textContent || '', n: (t.querySelector('.bg-lv-n') || {}).textContent || '', img: !!t.querySelector('img'), av: !!t.querySelector('.bg-lv-av'), w: t.getBoundingClientRect().width, sw: t.scrollWidth, cw: t.clientWidth }));
      return { r, btn: !!document.querySelector('#crew-live .crew-spectate-btn') };
    }, dark);
    const tag = dark ? 'dark' : 'light';
    ok(S.r.length === 3, '1 ' + tag + ' a tile per player', S.r);
    ok(S.r.length === 3 && S.r[0].img && S.r[1].av && !S.r[1].img, '2 ' + tag + ' photo when set, initials circle otherwise', S.r);
    ok(S.r.length === 3 && S.r[0].g === '8' && S.r[1].g === '5' && (S.r[1].n === '' || /net/.test(S.r[1].n)) && /no score yet/.test(S.r[2].n), '3 ' + tag + ' gross big, net under, "no score yet" before a score', S.r);
    ok(S.r.every(x => x.sw <= x.cw + 1), '4 ' + tag + ' nothing overflows', S.r);
    ok(S.btn, '5 ' + tag + ' Spectate button still there', S.btn);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    if (SHOT && !dark) await (await p.$('#home-livenow-card')).screenshot({ path: SHOT });
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2200_livenow_tiles ' + (n - fails.length) + '/' + n);
  process.exit(fails.length ? 1 : 0);
})();
