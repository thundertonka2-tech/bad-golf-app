// qa/qa_v2243_profile_tiles.js -- Tyler 12/06: the player card's Recent rounds as round tiles (tap -> scorecard + games),
// and a bigger profile photo on that card only. Mobile widths, light + dark.
//   node qa/qa_v2243_profile_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const cx = cv.getContext('2d'); cx.fillStyle = '#c33'; cx.fillRect(0, 0, 16, 16); cx.fillStyle = '#fd3'; cx.fillRect(0, 0, 8, 16); cx.fillStyle = '#239'; cx.fillRect(4, 4, 8, 8); const av = cv.toDataURL('image/jpeg', 0.7);
      const rd = (i, gross, money, extra) => Object.assign({ gameCode: 'G' + i, date: Date.now() - i * 864e5, course: 'Buffalo Creek Golf Club', gross, slope: 125, rating: 71.2, pars: Array(18).fill(4), complete: true, holeScores: Array(18).fill(5), money, differential: 10 + i / 10 }, extra || {});
      const hist = [rd(0, 88, -20), rd(1, 92, 65), rd(2, 83, 0), rd(3, null, -15), rd(4, 85, 30, { gameCode: '', manual: true })];
      for (let i = 5; i < 22; i++) hist.push(rd(i, 80 + (i % 9), i % 3 ? 10 : -10));
      const kev = { name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', avatar: av, scoreHistory: hist };
      _authUser = { id: 'me', email: 'qa@x' }; isSignedIn = () => true; supa = {}; getMeName = async () => 'Tyler OConnor';
      getPlayerRoster = async () => [kev]; fetchProfiles = async () => []; mergedPlayerHistory = async (pl) => pl.scoreHistory;
      getSharedTombstones = async () => ({ rounds: new Set() });
      window.__realOpenPast = bgOpenPastRound; const opened = []; bgOpenPastRound = (code, course, o) => { opened.push([code, course, !!(o && o.rec)]); };
      await openCrewProfile('Kevin Wells', true); await new Promise(r => setTimeout(r, 400));
      const m = document.getElementById('crew-profile-modal'), body = document.getElementById('crew-profile-body');
      const Rc = x => x.getBoundingClientRect();
      const ph = body.querySelector('.bg-hk-ph'), avEl = body.querySelector('.bg-hk-ph .bg-hk-av');
      const tiles = [...body.querySelectorAll('.bg-cp-rounds .bg-rt')];
      const mb = Rc(m.querySelector('.modal'));
      const out = { shown: m.classList.contains('show'), phW: Math.round(Rc(ph).width), avW: Math.round(Rc(avEl).width), avH: Math.round(Rc(avEl).height),
        img: !!avEl.querySelector('img') || /url\\(/.test(getComputedStyle(avEl).backgroundImage), n: tiles.length,
        t0: tiles[0] && { big: tiles[0].querySelector('.bg-rt-gn').textContent, lbl: tiles[0].querySelector('.bg-rt-gl').textContent, sub: tiles[0].querySelector('.bg-rt-sub').textContent, neg: !!tiles[0].querySelector('.bg-rt-sub .money.neg') },
        t1pos: !!(tiles[1] && tiles[1].querySelector('.bg-rt-sub .money.pos')),
        t3big: tiles[3] && tiles[3].querySelector('.bg-rt-gn').textContent,
        inside: tiles.every(t => Rc(t).left >= mb.left - 0.5 && Rc(t).right <= mb.right + 0.5 && Rc(t.querySelector('.bg-rt-gr')).right <= Rc(t).right + 0.5),
        gap: tiles.length > 1 ? Math.round(Rc(tiles[1]).top - Rc(tiles[0]).bottom) : null,
        oldRows: body.querySelectorAll('div[style*="border-top:1px solid var(--border)"]').length,
        sx: document.documentElement.scrollWidth > innerWidth + 1, homeAv: null };
      tiles[1].querySelector('.bg-rt-main').click();
      tiles[4].querySelector('.bg-rt-main').click();
      out.opened = opened;
      // Home card bubble stays 44px
      const hd = document.createElement('div'); hd.innerHTML = buildHomeKpiHtml(kev, false, {}); document.body.appendChild(hd);
      out.homeAv = Math.round(Rc(hd.querySelector('.bg-hk-ph')).width); hd.remove();
      return out;
    })()`);
    // REAL tap (no stub): tile -> the Games sheet (scorecard + games) on top of the card; closing it leaves the card open.
    const T = await p.evaluate(`(async () => {
      bgOpenPastRound = window.bgOpenPastRound = window.__realOpenPast;
      const ids = ['k', 't'], nm = ['Kevin Wells', 'Tyler OConnor'];
      const g = { code: 'G1', course: 'Buffalo Creek Golf Club', holes: 18, pars: Array(18).fill(4), hcps: Array.from({ length: 18 }, (_, i) => i + 1),
        players: [{ id: 'k', name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells' }, { id: 't', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor' }],
        scores: { k: [4,5,3,4,5,4,4,6,4, 5,4,4,3,5,4,4,5,4], t: [5,4,4,4,4,5,4,5,4, 4,5,4,4,4,5,4,4,5] }, createdAt: Date.now() - 864e5, finishedAt: Date.now() - 864e5 + 1.6e7,
        games: { skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: ids, participantNames: nm } } };
      loadGame = async (c) => c === 'G1' ? JSON.parse(JSON.stringify(g)) : null;
      const tile = document.querySelectorAll('#crew-profile-body .bg-cp-rounds .bg-rt')[1];
      tile.querySelector('.bg-rt-main').click();
      const t0 = Date.now(); let sc = null;
      while (Date.now() - t0 < 12000) { sc = document.querySelector('#rb-body #rb-sc-tiles, #rb-body #rb-scorecard'); if (sc && document.querySelector('#rb-body').textContent.match(/Skins/i)) break; await new Promise(r => setTimeout(r, 200)); }
      const ov = document.querySelector('#rb-x') && document.querySelector('#rb-x').closest('.modal-overlay');
      const out = { sheet: !!ov, scorecard: !!sc, skins: /Skins/i.test((document.querySelector('#rb-body') || {}).textContent || ''), kevin: /Kevin/.test((document.querySelector('#rb-body') || {}).textContent || '') };
      if (ov) { const r = ov.querySelector('.modal').getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 20, r.top + 120)); out.onTop = !!(hit && ov.contains(hit)); }
      out.sx = document.documentElement.scrollWidth > innerWidth + 1; out.txt = ((document.querySelector('#rb-body') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 600);
      const x = document.getElementById('rb-x'); if (x) x.click(); await new Promise(r => setTimeout(r, 200));
      out.sheetGone = !document.getElementById('rb-x'); out.cardStill = document.getElementById('crew-profile-modal').classList.contains('show');
      // the Rounds tab / Home path for the same round: must be the same sheet
      document.getElementById('crew-profile-modal').classList.remove('show');
      await openRoundBetsSheet('G1', 'Buffalo Creek Golf Club');
      const t1 = Date.now(); while (Date.now() - t1 < 12000 && !document.querySelector('#rb-body #rb-sc-tiles, #rb-body #rb-scorecard')) await new Promise(r => setTimeout(r, 200));
      await new Promise(r => setTimeout(r, 400));
      out.txtRounds = ((document.querySelector('#rb-body') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 600);
      const x2 = document.getElementById('rb-x'); if (x2) x2.click();
      return out;
    })()`);
    ok(T.sheet && T.scorecard && T.kevin && T.txt.length > 40 && T.txt.replace(/\b[A-Z]{2}\b/g, '').replace(/\s+/g, ' ') === T.txtRounds.replace(/\b[A-Z]{2}\b/g, '').replace(/\s+/g, ' '), tag + ': tap a tile -> the same round sheet (scorecard, games, standings) the Rounds tab opens -- avatar initials aside', [T.txt, T.txtRounds]);
    ok(T.onTop, tag + ': the round sheet sits on top of the player card', T.onTop);
    ok(T.sheetGone && T.cardStill && !T.sx, tag + ': close the round -> back on the player card', T);
    ok(R.shown && R.n === 22, tag + ': card open, one tile per round', [R.shown, R.n]);
    ok(R.oldRows === 0, tag + ': the old table rows are gone', R.oldRows);
    const big = W < 375 ? 64 : 76;
    ok(R.phW === big && R.avW === big && R.avH === big && R.img, tag + ': profile photo ' + big + 'px and shows the picture', [R.phW, R.avW, R.avH, R.img]);
    ok(R.homeAv === 44, tag + ': Home card photo unchanged (44px)', R.homeAv);
    ok(R.t0 && R.t0.big === '88' && R.t0.lbl === 'Gross' && /Net \d+/.test(R.t0.sub) && /20 units/.test(R.t0.sub) && R.t0.neg, tag + ': tile = Gross big, Net + units under it, red units', R.t0);
    ok(R.t1pos, tag + ': won units green');
    ok(R.t3big === '—', tag + ': no gross reads a dash', R.t3big);
    ok(R.inside && !R.sx, tag + ': tiles inside the card, no sideways scroll', [R.inside, R.sx]);
    ok(R.gap != null && R.gap >= 6 && R.gap <= 10, tag + ': tiles spaced 8px', R.gap);
    ok(R.opened.length === 2 && R.opened[0][0] === 'G1' && R.opened[0][2] && R.opened[1][0] === '' && R.opened[1][2], tag + ': tap opens that round (played and hand-entered)', R.opened);
    ok(!errs.length, tag + ': no page errors', errs);
    await p.screenshot({ path: '/tmp/v2243_' + W + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2243_profile_tiles on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2243_profile_tiles on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
