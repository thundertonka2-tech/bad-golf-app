// qa_v2260_t2_details_course.js -- v2260 QA (tourney): a scheduled tourney's details card says "Course: Not set" until a
// course is picked (it printed the tourney's own name as the course).
//   node qa_v2260_t2_details_course.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const R = await p.evaluate(() => {
      showToast = () => {}; t2CanManage = () => true;
      const mk = (course, dc) => ({ kind: 'evSched', evKind: 't2', tid: 'ev1', course: course, t2Tile: { name: 'Senior Sunday', tee: '', grp: 0, who: '' },
        t2Det: { ev: { id: 'ev1', name: 'Senior Sunday', status: 'scheduled', settings: dc ? { dayCourses: { 1: dc } } : {} }, dayId: 'd1', dayNum: 1, date: '2026-12-20', myGid: '', grp: 0 } });
      const row = () => { const ov = document.getElementById('bg-rd-ov'); const m = /Course\s*(.*?)\s*(Start tourney|Bets|BETS)/.exec(ov.innerText.replace(/\s+/g, ' ')); return { course: m ? m[1] : null, start: (ov.querySelector('.bg-rd-start') || {}).textContent, more: (ov.querySelector('.bg-rd-more') || {}).textContent, over: document.documentElement.scrollWidth - window.innerWidth }; };
      const out = {};
      bgOpenT2Details(mk('Senior Sunday', null)); out.none = row();                                              // no course picked: the tile's fallback title
      bgOpenT2Details(mk('Buffalo Creek Golf Club', { id: 'buffalo-creek', name: 'Buffalo Creek Golf Club' })); out.set = row();
      bgOpenT2Details(mk('Buffalo Creek Golf Club', null)); out.legacy = row();                                  // a course passed without a day course: kept
      return out;
    });
    const tag = W + (dark ? ' dark' : '');
    ok(R.none.course === 'Not set', tag + ' no course picked: the row reads "Not set" (not the tourney name)', R.none);
    ok(/^Buffalo Creek Golf Club/.test(R.set.course) && /^Buffalo Creek Golf Club/.test(R.legacy.course), tag + ' a picked course still shows', [R.set, R.legacy]);
    ok(R.none.start === 'Start tourney' && R.none.more === 'Edit tourney', tag + ' Start tourney / Edit tourney unchanged', R.none);
    ok(R.none.over <= 0, tag + ' no sideways overflow', R.none.over);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_t2_details_course ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
