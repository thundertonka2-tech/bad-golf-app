// qa_v2260_t2_details_all_games_hcp.js -- v2260 (Tyler 12/12): the scheduled-tourney details card shows every game
// (tourney games, cross bets with my group in them, my group's own games), an "Edit group games" button for the
// organizer, and each player's tee + handicap for the tourney.
//   node qa_v2260_t2_details_all_games_hcp.js golf-app.html [shot.jpg]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '';
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const R = await p.evaluate(async () => {
      showToast = () => {};
      const PL = [['p1', 'Gregory Jackson', 6.4], ['p2', 'Kevin Wells', 11.2], ['p3', 'Larry Pope', 18], ['p4', 'Josh Vance', -1.5], ['p5', 'Tyler OConnor', 9.6]];
      t2GetPlayers = async () => PL.map(x => ({ id: x[0], display_name: x[1], handicap: x[2] }));
      t2GetGroupMembers = async () => PL.map((x, i) => ({ tournament_player_id: x[0], slot: i }));
      getCourseScorecard = async () => ({ pars: [4,4,3,5,4,4,3,5,4,4,4,3,5,4,4,3,5,4], sis: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18], tees: [{ label: 'White', rating: 70.1, slope: 125 }, { label: 'Blue', rating: 72.4, slope: 133 }] });
      let opened = null; openT2GroupGamesConfig = async (tid, gid, day) => { opened = [tid, gid, day]; };
      const settings = (pct) => ({ dayCourses: { 1: { id: 'buffalo-creek', name: 'Buffalo Creek Golf Club' } },
        playerTees: { 'buffalo-creek': { p1: 'Blue', p2: 'White', p3: 'White', p4: 'Blue', p5: 'White' } },
        hcpRules: pct ? { set: true, basis: 'full', pct: pct } : undefined,
        dayGames: { 1: { ctp: { enabled: true, value: 1 }, quota: { enabled: true, buyin: 5 } } },
        groupGames: { g1: { skins: { enabled: true, value: 2 }, nassau: { enabled: true, value: 5 } }, g2: { wolf: { enabled: true, value: 1 } } },
        crossBets: { 1: { x1: { kind: 'match', names: ['Tyler OConnor', 'Rich Other'], value: 5, savedAt: 1 }, x2: { kind: 'nassau', names: ['Sam Else', 'Rich Other'], value: 3, savedAt: 2 } } } });
      const mk = (myGid, st) => ({ kind: 'evSched', evKind: 't2', tid: 'ev1', course: 'Buffalo Creek Golf Club',
        t2Tile: { name: 'Bad Golf Saturday', tee: '7:10 AM', grp: myGid ? 1 : 0, who: myGid ? PL.map(x => x[1]).join(', ') : '' },
        t2Det: { ev: { id: 'ev1', name: 'Bad Golf Saturday', status: 'scheduled', settings: st }, dayId: 'd1', dayNum: 1, date: '2026-12-12', myGid: myGid, grp: myGid ? 1 : 0 } });
      const snap = () => { const ov = document.getElementById('bg-rd-ov'); const sec = ov.querySelector('.bg-rd-betsec');
        return { heads: [...sec.querySelectorAll('.bg-rd-h')].map(x => x.textContent), rows: [...sec.querySelectorAll('.bg-rd-bet')].map(x => x.innerText.replace(/\s+/g, ' ').trim()),
          edit: !!sec.querySelector('.bg-rd-editgrp'), editH: sec.querySelector('.bg-rd-editgrp') ? Math.round(sec.querySelector('.bg-rd-editgrp').getBoundingClientRect().height) : 0,
          hcps: [...ov.querySelectorAll('.bg-rd-p')].map(x => (x.querySelector('.bg-rd-pth') || { textContent: '' }).textContent),
          start: (ov.querySelector('.bg-rd-start') || {}).textContent, more: (ov.querySelector('.bg-rd-more') || {}).textContent,
          over: ov.querySelector('.bg-rd-sheet').scrollWidth - ov.querySelector('.bg-rd-sheet').clientWidth, pageOver: document.scrollingElement.scrollWidth - innerWidth }; };
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const exp = PL.map(x => { const tees = [{ label: 'White', rating: 70.1, slope: 125 }, { label: 'Blue', rating: 72.4, slope: 133 }]; const tee = { p1: 'Blue', p2: 'White', p3: 'White', p4: 'Blue', p5: 'White' }[x[0]];
        const ch = _t2CourseHcpAtLaunch(x[2], tee, tees, [4,4,3,5,4,4,3,5,4,4,4,3,5,4,4,3,5,4], x[1]); return { tee: tee, ch: ch, pct80: bgHcpPct(ch, 80) }; });
      const out = { exp: exp };
      t2CanManage = () => true; bgOpenT2Details(mk('g1', settings(0))); await wait(250); out.org = snap();
      document.querySelector('#bg-rd-ov .bg-rd-editgrp').click(); await wait(80); out.opened = opened; out.closedAfterEdit = document.getElementById('bg-rd-ov').style.display === 'none';
      bgOpenT2Details(mk('g1', settings(80))); await wait(250); out.pct = snap();
      t2CanManage = () => false; bgOpenT2Details(mk('g1', settings(0))); await wait(250); out.player = snap();
      t2CanManage = () => true; bgOpenT2Details(mk('', settings(0))); await wait(250); out.nogroup = snap();
      bgOpenT2Details(mk('g1', { dayCourses: {} })); await wait(250); out.empty = snap();
      t2CanManage = () => true; bgOpenT2Details(mk('g1', settings(0))); await wait(250);
      return out;
    });
    const tag = W + (dark ? ' dark' : '');
    const o = R.org, fmt = h => h < 0 ? '+' + Math.abs(h) : String(h);
    ok(JSON.stringify(o.heads) === JSON.stringify(['Tourney games', 'Cross games', 'Group 1 games']), tag + ' three lists in order', o.heads);
    ok(o.rows.length === 5 && /Closest to the Pin/.test(o.rows[0]) && /Quota/.test(o.rows[1]), tag + ' tourney games listed', o.rows);
    ok(/Match Play/.test(o.rows[2]) && /Tyler O/.test(o.rows[2]) && /5 u/.test(o.rows[2]) && !o.rows.some(r => /Sam E/.test(r)), tag + ' only cross games with my group in them', o.rows);
    ok(/Skins/.test(o.rows[3]) && /Nassau/.test(o.rows[4]) && !o.rows.some(r => /Wolf/.test(r)), tag + ' my group\'s games, not another group\'s', o.rows);
    ok(o.edit && o.editH >= 44, tag + ' organizer sees a 44px "Edit group games" button', [o.edit, o.editH]);
    ok(JSON.stringify(R.opened) === JSON.stringify(['ev1', 'g1', 1]) && R.closedAfterEdit, tag + ' the button opens my group\'s editor and closes the card', [R.opened, R.closedAfterEdit]);
    ok(o.hcps.every((h, i) => h === R.exp[i].tee + ' · ' + fmt(R.exp[i].ch)), tag + ' each player shows tee + the launch course handicap', [o.hcps, R.exp]);
    ok(/\+/.test(o.hcps[3]), tag + ' a plus handicap shows "+"', o.hcps[3]);
    ok(R.pct.hcps.every((h, i) => h === R.exp[i].tee + ' · ' + fmt(R.exp[i].pct80)), tag + ' the tourney allowance % is applied', [R.pct.hcps, R.exp]);
    ok(!R.player.edit && R.player.heads.length === 3, tag + ' a player (not the organizer) sees the games but no edit button', R.player);
    ok(JSON.stringify(R.nogroup.heads) === JSON.stringify(['Tourney games']) && !R.nogroup.edit, tag + ' groups not set: tourney games only', R.nogroup);
    ok(JSON.stringify(R.empty.heads) === JSON.stringify(['Tourney games', 'Group 1 games']) && R.empty.rows.length === 0 && R.empty.edit, tag + ' nothing set yet: empty lines + the edit button', R.empty);
    ok(o.start === 'Start tourney' && o.more === 'Edit tourney', tag + ' Start tourney / Edit tourney unchanged', [o.start, o.more]);
    ok(o.over <= 0 && o.pageOver <= 0, tag + ' no sideways overflow', [o.over, o.pageOver]);
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) { await p.evaluate(() => { const s = document.querySelector('#bg-rd-ov .bg-rd-sheet'); s.style.maxHeight = 'none'; }); await p.setViewportSize({ width: 390, height: 1150 }); await p.waitForTimeout(200); await p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 }); }
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_t2_details_all_games_hcp ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
