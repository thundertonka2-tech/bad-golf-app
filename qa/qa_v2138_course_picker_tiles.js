// qa/qa_v2138_course_picker_tiles.js -- Tyler 12/01: the round-setup Course card in the tile look
// (mockup A): picked course as a tile with Preview / Change, the list folds away once a course is
// picked, list rows as tiles with Home / Played N× tags and the miles big, links as chips.
//   node qa/qa_v2138_course_picker_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const vis = id => p.evaluate(id => { const e = document.getElementById(id); return !!(e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0); }, id);
    const A = await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const bc = COURSE_LIBRARY.find(c => /^Buffalo Creek Golf Club/i.test(c.name)); const rw = COURSE_LIBRARY.find(c => /Rockwall Golf/i.test(c.name));
      localStorage.setItem(KEY_MY_HOME_COURSE, JSON.stringify({ id: bc.id, name: bc.name })); getMeName = async () => 'Tyler OConnor';
      const rec = [1, 2, 3, 4, 5].map(i => ({ code: 'R' + i, course: bc.name, courseId: bc.id, players: 'Tyler OConnor', date: Date.now() - i * 864e5 })).concat([{ code: 'R9', course: rw.name, courseId: '', players: 'Tyler OConnor', date: Date.now() - 20 * 864e5 }]);
      getRecent = async () => rec.slice(); recentRowHasName = () => true;
      try { await window.openFreshSetupForm(); } catch (e) { switchTab('setup'); }
      await new Promise(r => setTimeout(r, 1800));
      const row = document.querySelector('.setup-sel-row'); const t = document.getElementById('setup-selected-course');
      return { set: row.classList.contains('is-set'), radius: parseFloat(getComputedStyle(row).borderTopLeftRadius), nm: (t.querySelector('.bg-sct-nm') || {}).textContent, sub: (t.querySelector('.bg-sct-sub') || {}).textContent, ico: !!row.querySelector('.bg-sct-ico svg'),
        emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(row.innerText + document.querySelector('.bg-course-actions').innerText) };
    }, dark);
    ok(A.set && A.radius >= 12 && A.ico && A.nm === 'Buffalo Creek Golf Club', 'A1 ' + tag + ' picked course is a tile with an icon box', A);
    ok(/Heath/.test(A.sub) && /Home course/.test(A.sub) && /Played 5×/.test(A.sub), 'A2 ' + tag + ' tile says city, Home course and Played 5×', A.sub);
    ok(!(await vis('setup-course-picker-field')) && await vis('setup-change-course') && await vis('setup-preview-course'), 'A3 ' + tag + ' list folded away; Preview and Change on the tile');
    ok(!A.emoji, 'A4 ' + tag + ' no emoji on the tile or the links', A);
    await p.evaluate(() => document.getElementById('setup-change-course').click()); await p.waitForTimeout(1200);
    const B = await p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const rows = [...document.querySelectorAll('#course-list .course-list-row')];
      return { rows: rows.map(r => ({ nm: N(r.querySelector('.row-name').textContent), tags: [...r.querySelectorAll('.bg-crt')].map(x => N(x.textContent)), radius: parseFloat(getComputedStyle(r).borderTopLeftRadius), sel: r.classList.contains('selected') })),
        labels: [...document.querySelectorAll('#course-list .course-list-group-label')].map(l => N(l.textContent)), search: document.getElementById('course-search').value,
        chips: [...document.querySelectorAll('#setup-course-picker-field .bg-course-actions .bg-btn')].filter(x => x.offsetParent).map(x => ({ t: N(x.textContent), svg: !!x.querySelector('svg'), r: parseFloat(getComputedStyle(x).borderTopLeftRadius) })) }; });
    ok(await vis('setup-course-picker-field') && !(await vis('setup-change-course')) && B.search === '', 'B1 ' + tag + ' Change opens an empty search with the list', B);
    const bc = B.rows.find(r => /Buffalo Creek/.test(r.nm)), rw = B.rows.find(r => /Rockwall Golf/.test(r.nm));
    ok(bc && bc.tags.join() === 'Home,Played 5×' && bc.sel && rw && rw.tags.join() === 'Played 1×' && B.rows.every(r => r.radius >= 12), 'B2 ' + tag + ' rows are tiles with Home / Played N× tags (a round saved by name still counts)', B.rows);
    ok(B.labels.length && B.labels.every(l => /^[A-Za-z]/.test(l)), 'B3 ' + tag + ' group labels without emoji', B.labels);
    ok(B.chips.length >= 2 && B.chips.every(c => c.svg && c.r >= 12) && B.chips.some(c => c.t === 'Request a course') && B.chips.some(c => c.t === 'Report a re-map'), 'B4 ' + tag + ' links are chips with line icons', B.chips);
    await p.fill('#course-search', 'rockwall'); await p.waitForTimeout(1500);
    const pick = await p.evaluate(() => { const r = [...document.querySelectorAll('#course-list .course-list-row[data-course-id]')].find(x => /Rockwall Golf/.test(x.textContent)); const nm = r && r.querySelector('.row-name').textContent; if (r) r.click(); return nm; });
    await p.waitForTimeout(1500);
    const C = await p.evaluate(() => ({ nm: (document.querySelector('.bg-sct-nm') || {}).textContent, sub: (document.querySelector('.bg-sct-sub') || {}).textContent, over: document.documentElement.scrollWidth > innerWidth + 1 }));
    ok(pick && C.nm === pick && /Played 1×/.test(C.sub) && !/Home/.test(C.sub) && !(await vis('setup-course-picker-field')) && await vis('setup-change-course'), 'C1 ' + tag + ' picking a course updates the tile and folds the list again', { pick, C });
    // live edit: the course picker stays behind Change course (v1837 rules)
    const D = await p.evaluate(async () => { document.body.classList.add('editing-live', 'live-course-ok'); updateSetupGates(); await new Promise(r => setTimeout(r, 200));
      const f = document.getElementById('setup-course-picker-field'), c = document.getElementById('setup-change-course');
      const r = { field: getComputedStyle(f).display, change: getComputedStyle(c).display }; document.body.classList.remove('editing-live', 'live-course-ok'); return r; });
    ok(D.field === 'none' && D.change !== 'none', 'D1 ' + tag + ' live round edit: picker hidden, Change shown', D);
    ok(!C.over, 'D2 ' + tag + ' nothing runs sideways', C);
    if (W === 390) await p.locator('#setup-card-course').screenshot({ path: '/tmp/v2138_qa.png' }).catch(() => {});
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
