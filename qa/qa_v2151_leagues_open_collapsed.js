// qa/qa_v2151_leagues_open_collapsed.js -- Tyler 12/02: leagues page opens with every league collapsed.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const R = await p.evaluate(async () => {
    _authUser = { id: 'me' }; isSignedIn = () => true; try { localStorage.removeItem('golf:lg:collapsed'); bgCanSeeLeague = () => true; } catch (e) {}
    const SEASONS = [{ id: 's1', name: 'Season 1', status: 'active', schedule_mode: 'weekly', start_date: '2026-11-30', settings: { competition_mode: 'field', weeks: 12 }, league_id: 'L1', created_by: 'me', leagues: { name: 'Sunday Scramble', logo: null } },
                     { id: 's2', name: 'Season 1', status: 'planning', schedule_mode: 'weekly', start_date: '2026-11-28', settings: { weeks: 12 }, league_id: 'L2', created_by: 'me', leagues: { name: 'Test League', logo: null } }];
    const q = (data) => { const o = { select() { return o; }, order() { return o; }, in() { return o; }, eq() { return o; }, then(r, j) { return Promise.resolve({ data, error: null }).then(r, j); } }; return o; };
    supa = { from() { return q([]); }, rpc() { return Promise.resolve({ data: [], error: null }); } };
    _bgRead = async (mk, label) => (/renderLeague/.test(String(label)) ? { ok: true, data: SEASONS.map(x => Object.assign({}, x)) } : { ok: true, data: [] });
    try { lgAutoOpenAndSweep = () => {}; } catch (e) {}
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const st = () => ({ open: document.querySelectorAll('#league-body .bg-lgx').length, shut: document.querySelectorAll('#league-body .lg-collapsed-row').length });
    switchTab('home'); await wait(300); window._lgExpanded = { s1: true };   // left over from an earlier visit
    switchTab('league'); await wait(1200); const a = st();
    document.querySelector('#league-body .lg-collapsed-row[data-id="s1"]').click(); await wait(1200); const b2 = st();
    await renderLeague(); await wait(400); const c = st();
    switchTab('home'); await wait(300); switchTab('league'); await wait(1200); const d = st();
    return { a, b2, c, d };
  });
  ok(R.a.open === 0 && R.a.shut === 2, 'A coming to Leagues: every league collapsed (even an active one / one opened last visit)', R.a);
  ok(R.b2.open === 1 && R.b2.shut === 1, 'B tapping one opens it', R.b2);
  ok(R.c.open === 1, 'C it stays open while you are on the page', R.c);
  ok(R.d.open === 0 && R.d.shut === 2, 'D leave and come back: collapsed again', R.d);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
