// qa_v2263_quota_bet_tile.js -- round 06.
// A Quota bet's GPS chip opens that bet's own game tile, and the tile reads like the Quota line (points · quota ·
// pace), says "No units on this bet." when there are no stakes, and names the leader in its pill.
// Fixture: the 12/12 Buffalo Creek round (qa_v2261_quota_pace_line.js) -- Tyler vs Kevin, no stakes, inside a
// tournament group -- plus the same gap on a casual round's main Quota and on extra Quota bets.
//   node qa_v2263_quota_bet_tile.js golf-app.html        (QA_SHOTS=dir saves a picture)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 800) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {}; showToast = () => {}; gpsResolveMyId = () => 'T'; try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      const ids = ['T', 'G', 'K', 'L', 'J'], nm = ['Tyler OConnor', 'Gregory Jackson', 'Kevin Wells', 'Larry Perkins', 'Josh Varnado'], hc = [5, 8, 14, 6, 13];
      const S = [[5,4,6,2,4,6,4,3,4,5,3,3,6,6,4,5,3,5],[4,6,5,5,5,6,4,5,5,5,3,4,5,5,5,7,3,6],[7,5,7,5,4,6,6,4,4,6,4,4,5,5,4,4,5,6],[5,4,6,3,4,6,3,4,4,6,5,4,5,6,5,7,3,6],[5,5,7,4,5,6,5,4,5,6,5,4,4,7,6,7,3,6]];
      const Q0 = (a, b2) => ({ net: false, mode: 'pool', basis: 'auto', buyin: 0, value: 0, payout: 'winner', participants: [ids[a], ids[b2]], participantNames: [nm[a], nm[b2]] });
      const mk = (n, o) => { o = o || {};
        const g = { code: 'DIVOT' + n + (o.tag || ''), players: ids.map((id, i) => ({ id: id, name: nm[i], firstName: nm[i].split(' ')[0], lastName: nm[i].split(' ')[1], hcp: hc[i], rawHcp: hc[i] })),
          pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], scores: {}, games: {},
          hcpRules: { pct: 100, set: true, basis: 'full', hcp18: false, holes: 18 }, createdAt: Date.now() };
        if (!o.casual) { g.groupGames = { quota: Q0(0, 2) }; g.t2 = { day: 1, tournamentId: 'ev', groupId: 'g', group: 1, format: 'stroke' }; g.tourneyId = 'ev'; }
        ids.forEach((id, i) => { g.scores[id] = S[i].map((v, h) => h < n ? v : null); }); if (n >= 18) g.finishedAt = Date.now(); return g; };
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const out = {};
      const tiles = () => [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].map(t => ({ name: N((t.querySelector('.bg-gt-name') || {}).textContent), open: t.classList.contains('bg-gt-open'), text: N(t.textContent), w: Math.round(t.getBoundingClientRect().right), over: t.scrollWidth > t.clientWidth + 1 }));
      // the round on the Score screen, then the GPS chip painted and tapped like a finger would
      const run = async (label, g, chipRx) => {
        state.game = g; state.currentHole = Math.min(18, Math.max(1, (g.scores.T.filter(v => v != null).length || 0) + 1)); state.viewOnlyMode = false; state._gpsReturn = null; _bgGT.openScore = {}; _bgGT.want = null;
        switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300));
        const before = tiles();
        updateGpsMoneyMatch();
        const chips = [...document.querySelectorAll('#gps-mm-matches .gps-mm')];
        const chip = chips.find(e => chipRx.test(N(e.textContent)));
        const chipTexts = chips.map(e => N(e.textContent));
        try { document.getElementById('gps-overlay').classList.add('open'); document.body.classList.add('gps-open'); } catch (e) {}
        if (chip) chip.click();
        await new Promise(r => setTimeout(r, 900));
        const after = tiles();
        const model = (() => { try { const m = bgQuotaCardModel(g); return m && m.rows ? { T: m.rows.T && m.rows.T.pace, K: m.rows.K && m.rows.K.pace } : null; } catch (e) { return null; } })();
        out[label] = { before, after, chipTexts, hadChip: !!chip, onScore: document.getElementById('panel-score').classList.contains('active'), gpsOpen: document.body.classList.contains('gps-open'), model,
          pageOver: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      };
      // A) 12/12: tournament group, $0 Tyler vs Kevin, plus a group Skins so it is not the only game
      { const g = mk(4); g.groupGames.skins = { value: 5 }; await run('A', g, /vs Kevin/); }
      // A1) the same bet alone on the card: the only game -> open from the start
      { const g = mk(4, { tag: 'a' }); await run('A1', g, /vs Kevin/); }
      // B) casual round, $0 main Quota for two of the five, plus Skins
      { const g = mk(4, { casual: true, tag: 'b' }); g.games.quota = Q0(0, 2); g.games.skins = { value: 5 }; await run('B', g, /vs Kevin/); }
      // C) casual: whole-group $0 Quota + two no-stakes extra bets + Skins; tap the SECOND extra's chip
      { const g = mk(4, { casual: true, tag: 'c' }); g.games.quota = Object.assign(Q0(0, 2), { participants: ids.slice(), participantNames: nm.slice() }); g.games.skins = { value: 5 };
        g.games.quotaMore = [Q0(0, 2), Object.assign(Q0(0, 1), { mode: 'perpoint' })]; await run('C', g, /vs Gregory/); }
      // D) tournament group: the cart's own extra bet too
      { const g = mk(4, { tag: 'd' }); g.groupGames.skins = { value: 5 }; g.groupGames.quotaMore = [Object.assign(Q0(0, 1), { mode: 'perpoint' })]; await run('D', g, /vs Gregory/); }
      // E) a STAKED extra bet: same tile, no "no units" line
      { const g = mk(4, { casual: true, tag: 'e' }); g.games.skins = { value: 5 }; g.games.quota = Object.assign(Q0(0, 2), { participants: ids.slice(), participantNames: nm.slice(), buyin: 5 }); g.games.quotaMore = [Object.assign(Q0(0, 2), { mode: 'perpoint', value: 2 })]; await run('E', g, /vs Kevin/); }
      // F) first tee and finished
      { const g = mk(0, { tag: 'f' }); g.groupGames.skins = { value: 5 }; await run('F0', g, /vs Kevin/); }
      { const g = mk(18, { tag: 'g' }); g.groupGames.skins = { value: 5 }; state.game = g; state.viewOnlyMode = false; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 700));
        out.F18 = [...document.querySelectorAll('#game-tiles-list .bg-gt-card')].map(t => ({ name: N((t.querySelector('.bg-gt-name') || {}).textContent), text: N(t.textContent) })); }
      // leave A on screen, tile open, for the picture
      { const g = mk(4); g.groupGames.skins = { value: 5 }; await run('shot', g, /vs Kevin/); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); document.body.classList.remove('bg-modal-lock'); document.documentElement.classList.remove('bg-modal-lock'); const el = document.getElementById('score-games-section'); if (el) el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); }
      return out;
    }, dark);
    const q = (X, rx) => X.after.find(t => rx.test(t.name));
    // A
    { const X = R.A, T = q(X, /^Quota: Tyler vs Kevin$/);
      ok(X.before.length === 2 && X.before.every(t => !t.open), tag + ' A: two games on the card, both tiles start closed', X.before.map(t => t.name + (t.open ? ' [open]' : '')));
      ok(X.hadChip && X.chipTexts.some(t => /^🎯?\s*\+5 pts vs Kevin$/.test(t)), tag + ' A: the GPS chip reads "+5 pts vs Kevin"', X.chipTexts);
      ok(X.onScore && !X.gpsOpen, tag + ' A: the tap leaves the map for the Score screen', X);
      ok(!!T && T.open, tag + ' A: the tap opens the "Quota: Tyler vs Kevin" tile', X.after.map(t => t.name + (t.open ? ' [open]' : '')));
      ok(X.after.filter(t => t.open).length === 1, tag + ' A: and only that tile', X.after.map(t => t.name + (t.open ? ' [open]' : '')));
      ok(!!T && /Tyler OConnor\s*8 pts · quota 31 · pace \+1 thru 4/.test(T.text) && /Kevin Wells\s*1 pts · quota 22 · pace −4 thru 4/.test(T.text), tag + ' A: each player reads points · quota · pace', T && T.text);
      ok(!!T && X.model && X.model.T === 1 && X.model.K === -4, tag + ' A: the pace figures are the scorecard Quota line\'s own (+1, −4)', X.model);
      ok(!!T && /Tyler \+5 pts/.test(T.text), tag + ' A: the leader is in the pill (Tyler +5 pts = +1 minus −4, what the chip says)', T && T.text);
      ok(!!T && /No units on this game\./.test(T.text) && /group game · no units/.test(T.text), tag + ' A: it says there are no units on this game', T && T.text);
      ok(!!T && T.text.indexOf('Tyler OConnor') < T.text.indexOf('Kevin Wells'), tag + ' A: the player ahead of pace is listed first', T && T.text);
      ok(!!T && !T.over && !X.pageOver, tag + ' A: nothing wider than the screen', T); }
    { const X = R.A1; ok(X.before.length === 1 && X.before[0].open && /^Quota: Tyler vs Kevin$/.test(X.before[0].name), tag + ' A1: the only game on the card -> its tile starts open', X.before.map(t => t.name + (t.open ? ' [open]' : ''))); }
    { const X = R.B, T = q(X, /^Quota: Tyler vs Kevin$/);
      ok(!!T && T.open && X.after.filter(t => t.open).length === 1, tag + ' B (casual, main Quota for two): the chip opens its tile', X.after.map(t => t.name + (t.open ? ' [open]' : '')));
      ok(!!T && /pace \+1 thru 4/.test(T.text) && /No units on this game\./.test(T.text), tag + ' B: points · quota · pace and "No units on this bet."', T && T.text); }
    { const X = R.C, T = q(X, /^Quota: Tyler vs Gregory$/), M = q(X, /^Quota$/), K = q(X, /^Quota: Tyler vs Kevin$/);
      ok(!!T && T.open && M && !M.open && K && !K.open, tag + ' C (whole-group Quota + two extra games): the "vs Gregory" chip opens the Gregory game, not the group Quota', X.after.map(t => t.name + (t.open ? ' [open]' : '')));
      ok(!!T && /No units on this game\./.test(T.text) && /quota \d+ · pace/.test(T.text), tag + ' C: the extra game tile has the line and the no-units note', T && T.text);
      ok(X.before.length === 4 && X.before.every(t => !t.open), tag + ' C: four games, all closed to start', X.before.map(t => t.name)); }
    { const X = R.D, T = q(X, /^Quota: Tyler vs Gregory$/), K = q(X, /^Quota: Tyler vs Kevin$/);
      ok(!!T && T.open && K && !K.open, tag + ' D (tournament cart, its own extra game): the chip opens the right one of the two games', X.after.map(t => t.name + (t.open ? ' [open]' : ''))); }
    { const X = R.E, T = q(X, /^Quota: Tyler vs Kevin$/), M = q(X, /^Quota$/);
      ok(!!T && T.open && !/No units on this game/.test(T.text) && /pace/.test(T.text), tag + ' E (a game WITH stakes): same tile and line, no "no units" note', T && T.text);
      ok(!!M && /Pool 25 · 5 entry/.test(M.text), tag + ' E: a staked group Quota keeps its pool in the pill', M && M.text); }
    { const X = R.F0, T = q(X, /^Quota: Tyler vs Kevin$/);
      ok(!!T && T.open && /No units on this game\./.test(T.text), tag + ' first tee: the tile is there before a score is in, and the chip opens it', X.after.map(t => t.name + (t.open ? ' [open]' : '')));  }
    { const T = (R.F18 || []).find(t => /^Quota: Tyler vs Kevin$/.test(t.name));
      ok(!!T && !/pace/.test(T.text) && /quota 31/.test(T.text) && /won \(by \d+ pts?\)/.test(T.text) && /No units on this game\./.test(T.text), tag + ' finished: no pace, the final line and who won', T && T.text); }
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) await p.screenshot({ path: path.join(SHOT, 'quota_bet_tile_390.jpg'), type: 'jpeg', quality: 80 });
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_quota_bet_tile on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_quota_bet_tile on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
