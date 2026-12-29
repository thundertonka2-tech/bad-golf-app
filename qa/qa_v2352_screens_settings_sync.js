require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
'use strict';
// v2352: Classic score buttons and the tournament in-app alert switches ride the account like every other Settings switch.
// node qa/qa_v2352_screens_settings_sync.js golf-app.html
const L = require('./lib_mobile.js'); const FILE = process.argv[2] || 'golf-app.html';
(async () => { const { srv, base } = await L.startServer(FILE); const b = await L.launch(); const bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d)); };
  const p = await L.newPage(b, base, L.VIEWPORTS.main, {}); await L.boot(p, base);
  let r = await p.evaluate(async () => { switchTab('profile'); await new Promise(r => setTimeout(r, 900)); const u = _authUser.id;
    for (const id of ['pref-classic-score', 'np-t2-birdie']) document.getElementById(id).click(); await new Promise(r => setTimeout(r, 2200));
    return window.__fakeDB.profiles.find(x => x.id === u).app_prefs; });
  ok(r && r.bg_classic_score === '1' && JSON.parse(r['golf:t2notif'] || '{}').birdie === false, 'both saved to the account', r);
  // a new phone: nothing stored, the account has the choices
  r = await p.evaluate(async () => { ['bg_classic_score', 'golf:t2notif', 'golf:prefs-at'].forEach(k => localStorage.removeItem(k)); bgPrefsRepaint(); const before = document.getElementById('pref-classic-score').checked; _bgPrefsPulledFor = null; await bgPrefsPull();
    return { before, c: document.getElementById('pref-classic-score').checked, cls: document.documentElement.classList.contains('bg-classic-score'), t: document.getElementById('np-t2-birdie').checked, lead: document.getElementById('np-t2-lead').checked, g: bgGetT2Notif('birdie') }; });
  ok(!r.before && r.c && r.cls && !r.t && r.lead && !r.g, 'new phone gets them back', r);
  // the account last saved by the App Store build has no such keys: this phone keeps its own
  r = await p.evaluate(async () => { const u = window.__fakeDB.profiles.find(x => x.id === _authUser.id); delete u.app_prefs.bg_classic_score; delete u.app_prefs['golf:t2notif']; u.app_prefs._at = Date.now() + 5000; _bgPrefsPulledFor = null; await bgPrefsPull(); return [bgFlClassic(), bgGetT2Notif('birdie')]; });
  ok(r[0] === true && r[1] === false, 'an older build\'s save does not reset them', r);
  ok(!p.__errs.length, 'no page errors', p.__errs); await b.close(); srv.close(); bad.forEach(x => console.log('  x ' + x)); console.log((bad.length ? 'FAIL ' : 'PASS ') + (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0); })();
