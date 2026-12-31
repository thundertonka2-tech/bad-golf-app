// qa/qa_v2253_pickers.js -- Kevin 12/11:
//   "in tournament there is no friends button when selecting players" -> the event's Add players picker has the round
//   picker's Friends / All users switch (same remembered choice); Friends = friends + me + already in the event; a search
//   looks through everybody.
//   "I was trying to do it in rounds and it would not let me add a guest" -> while searching, the guest button was folded
//   away; a search that finds nobody by that name now offers "Add “Rich Lemieux” as a guest" with the name filled in.
//   node qa/qa_v2253_pickers.js golf-app.html [shotsPrefix]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const tag = W + 'px';
    const ctx = await b.newContext({ viewport: { width: W, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 3 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    // ---- event picker
    await p.evaluate(async () => {
      try { localStorage.removeItem('golf:roster-pick-filter'); window._rosterPickFilter = null; } catch (e) {}
      const names = ['Kevin Wells', 'Tyler OConnor', 'Rolo Castillo', 'Tar Heel Boy', 'Paul Copioli', 'Zed Zebra', 'Amy Adams', 'Bob Brown', 'Carl Cox', 'Dan Dee'];
      _rosterCacheVal = names.map(nm => ({ name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ').slice(1).join(' '), hcp: 10, scoreHistory: [] }));
      getPlayerRoster = async () => _rosterCacheVal;
      bgRosterFriendSet = async () => new Set(['tyler oconnor', 'rolo castillo', 'tar heel boy'].map(normalizeNameSegment));
      t2GetPlayers = async () => [{ id: 'a', display_name: 'Paul Copioli', handicap: '15', team: 'A' }];
      fetchProfiles = async () => [];
      t2CanManage = () => false;
      openT2AddPlayerPicker({ id: 'T1', settings: {} }, null, [{ id: 'a', display_name: 'Paul Copioli', handicap: '15', team: 'A' }]);
      await new Promise(r => setTimeout(r, 500));
    });
    const E1 = await p.evaluate(() => {
      const rows = () => [...document.querySelectorAll('#t2ap-rows .t2ap-row')].map(r => r.getAttribute('data-name'));
      const sc = [...document.querySelectorAll('#t2ap-scope [data-sc]')].map(x => x.textContent.trim() + (x.classList.contains('primary') ? '*' : ''));
      const fr = rows();
      return { sc, fr };
    });
    ok(/Friends\*$/.test(E1.sc[0]) && E1.sc[1] === 'All users', tag + ': event picker has ⭐ Friends / All users, Friends on by default', E1.sc);
    ok(JSON.stringify(E1.fr.slice().sort()) === JSON.stringify(['Paul Copioli', 'Rolo Castillo', 'Tar Heel Boy', 'Tyler OConnor']), tag + ': Friends shows friends, me and whoever is already in the event', E1.fr);
    if (SH) await p.locator('#t2ap-ov .modal').screenshot({ path: SH + '_event_friends_' + W + '.png' });
    await p.locator('#t2ap-scope [data-sc="all"]').tap(); await p.waitForTimeout(200);
    const E2 = await p.evaluate(() => ({ n: document.querySelectorAll('#t2ap-rows .t2ap-row').length, pref: localStorage.getItem('golf:roster-pick-filter') }));
    ok(E2.n === 10 && E2.pref === 'all', tag + ': All users shows everyone and is remembered', E2);
    await p.locator('#t2ap-scope [data-sc="friends"]').tap(); await p.waitForTimeout(200);
    await p.fill('#t2ap-search', 'zed'); await p.waitForTimeout(300);
    const E3 = await p.evaluate(() => [...document.querySelectorAll('#t2ap-rows .t2ap-row')].map(r => r.getAttribute('data-name')));
    ok(E3.length === 1 && E3[0] === 'Zed Zebra', tag + ': a search in Friends still finds anybody', E3);
    const E4 = await p.evaluate(() => { const m = document.querySelector('#t2ap-ov .modal'); const r = m.getBoundingClientRect(); return { over: document.documentElement.scrollWidth > innerWidth, w: r.width <= innerWidth + 1 }; });
    ok(!E4.over && E4.w, tag + ': the picker fits the screen', E4);
    await p.evaluate(() => { try { document.getElementById('t2ap-ov').remove(); } catch (e) {} });
    // ---- round picker: add a guest from a search with no match
    await p.evaluate(async () => {
      try { switchTab('setup', { skipActivePrompt: true }); } catch (e) {}
      await new Promise(r => setTimeout(r, 400));
      try { await setupNewGameForm({ course: 'QA', players: [{ name: 'Kevin Wells', hcp: 11 }] }); } catch (e) {}
      await new Promise(r => setTimeout(r, 600));
      _rosterT2Tid = null; _rosterTT = null; window._rosterPickFilter = 'all';
      await openRosterPicker();
    });
    await p.locator('#roster-search').tap(); await p.locator('#roster-search').fill('Rich Lemieux'); await p.waitForTimeout(500);
    const G1 = await p.evaluate(() => { const bt = document.getElementById('roster-add-new'), gone = !document.getElementById('roster-add-from-search') && !/as a guest/.test(document.getElementById('roster-modal').textContent); const old = document.getElementById('roster-add-new'); return { has: !!bt && getComputedStyle(bt).display !== 'none' && bt.getBoundingClientRect().height > 0, txt: bt ? bt.textContent : '', oldHidden: getComputedStyle(old).display === 'none', searching: document.getElementById('roster-modal').classList.contains('bg-searching') }; });
    ok(G1.has && !G1.oldHidden && /Add a player/.test(G1.txt), tag + ': v2481: a search that finds nobody keeps the regular Add a player button', G1);
    if (SH) await p.locator('#roster-modal .modal').screenshot({ path: SH + '_round_search_' + W + '.png' });
    await p.locator('#roster-add-new').tap(); await p.waitForTimeout(400);
    const G2 = await p.evaluate(() => ({ form: getComputedStyle(document.getElementById('roster-add-form')).display, f: document.getElementById('roster-add-first').value, l: document.getElementById('roster-add-last').value }));
    ok(G2.form === 'block' && G2.f === 'Rich' && G2.l === 'Lemieux', tag + ': the guest form opens with his name filled in', G2);
    await p.fill('#roster-add-hcp', '19'); await p.locator('#roster-add-save').tap(); await p.waitForTimeout(1200);
    const G3 = await p.evaluate(() => getCurrentSetupPlayers().map(x => x.name));
    ok(G3.indexOf('Rich Lemieux') >= 0, tag + ': Save player puts him on the round', G3);
    await p.locator('#roster-search').fill('Kevin Wells'); await p.waitForTimeout(400);
    const G4 = await p.evaluate(() => !!document.getElementById('roster-add-from-search'));
    ok(!G4, tag + ': no guest offer when the name is already in the list', G4);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2253_pickers on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2253_pickers on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
