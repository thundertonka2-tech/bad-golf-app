// qa_v2263_friends_player_stats_picker.js -- round 12.
// Brand-new user (no rounds, no friends): the Friends tab's "Player stats" card showed "Player:" over an empty 16px
// picker bar that did nothing. Now there is no label and no bar, just "No players to show yet." A user with players
// still gets the label and a working picker. (The report called this the Stats tab; the card lives on Friends.)
//   node qa_v2263_friends_player_stats_picker.js golf-app.html        (QA_SHOTS=dir saves a picture)
const H = require('./qa_v2263_round_lib.js'); const path = require('path');
const SHOT = process.env.QA_SHOTS || '';
const FRESH = "window.__QA_DB_HOOK=function(DB,h){DB.game_invites=[];DB.friendships=[];DB.games=DB.games.filter(function(r){return /^scorecard:/.test(r.code)});DB.tournaments=[];DB.tournament_players=[];DB.tournament_days=[];DB.tournament_groups=[];DB.tournament_group_members=[];DB.leagues=[];DB.league_seasons=[];DB.league_members=[];DB.league_weeks=[];DB.league_matchups=[];DB.feedback=[];DB.profiles=DB.profiles.slice(0,1);DB.profiles[0].hcp_index=null;DB.profiles[0].role='user';};";
const look = () => { const vis = e => !!e && !!e.offsetParent && e.getBoundingClientRect().height > 0; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
  const card = document.getElementById('crew-playerstats-card'), btn = document.getElementById('crewstat-picker-btn'), lab = document.querySelector('label[for="crewstat-select"]'), box = document.getElementById('crewstat-box');
  const r = btn.getBoundingClientRect();
  const strips = [...document.querySelectorAll('.crewstat-picker-btn')].filter(vis).filter(e => !N(e.textContent)).map(e => e.id);
  return { card: vis(card), title: N(card.querySelector('h2').textContent), btn: vis(btn), btnText: N(btn.textContent), btnH: Math.round(r.height), label: vis(lab), box: N(box.textContent).slice(0, 80), emptyStrips: strips, opts: document.getElementById('crewstat-select').options.length,
    over: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; };
(async () => {
  const fails = []; let n = 0; const ok = (c, what, d) => { n++; if (!c) fails.push(what + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const file = process.argv[2] || 'golf-app.html'; const { srv, base } = await H.startServer(path.resolve(file)); const b = await H.launch();
  try {
    // 1) brand-new user
    for (const [W, dark] of [[390, false], [320, true]]) {
      const tag = W + (dark ? ' dark' : '') + ' new user:';
      const p = await H.newPage(b, base, { pre: FRESH, width: W, dark: dark }); await H.boot(p, base);
      await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); switchTab('crew'); }); await H.sleep(3200);
      const A = await p.evaluate(look);
      ok(A.card && A.title === 'Player stats', tag + ' the Player stats card is on the Friends tab', A);
      ok(A.opts === 0, tag + ' there is nobody to pick (no rounds, no friends)', A);
      ok(!A.btn && A.emptyStrips.length === 0, tag + ' no empty picker bar', A);
      ok(!A.label, tag + ' no "Player:" label over nothing', A);
      ok(/^No players to show yet\.$/.test(A.box), tag + ' the card says "No players to show yet."', A.box);
      ok(!A.over, tag + ' nothing wider than the screen');
      await p.evaluate(() => { switchTab('stats'); }); await H.sleep(2500);
      const S = await p.evaluate(() => { const vis = e => !!e && !!e.offsetParent && e.getBoundingClientRect().height > 0; return [...document.querySelectorAll('#panel-stats .crewstat-picker-btn')].filter(vis).map(e => e.id); });
      ok(S.length === 0, tag + ' and the Stats tab itself has no picker bar either', S);
      if (SHOT && W === 390) { await p.evaluate(() => { switchTab('crew'); }); await H.sleep(1500); await p.evaluate(() => { const c = document.getElementById('crew-playerstats-card'); c.scrollIntoView({ block: 'center' }); }); await H.sleep(200); await p.screenshot({ path: path.join(SHOT, 'friends_player_stats_new_user_390.jpg'), type: 'jpeg', quality: 80 }); }
      ok(!p.__log.pageerrors.length, tag + ' no page errors', p.__log.pageerrors.slice(0, 2));
      await p.__close();
    }
    // 2) a user with rounds and friends: label + working picker, as before
    { const p = await H.newPage(b, base, {}); await H.boot(p, base);
      await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); switchTab('crew'); }); await H.sleep(3200);
      const B = await p.evaluate(look);
      ok(B.card && B.btn && B.label && B.opts >= 2 && B.btnText.length > 2 && B.btnH >= 40, 'user with players: "Player:" and the picker are there, showing a name', B);
      const C = await p.evaluate(async () => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const btn = document.getElementById('crewstat-picker-btn'), menu = document.getElementById('crewstat-picker-menu'); btn.scrollIntoView({ block: 'center' }); btn.click(); await new Promise(r => setTimeout(r, 300));
        const open = getComputedStyle(menu).display !== 'none'; const items = [...menu.children]; const before = N(btn.textContent); const pick = items.find(x => N(x.textContent) && N(x.textContent) !== before && before.indexOf(N(x.textContent)) < 0) || items[1]; if (pick) pick.click(); await new Promise(r => setTimeout(r, 900));
        return { open, items: items.length, before, after: N(btn.textContent), box: N(document.getElementById('crewstat-box').textContent).slice(0, 60) }; });
      ok(C.open && C.items >= 2 && C.after && C.after !== C.before && C.box.length > 5, 'user with players: tapping the picker opens the list and picking a player shows that player', C);
      ok(!p.__log.pageerrors.length, 'user with players: no page errors', p.__log.pageerrors.slice(0, 2));
      await p.__close(); }
  } catch (e) { fails.push('test crashed: ' + String(e && e.stack || e).slice(0, 600)); }
  await b.close(); srv.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2263_friends_player_stats_picker ' + (n - fails.length) + '/' + n + '  (' + path.basename(file) + ')'); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
