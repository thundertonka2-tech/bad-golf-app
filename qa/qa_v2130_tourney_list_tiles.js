// qa/qa_v2130_tourney_list_tiles.js -- Tyler 12/1: Tournaments tab, collapsed event rows as tiles.
//   node qa/qa_v2130_tourney_list_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const T = [['t1', 'Sr Sunday Invitational', '2026-11-30'], ['t2', 'Kerbo Group - Saturday', '2026-11-28'], ['t3', 'Frosty Post Turkey Day', '2026-11-27'], ['t4', 'TEST - Sunday Best Ball (fake scores) with a much longer name than usual', '2026-11-22']];
      _authUser = { id: 'me' }; isSignedIn = () => true; supa = {};
      t2ListMine = async () => T.map(x => ({ id: x[0], name: x[1], status: x[0] === 't1' ? 'live' : x[0] === 't2' ? 'setup' : 'complete', num_days: 1, created_at: x[2] + 'T10:00:00Z', created_by: 'me', settings: {} }));
      getEventImgs = async () => ({ t2: 'avatars/' + 'x.png' });
      _bgRead = async () => ({ ok: true, data: T.map(x => ({ tournament_id: x[0], day_number: 1, play_date: x[2] })) });
      window._t2ShowPast = true;
      try { switchTab('tourneys'); } catch (e) {}
      try { await Promise.race([renderT2List(), new Promise(r => setTimeout(r, 5000))]); } catch (e) { return { err: String(e) }; }
      await new Promise(r => setTimeout(r, 400));
      const Rc = e => e.getBoundingClientRect(); const host = document.getElementById('t2-list');
      const rows = [...host.querySelectorAll('.t2-collapsed-row')].filter(r => r.offsetParent && r.querySelector('.t2-crow-ttl, .bg-rt-cn'));   // v2185+: event rows use the Rounds tile (.bg-rt)
      return { rows: rows.map(r => ({ tile: r.classList.contains('bg-t2t') || r.classList.contains('bg-rt'), mon: (r.querySelector('.bg-rt-mon') || {}).textContent, day: (r.querySelector('.bg-rt-day') || {}).textContent, ttl: r.querySelector('.t2-crow-ttl, .bg-rt-cn').textContent,
        thumb: !r.querySelector('.bg-rt-date'), pill: (r.querySelector('.bg-pill') || {}).textContent, meta: (r.querySelector('.t2-crow-meta, .bg-rt-sub, .bg-rt-ppl') || {}).textContent, all: r.innerText, radius: getComputedStyle(r).borderTopLeftRadius,
        ttlFs: getComputedStyle(r.querySelector('.t2-crow-ttl, .bg-rt-cn')).fontSize, ttlLines: Math.round(r.querySelector('.t2-crow-ttl, .bg-rt-cn').getBoundingClientRect().height / parseFloat(getComputedStyle(r.querySelector('.t2-crow-ttl, .bg-rt-cn')).lineHeight || 18.75)), inside: Rc(r).right <= Rc(host).right + 0.5 })),
        sx: document.documentElement.scrollWidth > innerWidth + 1 };
    })()`);
    const Rw = R.rows || [];
    ok(Rw.length >= 3 && Rw.every(x => x.tile && x.radius === '16px'), tag + ': event rows are tiles', R);
    ok(Rw[0] && Rw[0].mon === 'NOV' && Rw[0].day === '30', tag + ': date block = first play day', Rw[0]);
    ok(Rw.every(x => parseFloat(x.ttlFs) >= 14 && x.ttlLines <= 2), tag + ': name 14px+, at most 2 lines (v2283 Home round tile)', Rw.map(x => [x.ttlFs, x.ttlLines]));
    ok(Rw.every(x => !x.thumb), tag + ': every event leads with its date block (v2283 Home round tile; the picture thumb is gone)', Rw.map(x => x.thumb));
    ok(Rw.length === 4 && /Live/.test(Rw.map(x => x.pill).join()) && /Scheduled/.test(Rw.map(x => x.pill).join()) && /Finished/.test(Rw.map(x => x.pill).join()), tag + ': live, scheduled and finished all start folded (Tyler 12/26)', Rw.map(x => [x.pill, x.meta]));
    ok(Rw.every(x => x.inside) && !R.sx, tag + ': nothing past the edge, nothing sideways');
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#t2-list').screenshot({ path: '/tmp/v2130_t2_' + W + (dark ? '_dark' : '') + '.png' }).catch(() => {});
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2130 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
