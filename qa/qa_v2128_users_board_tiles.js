// qa/qa_v2128_users_board_tiles.js -- Tyler 12/1: Bad Golf Users board (Friends + Everyone) as tiles.
//   node qa/qa_v2128_users_board_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const rd = (money, gross, i) => ({ gameCode: 'g' + i + Math.random(), date: Date.now() - i * 864e5, course: 'Buffalo Creek', gross, complete: true, holeScores: Array(18).fill(4), money, finishedAt: 1 });
      const mk = (name, monies) => ({ name, firstName: name.split(' ')[0], lastName: name.split(' ')[1], scoreHistory: monies.map((m, i) => rd(m, 78 + i, i)) });
      const roster = [ mk('Tyler OConnor', [500, 601]), mk('Steve Miller', [700, 508, 0]), mk('Frank LoNigro', [469]), mk('Hoon Choi', [-7]), mk('Christopher Wellington', [41, 0]) ];
      const ids = { 'Tyler OConnor': 'me', 'Steve Miller': 's', 'Frank LoNigro': 'f', 'Hoon Choi': 'h', 'Christopher Wellington': 'c', 'Nobody Yet': 'n' };
      const profiles = Object.keys(ids).map(nm => ({ id: ids[nm], my_player: nm, display_name: nm, stats_visibility: 'everyone' }));
      _authUser = { id: 'me', email: 'qa@x' }; isSignedIn = () => true; supa = {}; getMeName = async () => 'Tyler OConnor';
      getPlayerRoster = async () => roster; fetchProfiles = async () => profiles;
      fetchFriendships = async () => ['s', 'f', 'h', 'c'].map((o, i) => ({ id: 'e' + i, requester: 'me', addressee: o, status: 'accepted' }));
      fetchAllPlayerStats = async () => []; getSharedTombstones = async () => ({ rounds: new Set() }); refreshBgUserNames = async () => new Set();
      let openedProfile = null, openedBets = null; openCrewProfile = (nm) => { openedProfile = nm; }; openBetHistory = (k, nm) => { openedBets = nm; };
      try { switchTab('crew'); } catch (e) {}
      const el = document.getElementById('crew-leaderboard');
      const read = () => { const Rc = x => x.getBoundingClientRect(); const box = Rc(el);
        return [...el.querySelectorAll('.bg-ul')].map(t => ({ lead: t.classList.contains('bg-ul--lead'), rk: (t.querySelector('.bg-ul-rk') || {}).className || '', rkt: (t.querySelector('.bg-ul-rk') || {}).textContent || '',
          nm: t.querySelector('.bg-ul-nm').textContent, sub: t.querySelector('.bg-ul-sub').textContent, big: (t.querySelector('.bg-ul-r .money, .bg-ul-r .bg-ul-big') || {}).textContent, lbl: t.querySelector('.bg-ul-lbl').textContent,
          cls: (t.querySelector('.bg-ul-r > span') || {}).className || '', avW: Math.round(Rc(t.querySelector('.crew-avatar')).width), avR: getComputedStyle(t.querySelector('.crew-avatar')).borderRadius,
          inside: Rc(t).right <= box.right + 0.5 && Rc(t.querySelector('.bg-ul-r')).right <= Rc(t).right + 0.5, nameClip: t.querySelector('.bg-ul-nm').scrollWidth > t.querySelector('.bg-ul-nm').clientWidth + 1 || t.querySelector('.bg-ul-nm').scrollHeight > t.querySelector('.bg-ul-nm').clientHeight + 1 })); };
      const out = {};
      window._crewLbShowAll = false; document.getElementById('crew-sort').value = 'money';
      await renderCrewLeaderboard(); out.friends = read();
      el.querySelector('.bg-ul .money[data-bets]').click(); out.bets = openedBets;
      el.querySelectorAll('.bg-ul')[1].click(); out.prof = openedProfile;
      const seg = [...document.querySelectorAll('#crew-scope-seg .bg-btn--seg')];
      out.segFriendsOn = seg[0].classList.contains('active') && getComputedStyle(seg[0]).backgroundColor !== getComputedStyle(seg[1]).backgroundColor;
      seg.find(b => b.dataset.scope === "everyone").click(); await new Promise(r => setTimeout(r, 600));
      await renderCrewLeaderboard(); out.everyoneAZ = read(); out.chipsHidden = getComputedStyle(document.getElementById('crew-sort-chips')).display === 'none';   // v2287: Everyone is A-Z, no sort chips
      seg.find(b => b.dataset.scope === 'friends').click(); await new Promise(r => setTimeout(r, 600));
      document.getElementById('crew-sort').value = 'rounds'; await renderCrewLeaderboard(); out.everyoneRounds = read();
      out.chipOn = [...document.querySelectorAll('#crew-sort-chips .bg-sortchip.active')].map(c => c.textContent);
      await new Promise(r => setTimeout(r, 700));
      out.chipColor = getComputedStyle(document.querySelector('#crew-sort-chips .bg-sortchip.active')).color;
      document.getElementById('crew-sort').value = 'name'; await renderCrewLeaderboard(); out.name = read();
      document.getElementById('crew-sort').value = 'avg'; await renderCrewLeaderboard(); out.avg = read();
      out.sx = document.documentElement.scrollWidth > innerWidth + 1;
      return out;
    })()`);
    const F = R.friends;
    ok(F.length === 5 && F[0].nm.indexOf('Steve Miller') === 0 && F[0].big === '+1208' && F[0].lbl === 'Units' && F[0].lead, tag + ': Friends: tiles, Steve on top +1208, leader tinted', F[0]);
    ok(/bg-ul-rk--1/.test(F[0].rk) && /bg-ul-rk--2/.test(F[1].rk) && /bg-ul-rk--3/.test(F[2].rk) && !/bg-ul-rk--/.test(F[3].rk), tag + ': gold / silver / bronze badges for 1-3', F.map(x => x.rk));
    ok(F[0].sub === '3 rounds · Avg 79.0' || /^3 rounds · Avg/.test(F[0].sub), tag + ': sub line: rounds · avg · hcp', F[0].sub);
    ok(/pos/.test(F[0].cls) && F.some(x => /neg/.test(x.cls) && x.big === '-7'), tag + ': units green / red', F.map(x => x.cls + ' ' + x.big));
    ok(R.bets === 'Steve Miller' && R.prof && R.prof.indexOf('Tyler') === 0, tag + ': units tap = history, tile tap = profile', [R.bets, R.prof]);
    ok(F.every(x => x.avW >= 38 && x.avR === '50%' && x.inside), tag + ': round avatars, nothing past the tile', F.map(x => [x.avW, x.avR, x.inside]));
    ok(R.segFriendsOn, tag + ': Friends / Everyone switch shows which is on');
    const E = R.everyoneRounds;
    const AZ = R.everyoneAZ.map(x => x.nm);
    ok(AZ.length === 6 && AZ.some(n => /Nobody Yet/.test(n)) && AZ.join('|') === AZ.slice().sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })).join('|') && R.chipsHidden, tag + ': Everyone: everyone incl. 0-round account, A-Z, no sort chips', AZ);
    ok(E.length >= 1 && E[0].lbl === 'Rounds' && /^\d+$/.test(E[0].big), tag + ': Friends + Rounds: big = rounds', E.map(x => x.nm + ':' + x.big));
    ok(R.chipOn.join() === 'Rounds' && R.chipColor === 'rgb(255, 255, 255)', tag + ': sort chip lit', [R.chipOn, R.chipColor]);
    ok(R.name.every(x => !x.rkt) && !R.name.some(x => x.lead), tag + ': Name view: no ranks, no leader', R.name.map(x => x.rkt));
    ok(R.avg[0].lbl === 'Scoring avg' && /^\d+\.\d$/.test(R.avg[0].big), tag + ': Scoring avg view', R.avg[0]);
    ok(R.friends.every(x => !x.nameClip), tag + ': names not cut off (wrap between words)', R.friends.filter(x => x.nameClip).map(x => x.nm));
    ok(!R.sx, tag + ': nothing scrolls sideways');
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#crew-leaderboard').screenshot({ path: '/tmp/v2128_users_' + W + (dark ? '_dark' : '') + '.png' }).catch(() => {});
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2128 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
