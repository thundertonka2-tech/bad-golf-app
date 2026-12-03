// qa/qa_v2196_avatar_tiles_refresh.js -- real Chromium.
// Tyler 12/3: "I don't see the avatars on any of the rounds tile on the home screen and elsewhere."
//   node qa/qa_v2196_avatar_tiles_refresh.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(5000);
  const S = await p.evaluate(async () => {
    const mk = col => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 48, 48); x.fillStyle = '#fff'; x.fillRect(10, 10, 20, 20); return c.toDataURL('image/jpeg', 0.7); };
    const A = mk('#c00'), B = mk('#06c'), P = mk('#0a0');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    let roster = [{ name: 'Tim Payne', avatar: A }, { name: 'Kevin Wells' }];
    getPlayerRoster = async () => roster;
    _authUser = { id: 'u1' }; let profiles = [];
    fetchProfiles = async () => profiles;
    let homeCalls = 0; renderHome = async () => { homeCalls++; };
    document.querySelectorAll('.panel.active').forEach(x => x.classList.remove('active')); document.getElementById('panel-home').classList.add('active');
    const out = {};
    // a stale first-paint map with no photo for Tim (what the phone showed)
    _bgAvatarByName = {}; _bgAvatarSig = ''; homeCalls = 0;
    await bgRefreshAvatarMap(); await wait(450);
    out.t1 = { photo: bgAvatarForName('Tim Payne') === A, home: homeCalls };
    homeCalls = 0; await bgRefreshAvatarMap(); await wait(450); out.t2 = { home: homeCalls };
    roster = [{ name: 'Tim Payne', avatar: B }, { name: 'Kevin Wells' }]; homeCalls = 0; await bgRefreshAvatarMap(); await wait(450);
    out.t3 = { photo: bgAvatarForName('Tim Payne') === B, home: homeCalls };
    profiles = [{ id: 'x', display_name: 'Tim Payne', my_player: 'Tim Payne', avatar: P }]; await bgRefreshAvatarMap(); await wait(450);
    out.t4 = { profileWins: bgAvatarForName('Tim Payne') === P };
    const tile = bgRoundTileHtml({ when: '2026-12-01', course: 'Buffalo Creek', type: '', gross: 80, others: [{ name: 'Tim', full: 'Tim Payne', gross: 85 }] });
    out.t5 = { tileImg: tile.indexOf(P.slice(-60)) >= 0 };
    roster = []; profiles = []; await bgRefreshAvatarMap(); await wait(100); out.t6 = { kept: bgAvatarForName('Tim Payne') === P };
    roster = [{ name: 'Tim Payne', avatar: B }]; profiles = [{ id: 'x', display_name: 'Tim Payne', my_player: 'Tim Payne', avatar: A }]; homeCalls = 0;
    document.dispatchEvent(new Event('visibilitychange')); await wait(2300);
    out.t7 = { photo: bgAvatarForName('Tim Payne') === A, home: homeCalls };
    return out;
  });
  ok(S.t1.photo && S.t1.home === 1, '1 a photo that arrives after the first paint repaints Home once', S.t1);
  ok(S.t2.home === 0, '2 nothing changed: no repaint', S.t2);
  ok(S.t3.photo && S.t3.home === 1, '3 a picture changed in the cloud shows and repaints Home', S.t3);
  ok(S.t4.profileWins, '4 the account picture wins over a roster copy', S.t4);
  ok(S.t5.tileImg, '5 a round tile circle carries the picture', S.t5);
  ok(S.t6.kept, '6 an empty / failed read keeps the photos already shown', S.t6);
  ok(S.t7.photo && S.t7.home >= 1, '7 coming back to the app re-reads the photos and repaints', S.t7);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2196_avatar_tiles_refresh ' + (n - fails.length) + '/' + n);
  process.exit(fails.length ? 1 : 0);
})();
