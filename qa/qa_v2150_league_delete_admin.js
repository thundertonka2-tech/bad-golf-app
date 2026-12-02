// qa/qa_v2150_league_delete_admin.js -- Tyler 12/02: "I need a way to delete these leagues." An app admin gets the
// Delete tile on a league somebody else created; a regular member still does not.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const run = (admin) => p.evaluate(async (admin) => {
    _authUser = { id: 'me' }; isSignedIn = () => true; try { localStorage.removeItem('golf:lg:collapsed'); } catch (e) {}
    _authRole = admin ? 'admin' : 'player';
    const SEASONS = [{ id: 's1', name: 'Season 1', status: 'planning', schedule_mode: 'weekly', start_date: '2026-11-30', settings: { competition_mode: 'field', base_holes: 18, weeks: 12 }, league_id: 'L1', created_by: 'someone-else', leagues: { name: 'Sunday Scramble', logo: null } },
                     { id: 's2', name: 'Fall', status: 'complete', schedule_mode: 'weekly', start_date: '2026-09-02', settings: {}, league_id: 'L2', created_by: 'someone-else', leagues: { name: 'Old League', logo: null } }];
    const WEEKS = [{ id: 'w1', season_id: 's1', week_number: 1, status: 'scheduled', date: '2026-11-30', course_id: 'c1', format_config: {} }];
    const q = (data) => { const o = { select() { return o; }, order() { return o; }, in() { return o; }, eq() { return o; }, then(r, j) { return Promise.resolve({ data, error: null }).then(r, j); } }; return o; };
    supa = { from(t) { return q(t === 'league_weeks' ? WEEKS : []); }, rpc() { return Promise.resolve({ data: [], error: null }); } };
    _bgRead = async (mk, label) => (/renderLeague/.test(String(label)) ? { ok: true, data: SEASONS.map(x => Object.assign({}, x)) } : { ok: true, data: [] });
    try { lgAutoOpenAndSweep = () => {}; } catch (e) {}
    try { lgEnterTab(); } catch (e) {}
    window._lgShut = {}; window._lgExpanded = { s1: true, s2: true };   // v2151
    await Promise.race([renderLeague(), new Promise(r => setTimeout(r, 6000))]); await new Promise(r => setTimeout(r, 300));
    let called = null; lgDelete = (id) => { called = id; };
    const t = document.querySelector('.lg-row-trash'); if (t) t.click();
    return { trash: !!t, done: !!document.querySelector('.lg-row-del'), called };
  }, admin);
  const A = await run(true), U = await run(false);
  ok(A.trash && A.called === 's1' && A.done, 'A app admin: Delete tile on an open league and the trash on a finished one', A);
  ok(!U.trash && !U.done, 'B a member who did not create it: no Delete', U);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
