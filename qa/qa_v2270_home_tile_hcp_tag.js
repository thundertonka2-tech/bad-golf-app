// qa_v2270_home_tile_hcp_tag.js -- v2270 (Tyler 12/12: "add small wording on the home screen to the game tiles that doesn't
// change the size or anything of the tile but say (Included in HCP) or (Excluded in HCP)"). Included = a round the index averages.
//   node qa/qa_v2270_home_tile_hcp_tag.js golf-app.html [shot.jpg]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(`(() => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const D = (d) => new Date(2026, 10, d, 12).getTime();
      // nine rounds with a differential -> the index averages the lowest 3 (6.1, 7.4, 8.0). G4 is switched off, G9 has no rating.
      const R = (c, d, g, diff, x) => Object.assign({ gameCode: c, date: D(d), course: c === 'G2' ? 'Tour 18 Dallas with a very long course name' : 'Buffalo Creek Golf Club', courseId: 'bc', gross: g, differential: diff, complete: true, holesScored: 18 }, x || {});
      const hist = [ R('G1', 28, 80, 7.4), R('G2', 27, 91, 17.2), R('G3', 26, 79, 6.1), R('G4', 25, 74, 2.0, { hcpOff: true }), R('G5', 24, 88, 14.9),
        R('G6', 23, 81, 8.0), R('G7', 22, 86, 12.3), R('G8', 21, 84, 10.5), R('G9', 20, 90, null), R('G10', 19, 85, 11.1), R('G11', 18, 87, 13.0), R('G12', 17, 89, 15.5) ];
      const mate = (nm, gs) => ({ name: nm, firstName: nm.split(' ')[0], scoreHistory: gs.map(([c, g]) => ({ gameCode: c, gross: g, date: D(20) })) });
      const roster = [ { name: 'Tyler OConnor', firstName: 'Tyler', email: 'qa@x', scoreHistory: hist },
        mate('Steve Smith', [['G1', 73]]), mate('Gregory Jackson', [['G1', 83]]), mate('John Doe', [['G2', 78]]), mate('Rambo Ray', [['G2', 82]]), mate('Graham Bell', [['G2', 84]]), mate('Josh Hart', [['G2', 90]]), mate('Kevin Wells', [['G2', 91]]), mate('Mike Ross', [['G2', 95]]) ];
      window.__qa = { roster, hist };
      _authUser = { id: 'qa-uid', email: 'qa@x' };
      isSignedIn = () => true; getMeName = async () => 'Tyler OConnor'; bgMyNames = () => ['Tyler OConnor', 'Tyler'];
      getPlayerRoster = async () => roster; getRecent = async () => []; getSharedTombstones = async () => ({ rounds: new Set() });
      getLastGameCode = async () => null; safeGet = async (k, d) => (k === KEY_LAST ? null : d);
      tourneyRoundCodes = async () => new Set(); leagueRoundCodes = async () => new Set();
      bgDiscoverMyLiveRounds = async () => 0; getMyHomeCourse = () => ({ id: 'bc', name: 'Buffalo Creek Golf Club' });
      try { supa = null; } catch (e) {} _bgHomeFeedLoad = async () => {};
      reconcileMyScoreHistory = async () => false; healRecentScoreLines = async () => false; isRoundStale = () => false;
    })()`);
    const snap = `(async () => {
      state._homeRowsFreshOnce = true; state._homeRoundsExpanded = true;
      await Promise.race([_renderHomeInvitesNow(), new Promise(r => setTimeout(r, 4000))]);
      document.getElementById('home-invites-card').style.display = 'block';
      try { switchTab('home'); } catch (e) {}
      await new Promise(r => setTimeout(r, 300));
      return [...document.querySelectorAll('#home-invites-list .bg-rt')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(), t = e.querySelector('.bg-rt-hcp'), m = e.querySelector('.bg-rt-main').getBoundingClientRect(), tr = t ? t.getBoundingClientRect() : null;
        return { course: e.querySelector('.bg-rt-cn').textContent, gross: (e.querySelector('.bg-rt-gn') || {}).textContent || '', h: Math.round(r.height * 10) / 10, w: Math.round(r.width * 10) / 10, mainH: Math.round(m.height * 10) / 10,
          tag: t ? '(Included in HCP)' : '(Excluded in HCP)', star: t ? !!t.querySelector('svg') && t.getAttribute('aria-label') === 'Counts toward your handicap' && !t.textContent.trim() : null, key: (k => k && k.offsetParent ? k.textContent.trim() : null)(document.getElementById('home-rounds-hcpkey')), cls: t ? t.className : '', fs: t ? parseFloat(getComputedStyle(t).fontSize) : null,
          inside: !tr || (tr.left >= r.left && tr.right <= r.right + 0.5 && tr.bottom <= r.bottom + 0.5 && tr.top >= r.top), clear: !tr ? true : (tr.top >= m.bottom - 2.5 || tr.left >= m.right - 12) }; });
    })()`;
    const A = await p.evaluate(snap);
    await p.evaluate(`window.__realSet = bgHcpCountingSet; bgHcpCountingSet = () => null;`);
    const B = await p.evaluate(snap);   // the same tiles without the line
    await p.evaluate(`bgHcpCountingSet = window.__realSet;`);
    const byG = g => A.find(t => t.gross === String(g));
    ok(A.length >= 11 && A.length === B.length, tag + ' the finished rounds are on Home', [A.length, B.length]);
    ok(B.every(t => t.star == null && t.key == null), tag + ' control render has no star and no explanation line', B.map(t => [t.star, t.key]));
    ok(A.filter(t => t.star != null).every(t => t.star === true) && A[0].key === 'Counts toward your handicap', tag + ' the star is an icon with no words, and one line under the list explains it', [A[0].key, A.map(t => t.star)]);
    ok(!/Included in HCP|Excluded in HCP/.test(require('fs').readFileSync(FILE, 'utf8').split('bgRoundTileHtml(o)')[1].slice(0, 6000)), tag + ' the Included / Excluded words are gone from the tile');
    ['79', '80', '81'].forEach(g => ok(byG(g) && byG(g).tag === '(Included in HCP)', tag + ' gross ' + g + ' (one of the lowest 3 differentials) says Included', byG(g)));
    ['91', '88', '86', '84', '85', '87', '89'].forEach(g => ok(byG(g) && byG(g).tag === '(Excluded in HCP)', tag + ' gross ' + g + ' (not one of the lowest) says Excluded', byG(g)));
    ok(byG(74) && byG(74).tag === '(Excluded in HCP)', tag + ' a round switched off from the handicap says Excluded', byG(74));
    ok(byG(90) && byG(90).tag === '(Excluded in HCP)', tag + ' a round with no rating/slope says Excluded', byG(90));
    ok(A.filter(t => t.tag === '(Included in HCP)').length === 3, tag + ' exactly the 3 counting rounds say Included', A.map(t => t.tag));
    A.forEach((t, i) => { ok(t.h === B[i].h && t.w === B[i].w && t.mainH === B[i].mainH, tag + ' tile ' + t.gross + ' is the same size with the line', [t, B[i]]);
      ok(t.inside === true && t.clear === true, tag + ' tile ' + t.gross + ': the line is inside the tile and clear of its content', t);  });
    // ---- Rounds tab (v2277): the same star on finished round tiles, the same line under a list that has one
    await p.evaluate(`window.__qa.hist[0].t2Id = 'T1'; tourneyRoundCodes = async () => new Set(['G1']); try { switchTab('rounds'); } catch (e) {}`); await p.waitForTimeout(300);
    const snapR = `(async () => { state._roundsFilter = 'all'; await Promise.race([loadRounds(), new Promise(r => setTimeout(r, 5000))]); await new Promise(r => setTimeout(r, 300));
      const lists = {}; ['rounds-list', 'rounds-tourney-list', 'rounds-league-list'].forEach(id => { const l = document.getElementById(id), k = l && l.nextElementSibling;
        lists[id] = { key: (k && /bg-rt-hcpkey/.test(k.className) && getComputedStyle(k).display !== 'none') ? k.textContent.trim() : null,
          rows: [...l.querySelectorAll('.bg-rt')].map(e => { const r = e.getBoundingClientRect(), t = e.querySelector('.bg-rt-hcp'), tr = t ? t.getBoundingClientRect() : null; return { gross: (e.querySelector('.bg-rt-gn') || {}).textContent || '', star: !!t, h: Math.round(r.height * 10) / 10, vis: !!e.offsetParent, inside: !tr || !e.offsetParent || (tr.right <= r.right && tr.bottom <= r.bottom && tr.left >= r.left && tr.top >= r.top) }; }) }; });
      return lists; })()`;
    const RA = await p.evaluate(snapR);
    await p.evaluate(`window.__realSet = bgHcpCountingSet; bgHcpCountingSet = () => null;`); const RB = await p.evaluate(snapR); await p.evaluate(`bgHcpCountingSet = window.__realSet;`);
    const rAll = RA['rounds-list'].rows.concat(RA['rounds-tourney-list'].rows), rAllB = RB['rounds-list'].rows.concat(RB['rounds-tourney-list'].rows);
    ok(rAll.filter(r => r.star).map(r => r.gross).sort().join() === '79,80,81', tag + ' Rounds tab: the star is on the three counting rounds only', rAll);
    ok(RA['rounds-tourney-list'].rows.some(r => r.gross === '80' && r.star) && RA['rounds-tourney-list'].key === 'Counts toward your handicap', tag + ' Rounds tab: a counting tournament round has the star and its list the line', RA['rounds-tourney-list']);
    ok(RA['rounds-list'].key === 'Counts toward your handicap' && RA['rounds-league-list'].key === null, tag + ' Rounds tab: the line shows under a list with a star and not under one without', [RA['rounds-list'].key, RA['rounds-league-list'].key]);
    ok(rAll.length === rAllB.length && rAll.every((r, i) => r.h === rAllB[i].h) && rAll.every(r => r.inside), tag + ' Rounds tab: tiles keep their size and the star stays inside', [rAll, rAllB]);
    ok(RB['rounds-list'].key === null && rAllB.every(r => !r.star), tag + ' Rounds tab: control render has no star and no line', RB['rounds-list']);
    await p.evaluate(`try { switchTab('home'); } catch (e) {}`);
    const U = await p.evaluate(`(() => { const D = d => new Date(2026, 10, d).getTime(); const h = (k) => Array.from({ length: k }, (_, i) => ({ date: D(i + 1), differential: 10 + i, complete: true, gross: 85 }));
      const size = k => { const s = bgHcpCountingSet(h(k)); return s ? s.size : null; };
      const h25 = h(25), s25 = bgHcpCountingSet(h25);
      return { two: size(2), n3: size(3), n6: size(6), n9: size(9), n12: size(12), n15: size(15), n17: size(17), n19: size(19), n20: size(20), n25: size(25), oldOut: !s25.has(h25[0]), nines: bgHcpCountingSet([{ date: 1, differential: 5, holesScored: 9 }, { date: 2, differential: 5, holesScored: 9 }, { date: 3, differential: 5, holesScored: 9 }]) }; })()`);
    ok(U.two === null && U.nines === null, tag + ' no index yet -> no set (no line)', U);
    ok(U.n3 === 1 && U.n6 === 2 && U.n9 === 3 && U.n12 === 4 && U.n15 === 5 && U.n17 === 6 && U.n19 === 7 && U.n20 === 8 && U.n25 === 8, tag + ' the same bands as the handicap index', U);
    ok(U.oldOut === true, tag + ' a round older than the last 20 is not counted even when it is the lowest', U);
    ok(!errs.length, tag + ' no page errors', errs);
    if (process.argv[3]) { await p.evaluate(snap); await p.evaluate(`document.querySelector('#home-invites-list .bg-rt').scrollIntoView({ block: 'start' })`); }
    if (process.argv[3]) await p.screenshot({ path: process.argv[3].replace(/(\.\w+)$/, '_' + W + '$1'), type: 'jpeg', quality: 88 });
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2270_home_tile_hcp_tag ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
