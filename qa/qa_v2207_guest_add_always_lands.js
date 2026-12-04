// qa/qa_v2207_guest_add_always_lands.js -- Save player puts the guest on the round even when the saved list loses him.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const lose of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    const R = await p.evaluate(async (lose) => {
      const T = []; showToast = m => T.push(String(m));
      const base = [{ name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', hcp: 9 }, { name: 'Rolo Castillo', firstName: 'Rolo', lastName: 'Castillo', hcp: 18.5 }, { name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 4 }];
      localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify(base)); invalidatePlayerRosterCache();
      if (lose) {   // what Kevin's phone did: the save went nowhere and the list came back without the guest
        upsertPlayerInRoster = async () => {}; const _g = getPlayerRoster; getPlayerRoster = async () => JSON.parse(JSON.stringify(base));
      }
      const list = document.getElementById('players-list'); list.innerHTML = '';
      [['Kevin', 'Wells', 9], ['Tyler', 'OConnor', 4], ['Rolo', 'Castillo', 18.5]].forEach(r => addPlayerRow(r[0], r[1], r[2], false, true));
      document.getElementById('roster-modal').classList.add('show'); try { await renderRosterList(); } catch (e) {}
      document.getElementById('roster-add-new').click();
      document.getElementById('roster-add-first').value = 'Beau'; document.getElementById('roster-add-last').value = 'Jackson'; document.getElementById('roster-add-hcp').value = '15.7';
      await document.getElementById('roster-add-save').onclick();
      await new Promise(r => setTimeout(r, 500));
      const sp = getCurrentSetupPlayers();
      const beau = sp.find(x => x.name === 'Beau Jackson');
      const row = [...document.querySelectorAll('#players-list .player-row')].find(r => (r.querySelector('.first-name') || {}).value === 'Beau');
      return { names: sp.map(x => x.name), hcp: row ? (row.querySelector('.player-hcp') || row.querySelector('input[type=number]') || {}).value : null, toasts: T, once: sp.filter(x => x.name === 'Beau Jackson').length };
    }, lose);
    const tag = lose ? 'save lost' : 'normal';
    ok(R.names.includes('Beau Jackson') && R.once === 1, '1 ' + tag + ': the guest is on the round, once', R);
    ok(/15\.7/.test(String(R.hcp)), '2 ' + tag + ': with the handicap typed', R.hcp);
    ok(R.names.length === 4, '3 ' + tag + ': nobody else changed', R.names);
    ok(errs.length === 0, 'Z ' + tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2207_guest_add_always_lands ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
