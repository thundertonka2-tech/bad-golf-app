// qa/qa_v2368_full_name.js -- a full name shows on the player's own card and Edit profile only; his player name stays everywhere else.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d)); };
  for (const w of [320, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const rd = (c, i, g) => ({ gameCode: c, date: Date.now() - i * 864e5, course: 'Buffalo Creek', gross: g, slope: 125, rating: 71.2, pars: Array(18).fill(4), complete: true, holeScores: Array(18).fill(5), money: 10, differential: 12 });
      const rolo = { name: 'Rolo Castillo', firstName: 'Rolo', lastName: 'Castillo', scoreHistory: [rd('R1', 1, 95), rd('R2', 2, 97)] }, tom = { name: 'Tommy Hall', firstName: 'Tommy', lastName: 'Hall', uid: 'T', scoreHistory: [rd('T1', 1, 88)] };
      const P = [{ id: 'R', my_player: 'Rolo Castillo', display_name: 'Rolo Castillo' }, { id: 'T', my_player: 'Tommy Hall', display_name: 'Tommy Hall' }];
      let mode = 'ok'; _authUser = { id: 'R', email: 'qa@x' }; isSignedIn = () => true; getMeName = async () => 'Rolo Castillo';
      const q = new Proxy(function () {}, { get: (t, k) => k === 'then' ? undefined : q, apply: () => q });
      supa = { rpc: async f => f === 'bg_full_names' ? (mode === 'ok' ? { data: [{ id: 'R', full_name: 'Roland Castillo' }], error: null } : { data: null, error: { message: 'no' } }) : { data: [], error: null }, from: () => q, auth: q };
      getPlayerRoster = async () => [rolo, tom]; fetchProfiles = async () => P; window._rosterAllProfiles = P; window._rosterAllProfilesAt = Date.now(); getRecent = async () => []; mergedPlayerHistory = async x => x.scoreHistory; window._crewHealedCodes = new Set(['R1', 'R2', 'T1']); bgProfileFriendHtml = async () => '';
      const card = () => { const e = document.querySelector('#crew-profile-body'); return { name: (e.querySelector('.bg-hk-name') || {}).textContent, aka: (e.querySelector('.bg-hk-aka') || {}).textContent || '' }; }, o = {};
      mode = 'fail'; await openCrewProfile('Rolo Castillo', true); o.fail = card(); mode = 'ok';
      await openCrewProfile('Tommy Hall', true); o.tom = card();
      await openCrewProfile('Rolo Castillo', true); o.rolo = card(); const m = document.querySelector('#crew-profile-modal .modal'); o.over = m.scrollWidth - m.clientWidth;
      o.roster = rolo.name + '|' + displayFull(rolo); return o; })()`);
    if (process.argv[3]) await p.screenshot({ path: process.argv[3] + '/card' + w + '.png' });
    const ed = await p.evaluate(`(async () => { document.getElementById('crew-profile-modal').classList.remove('show'); await openEditProfile(); await new Promise(r => setTimeout(r, 300)); return document.getElementById('edit-profile-name').innerText; })()`);
    if (process.argv[3]) await p.screenshot({ path: process.argv[3] + '/edit' + w + '.png' });
    ok(R.rolo.name === 'Roland Castillo' && R.rolo.aka === 'Rolo Castillo', 'his card', R); ok(R.tom.name === 'Tommy Hall' && !R.tom.aka, 'others unchanged', R.tom); ok(R.fail.name === 'Rolo Castillo', 'names not loaded: old name', R.fail);
    ok(R.over <= 0, 'fits', R.over); ok(R.roster === 'Rolo Castillo|Rolo Castillo', 'player name kept', R.roster); ok(/^Roland Castillo\s+Rolo Castillo$/.test(ed), 'Edit profile', ed); ok(!errs.length, 'no errors', errs); await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
