// qa/qa_v2200_livenow_tiles.js -- Live now: the shared scorecard tiles (v2293): place, photo, gross to par big, net under it, tap for the card.
//   node qa/qa_v2200_livenow_tiles.js golf-app.html [shot.png]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3];
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const dark of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: dark ? 320 : 390, height: 900 } }); await ctx.route(/supabase\.co/, r => r.abort());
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
      const read = () => [...document.querySelectorAll('#crew-live .bg-ss-card')].map(t => ({ nm: t.querySelector('.bg-ss-name').textContent, big: t.querySelector('.bg-ss-big').textContent, sub: t.querySelector('.bg-ss-sub').textContent, rank: t.querySelector('.bg-ss-rank').textContent, img: !!t.querySelector('.bg-ss-av img'), src: ((t.querySelector('.bg-ss-av img') || {}).src || '').slice(-60), mine: AV.slice(-60), av: !!t.querySelector('.bg-ss-av'), open: t.classList.contains('bg-ss-open'), h: t.querySelector('.bg-ss-row').getBoundingClientRect().height, sw: t.scrollWidth, cw: t.clientWidth }));
      const r = read(); window.__opened = []; openCrewRound = c => window.__opened.push(c);
      const was = JSON.stringify(_bgScStand.open);
      document.querySelectorAll('#crew-live .bg-ss-row')[1].click(); const r2 = read(); const holes = document.querySelectorAll('#crew-live .bg-ss-open .bg-ss-cell').length;
      document.querySelector('#crew-live .bg-ss-open .bg-ss-cell').click();
      await renderCrewLive(); const r3 = read(); const opened = window.__opened.slice(), leak = JSON.stringify(_bgScStand.open) !== was;
      document.querySelector('#crew-live .crew-live-row').click(); const rowTap = window.__opened.length - opened.length;
      const key = () => { const k = document.querySelector('#crew-live .bg-ss-key'); return k ? getComputedStyle(k).display !== 'none' : false; }; const keyOpen = key(); document.querySelector('#crew-live .bg-ss-open .bg-ss-row').click(); const keyShut = key();
      // scramble: one ball per team
      const keep = [g.games, g.scores]; g.games = { scramble: { teamMode: '2man', teamA: ['a', 'b'], teamB: ['c'] } }; g.scrambleData = { 1: { teamA: 3, teamB: 5 }, 2: { teamA: 4, teamB: 4 } }; g.scores = {}; await renderCrewLive(); const tm = read(); g.games = keep[0]; g.scores = keep[1]; delete g.scrambleData; await renderCrewLive();
      return { r, r2, r3, holes, opened, leak, rowTap, keyOpen, keyShut, tm, pars: g.pars.slice(0, 2), side: document.documentElement.scrollWidth - innerWidth, btn: !!document.querySelector('#crew-live .crew-spectate-btn') };
    }, dark);
    const tag = dark ? 'dark' : 'light';
    const by = n => S.r.find(x => x.nm.indexOf(n) === 0) || {};
    ok(S.r.length === 3, '1 ' + tag + ' a tile per player', S.r);
    ok(by('Apple').img && by('Apple').src === by('Apple').mine && by('IDrive').av && by('IDrive').src !== by('Apple').mine, '2 ' + tag + ' his own photo when set, the default golfer (or initials) otherwise', S.r);   // v2369: default golfer since 12/21
    ok(S.r.slice(0, 2).every(x => /^(E|[+\u2212]\d+)$/.test(x.big) && /gross/.test(x.sub) && x.rank) && S.r[2].big === '\u2014' && S.r[2].sub === 'No scores yet', '3 ' + tag + ' score to par big, gross under it, dash before a score', S.r);
    ok(S.r.every(x => x.sw <= x.cw + 1 && x.h >= 44) && S.side <= 0, '4 ' + tag + ' nothing overflows', S.r);
    ok(S.r.every(x => !x.open) && S.r2.filter(x => x.open).length === 1 && S.r2[1].open && S.holes === 18, '6 ' + tag + ' closed to start, a tap opens that card', [S.r2, S.holes]);
    ok(S.r3[1].open && !S.opened.length && !S.leak, '7 ' + tag + ' stays open through a refresh, does not open the round or the Score screen card', [S.opened, S.leak]);
    ok(S.rowTap === 1, '8 ' + tag + ' tapping outside the tiles still opens the live view', S.rowTap); ok(S.keyOpen && !S.keyShut, '9 ' + tag + ' colour key only with a card open', [S.keyOpen, S.keyShut]);
    ok(S.tm.length === 2 && /&/.test(S.tm.find(x => x.rank === '1').nm) && S.tm.every(x => /^(E|[+\u2212]\d+)$/.test(x.big)), '10 ' + tag + ' scramble shows a tile per team', S.tm);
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
