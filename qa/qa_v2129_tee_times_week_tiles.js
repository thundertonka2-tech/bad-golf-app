// qa/qa_v2129_tee_times_week_tiles.js -- Tyler 12/1: Tee Times week view, one tile per day.
//   node qa/qa_v2129_tee_times_week_tiles.js golf-app.html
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
      try { switchTab('times'); } catch (e) {}
      try { await renderTimes(); } catch (e) {}   // injects the tee-times CSS
      const today = _timesToday(); window._timesCurD = new Date(today);
      const ymd = _timesYmd(today); const t2 = new Date(today); t2.setDate(t2.getDate() + (t2.getDay() === 6 ? -1 : 1)); const ymd2 = _timesYmd(t2);
      const byDay = {}; byDay[ymd] = [{ id: 'a1', type: 'teetime', visibility: 'public', time: '08:10', course: 'Buffalo Creek Golf Club', groupSize: 4, players: 'Tyler OConnor, Kevin Wells' }, { id: 'a2', type: 'teetime', visibility: 'private', time: '13:30', course: 'The Shores Country Club', groupSize: 4, players: '' }];
      const host = document.createElement('div'); host.id = 'qa-tw'; host.innerHTML = _timesRenderWeek(byDay);
      const panel = document.getElementById('panel-times'); panel.innerHTML = ''; panel.appendChild(host); panel.style.display = 'block'; panel.classList.add('active');
      await new Promise(r => setTimeout(r, 200));
      const Rc = e => e.getBoundingClientRect();
      const days = [...host.querySelectorAll('.times-wk-day')].map(d => ({ cls: d.className, wd: (d.querySelector('.bg-tw-wdn') || {}).textContent, sub: (d.querySelector('.bg-tw-sub') || {}).textContent, mon: (d.querySelector('.bg-tw-mon') || {}).textContent, dn: (d.querySelector('.bg-tw-dnum') || {}).textContent,
        add: !!d.querySelector('.times-wk-add'), rows: d.querySelectorAll('.times-row').length, empty: !!d.querySelector('.times-wk-empty'), radius: getComputedStyle(d).borderTopLeftRadius, border: getComputedStyle(d).borderTopStyle,
        inside: Rc(d).right <= Rc(host).right + 0.5 && (!d.querySelector('.times-wk-add') || Rc(d.querySelector('.times-wk-add')).right <= Rc(d).right + 0.5), h: Math.round(Rc(d).height) }));
      return { days, ymd, sx: document.documentElement.scrollWidth > innerWidth + 1, todayBg: getComputedStyle(host.querySelector('.is-today .bg-tw-date')).backgroundColor, otherBg: getComputedStyle(host.querySelector('.bg-tw:not(.is-today) .bg-tw-date')).backgroundColor };
    })()`);
    const D = R.days; const td = D.find(x => /is-today/.test(x.cls));
    ok(D.length === 7 && D.every(x => /bg-tw/.test(x.cls) && x.radius === '16px' && x.border === 'solid'), tag + ': seven day tiles', D.map(x => x.cls));
    ok(td && /^Today · /.test(td.sub) && /2 tee times$/.test(td.sub) && (W < 375 || / · [A-Z][a-z]{2} \d+ · /.test(' ' + td.sub.slice(5))) && td.rows === 2 && td.add, tag + ': today tile: "Today · Dec 1 · 2 tee times", rows inside, + Add', td);
    ok(R.todayBg !== R.otherBg, tag + ': today\'s date block is filled', [R.todayBg, R.otherBg]);
    ok(D.filter(x => !/is-today/.test(x.cls) && x.rows === 0).every(x => /No tee times$/.test(x.sub) && !x.empty && x.h <= 80), tag + ': empty days = one compact tile saying "No tee times"', D.map(x => [x.sub, x.h]));
    ok(D.every(x => /^[A-Z]{3,}\.?$/.test(x.mon) && +x.dn >= 1 && x.wd), tag + ': date block + weekday on every tile', D.map(x => [x.mon, x.dn, x.wd]));
    ok(D.filter(x => /is-past/.test(x.cls)).every(x => !x.add), tag + ': past days have no + Add');
    ok(D.every(x => x.inside) && !R.sx, tag + ': nothing past the tile edge, nothing sideways');
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#qa-tw').screenshot({ path: '/tmp/v2129_times_' + W + (dark ? '_dark' : '') + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2129 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
