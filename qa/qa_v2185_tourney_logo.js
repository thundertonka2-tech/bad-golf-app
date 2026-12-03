// qa/qa_v2185_tourney_logo.js -- (setup from qa_v2136) Tyler 12/01: "can we give this a new look and feel as well?"
// The open tournament card on the Tournaments tab as a tile stack (mockup A): green event tile with the
// date block and first tee big, icon tiles, Invite / Event page rows, group tiles (tee time big, circles +
// full names, your group ringed), day tiles on a multi-day event. Real Chromium, 390 light / 320 dark.
//   node qa/qa_v2136_tourney_card_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      _authUser = { id: 'me' }; isSignedIn = () => true; supa = {}; try { localStorage.setItem(KEY_ME, 'Tyler OConnor'); } catch (e) {}
      const EV = [
        { id: 'e1', name: 'Buffalo Creek Golf Club', status: 'scheduled', num_days: 1, created_at: '2026-12-01T10:00:00Z', created_by: 'me', commissioner_id: 'me', settings: { pageKey: 'ABCDEFGHJKLMNP' } },
        { id: 'e2', name: 'Kerbo Weekend', status: 'live', num_days: 2, created_at: '2026-11-20T10:00:00Z', created_by: 'me', commissioner_id: 'me', settings: {} } ];
      const DAYS = [{ id: 'd1', tournament_id: 'e1', day_number: 1, play_date: '2026-12-06', status: 'scheduled' }, { id: 'd21', tournament_id: 'e2', day_number: 1, play_date: '2026-12-12', status: 'complete' }, { id: 'd22', tournament_id: 'e2', day_number: 2, play_date: '2026-12-13', status: 'scheduled' }];
      t2ListMine = async () => EV.map(x => Object.assign({}, x)); getEventImgs = async () => ({ e1: 'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22><rect width=%2240%22 height=%2240%22 fill=%22%231d5fd0%22/></svg>' });
      _bgRead = async () => ({ ok: true, data: DAYS.map(x => Object.assign({}, x)) });
      t2CanManage = () => true; try { t2AllGroupsFinished = async () => false; } catch (e) {}
      const card = (rows) => ({ any: true, nH: 18, rows });
      const INF = {
        e1: [ { gid: 'g1', groupNumber: 1, day: 1, dayId: 'd1', tid: 'e1', teeTime: '7:00 AM', started: false, finished: false, isMine: true, isScorer: true, gameCode: 'C1', memberNames: ['Tyler OConnor', 'Josh Varnado', 'Steve Miller'] },
              { gid: 'g2', groupNumber: 2, day: 1, dayId: 'd1', tid: 'e1', teeTime: '7:10 AM', started: false, finished: false, isMine: false, gameCode: 'C2', memberNames: ['Frank Lopez', 'Larry Perkins', 'Kevin Wells'] } ],
        e2: [ { gid: 'h1', groupNumber: 1, day: 1, dayId: 'd21', tid: 'e2', teeTime: '8:00 AM', started: true, finished: true, isMine: true, gameCode: 'K1', memberNames: ['Tyler OConnor', 'Gregory Jackson'], card: card([{ name: 'Tyler OConnor', thru: 18, gross: 84, net: 79 }, { name: 'Gregory Jackson', thru: 18, gross: 88, net: 80 }]) },
              { gid: 'h2', groupNumber: 2, day: 1, dayId: 'd21', tid: 'e2', teeTime: '8:10 AM', started: true, finished: false, isMine: false, gameCode: 'K2', memberNames: ['Kevin Wells', 'Britt Hogland'], card: card([{ name: 'Kevin Wells', thru: 11, gross: 50, net: 44 }, { name: 'Britt Hogland', thru: 11, gross: 47, net: 44 }]) },
              { gid: 'h3', groupNumber: 1, day: 2, dayId: 'd22', tid: 'e2', teeTime: '9:00 AM', started: false, finished: false, isMine: true, gameCode: '', memberNames: ['Tyler OConnor', 'Gregory Jackson'] } ] };
      _t2AllGroupsInfo = async (t) => (INF[t.id] || []).map(x => Object.assign({}, x));
      window._t2Expanded = new Set(['e1', 'e2']); window._t2UserCollapsed = new Set(); window._t2GrpOpen = {}; window._t2ShowPast = true;
      try { switchTab('tourneys'); } catch (e) {}
      await Promise.race([renderT2List(), new Promise(r => setTimeout(r, 6000))]); await new Promise(r => setTimeout(r, 600));
    }, dark);
    await p.waitForFunction(() => document.querySelectorAll('#t2-list .bg-t2x').length === 2 && document.querySelectorAll('#t2-list details.bg-t2x-g').length >= 3, null, { timeout: 15000 }).catch(() => {});
    const R = await p.evaluate(() => {
      const hd = id => document.querySelector('#t2-list .bg-t2x-hd[data-id="' + id + '"]');
      const h1 = hd('e1'), h2 = hd('e2');
      return { e1logo: !!(h1 && h1.querySelector('.bg-t2x-logo')), e1date: !!(h1 && h1.querySelector('.bg-rt-date')), e2date: !!(h2 && h2.querySelector('.bg-rt-date')), e2logo: !!(h2 && h2.querySelector('.bg-t2x-logo')),
        when: h1 ? h1.textContent.replace(/\s+/g, ' ').slice(0, 80) : '' };
    });
    ok(R.e1logo && !R.e1date, tag + ' an event with its own logo leads with the logo, not the date block', R);
    ok(R.e2date && !R.e2logo, tag + ' an event without one keeps the date block', R);
    ok(/Dec/.test(R.when), tag + ' the date is still on the when line', R.when);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2185_tourney_logo ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
