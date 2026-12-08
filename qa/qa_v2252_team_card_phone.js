// qa/qa_v2252_team_card_phone.js -- Tyler 12/08: the team scorecards "look good on iPad and web but it's very scrunched
// on a phone". On a card narrower than 420px the team scorecard turns on its side (one row per hole, a column per team,
// partners' scores small underneath, Match column for Team match). Wide cards (iPad / web) keep the 18-across card.
//   node qa/qa_v2252_team_card_phone.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const SHOTS = process.argv[3] || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
  for (const [W, dark] of [[390, false], [320, true], [820, false]]) {
    for (const kind of ['teamMatch', 'teamLowball', 'teamQuota', 'teamElevens']) {
      const tag = W + 'px' + (dark ? ' dark' : '') + ' ' + kind;
      const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: W < 700, hasTouch: true, deviceScaleFactor: SHOTS ? 3 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
      await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
      await p.evaluate(async (o) => {
        if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
        const full = { B: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], C: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], K: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], X: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
        const players = [['B', 'Brewer', 'Money', 6], ['C', 'Colin', 'Cloud', 4], ['K', 'Cousin', 'Conor', 8], ['X', 'Christian', 'G', 2]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
        const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < 14 ? v : null); });
        const T = { teamA: ['B', 'C'], teamB: ['K', 'X'] }; const games = {};
        if (o.kind === 'teamMatch') games.teamMatch = Object.assign({ value: 20, net: true }, T);
        if (o.kind === 'teamLowball') games.teamLowball = Object.assign({ value: 10, net: true }, T);
        if (o.kind === 'teamQuota') games.teamQuota = Object.assign({ value: 2, mode: 'perpoint' }, T);
        if (o.kind === 'teamElevens') games.teamElevens = Object.assign({ value: 10, net: true, teamMode: '2man' }, T);
        const g = { code: 'TC52' + o.kind + Math.floor(Math.random() * 1e6), players, scores, pars: o.pars, sis: o.sis, hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 5e6, games };
        if (o.kind === 'teamElevens') g.elevensData = { 'T:A': { 1: { v: 'k' }, 2: { v: 'x' }, 3: { v: 'k' } }, 'T:B': { 1: { v: 'x' }, 2: { v: 'k' } } };
        saveGame = async () => true; gpsResolveMyId = () => 'B'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {}
        try { _bgGT.openScore = {}; } catch (e) {}
        window.__g = g; state.game = g; state.currentHole = 15; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300));
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      }, { dark, kind, pars, sis });
      const tile = p.locator('#score-game-tiles .bg-gt-card').filter({ has: p.locator('.bg-tc') }).first();
      ok(await tile.count() === 1, tag + ': the game tile carries a Team scorecard');
      if (!(await tile.count())) { await ctx.close(); continue; }
      if (!(await tile.evaluate(c => c.classList.contains('bg-gt-open')))) { await tile.locator('.bg-gt-row').first().scrollIntoViewIfNeeded(); await tile.locator('.bg-gt-row').first().tap(); await p.waitForTimeout(400); }
      await p.locator('#score-game-tiles .bg-tc-tog').first().scrollIntoViewIfNeeded(); await p.locator('#score-game-tiles .bg-tc-tog').first().tap(); await p.waitForTimeout(300);
      const R = await p.evaluate(() => {
        const box = document.querySelector('#score-game-tiles .bg-tc'); const cr = box.getBoundingClientRect();
        const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
        const tall = box.querySelector('.bg-tc-tall'), wide = box.querySelector('.bg-tc-wide');
        const wideTeam = [[], []]; [...box.querySelectorAll('.bg-tc-nine')].forEach(N => [...N.querySelectorAll('.bg-tc-ln.bg-tc-team')].forEach((L, i) => { wideTeam[i] = wideTeam[i].concat([...L.querySelectorAll('.bg-tc-c')].slice(0, 9).map(c => c.textContent.trim())); }));
        const rows = [...tall.querySelectorAll('.bg-tc-vr')].filter(r => !r.classList.contains('bg-tc-vhd') && !r.classList.contains('bg-tc-vsub'));
        const tallTeam = [[], []]; rows.forEach(r => [...r.querySelectorAll('.bg-tc-vc')].forEach((c, i) => tallTeam[i].push(c.querySelector('.bg-tc-vv').textContent.trim())));
        const subs = [...tall.querySelectorAll('.bg-tc-vsub .bg-tc-vh b')].map(x => x.textContent);
        const el = vis(tall) ? tall : wide;
        const clip = [...el.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 1 || r.left < cr.left - 1); }).length;
        const sub = tall.querySelector('.bg-tc-vc i span'), vv = tall.querySelector('.bg-tc-vv');
        const twoLine = rows.slice(0, 18).some(r => [...r.querySelectorAll('.bg-tc-vc i')].some(i => i.getBoundingClientRect().height > 22));
        const match = [...tall.querySelectorAll('.bg-tc-vr:not(.bg-tc-vhd):not(.bg-tc-vsub) .bg-tc-vm')].map(m => m.textContent.trim());
        return { w: Math.round(cr.width), tallOn: vis(tall), wideOn: vis(wide), rows: rows.length, wideTeam, tallTeam, subs, clip, twoLine, over: document.documentElement.scrollWidth > innerWidth,
          subPx: sub ? parseFloat(getComputedStyle(sub).fontSize) : 0, vvPx: vv ? parseFloat(getComputedStyle(vv).fontSize) : 0, wins: tall.querySelectorAll('.bg-tc-vw').length, winsWide: wide.querySelectorAll('.bg-tc-w').length, match, sample: rows[0] ? rows[0].textContent.replace(/\s+/g, ' ').trim() : '' };
      });
      const phone = W < 700;
      ok(phone ? (R.tallOn && !R.wideOn) : (R.wideOn && !R.tallOn), tag + ': ' + (phone ? 'a phone gets the card on its side (one row per hole)' : 'an iPad keeps the 18-across card'), { w: R.w, tall: R.tallOn, wide: R.wideOn });
      ok(R.rows === 18 && R.subs.join('|') === 'Out|In|Total', tag + ': 18 hole rows with Out / In / Total', { rows: R.rows, subs: R.subs });
      ok(JSON.stringify(R.tallTeam) === JSON.stringify(R.wideTeam) && R.wins === R.winsWide, tag + ': the phone card shows exactly the same team scores and winners as the wide card', { t: R.tallTeam[0].slice(0, 6), w: R.wideTeam[0].slice(0, 6), wins: R.wins, winsWide: R.winsWide });
      if (phone) {
        ok(R.clip === 0 && !R.over && !R.twoLine, tag + ': nothing cut off, partner scores on one line, no sideways scroll', { clip: R.clip, over: R.over, twoLine: R.twoLine });
        ok(R.vvPx >= 17 && R.subPx >= 10, tag + ': team score big, partner scores readable', { vv: R.vvPx, sub: R.subPx });
        ok(/^1Par 4/.test(R.sample), tag + ': each row leads with the hole and its par', R.sample);
        if (kind === 'teamMatch') ok(R.match.length === 18 && R.match.slice(14).every(x => x === '–') && R.match.slice(0, 14).every(x => /^(AS|[A-Z]{2,4}\s*\d+↑)$/.test(x)), tag + ': the Match column says who is up after each hole', R.match);
      } else ok(R.clip === 0, tag + ': the wide card fits', R.clip);
      if (SHOTS && phone) { const box = p.locator('#score-game-tiles .bg-tc').first(); await box.screenshot({ path: SHOTS + '_' + W + '_' + kind + '.png' }); }
      ok(!errs.length, tag + ': no page errors', errs);
      await ctx.close();
    }
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2252_team_card_phone on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2252_team_card_phone on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
