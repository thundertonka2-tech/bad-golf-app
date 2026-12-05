// qa/qa_v2214_rounds_tab_cards.js -- Rounds tab Scheduled Rounds tiles open the same cards as Home.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const out = {}; showToast = () => {};
    // tournament tile
    const el = _bgSchedT2RowEl({ k: '2026-12-06 07:00', tid: 'ev1', name: 'Senior Sunday', course: 'Buffalo Creek Golf Club', courseId: '', date: '2026-12-06', tee: '7:00 AM', day: 0, grp: 1, nGroups: 1, nPlayers: 5, who: 'Tyler OConnor, Josh Varnado',
      ev: { id: 'ev1', name: 'Senior Sunday', status: 'scheduled', settings: {} }, dayId: 'd1', dayNum: 1, myGid: 'g1' });
    t2CanManage = () => true; let old = null; bgOpenT2Event = id => { old = id; };
    el.click(); const ov = document.getElementById('bg-rd-ov');
    out.t2 = { vis: ov && getComputedStyle(ov).display, btn: (ov.querySelector('.bg-rd-start') || {}).textContent, more: (ov.querySelector('.bg-rd-more') || {}).textContent, old };
    ov.style.display = 'none';
    // regular tile through the real Rounds list
    getMeName = async () => 'Tyler OConnor'; localStorage.setItem('golf:me-name', 'Tyler OConnor');
    const t = { id: 'tn-r1', name: 'Buffalo Creek Golf Club', type: 'tourney', course: 'Buffalo Creek Golf Club', date: (() => { const d = new Date(Date.now() + 2 * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })(), time: '07:00'   /* v2226: always in the future (the fixed 12/4 date went stale) */, status: 'scheduled', createdBy: 'Tyler OConnor',
      players: 'Tyler OConnor, Kevin Wells', savedConfig: { course: 'Buffalo Creek Golf Club', players: [{ name: 'Tyler OConnor' }, { name: 'Kevin Wells' }], games: { skins: { value: 1 } } } };
    await saveTourneys([t]); let acts = null; openTourneyActions = x => { acts = x.id; };
    try { await renderTourneyList(); } catch (e) { out.rerr = String(e); }
    await new Promise(r => setTimeout(r, 600));
    const tile = [...document.querySelectorAll('#tourney-list .tourney-row, #tourney-list [class*="bg-rt"]')].find(x => /Buffalo Creek/.test(x.textContent) && !/Senior/.test(x.textContent));
    out.found = !!tile;
    if (tile) { tile.click(); await new Promise(r => setTimeout(r, 200)); }
    const ov2 = document.getElementById('bg-rd-ov');
    out.reg = { vis: ov2 && getComputedStyle(ov2).display, btn: (ov2.querySelector('.bg-rd-start') || {}).textContent, more: (ov2.querySelector('.bg-rd-more') || {}).textContent, acts };
    return out;
  });
  const src = require('fs').readFileSync(FILE, 'utf8');
  ok(R.t2.vis === 'flex' && R.t2.btn === 'Start tourney' && R.t2.more === 'Edit tourney' && R.t2.old === null, '1 Rounds tab tournament tile opens the tournament card', R.t2);
  ok(R.found && R.reg.vis === 'flex' && R.reg.btn === 'Start round' && R.reg.more === 'Edit round' && R.reg.acts === null, '2 Rounds tab regular tile opens the round card', R);
  ok(/_teeRole !== 'pending' && typeof bgOpenRoundDetails/.test(src) && /r\.tourney && !r\.invited && typeof bgOpenRoundDetails/.test(src), '3 unanswered invites keep the answer screen (both tabs)');
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2214_rounds_tab_cards ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
