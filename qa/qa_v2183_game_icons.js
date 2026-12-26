// qa/qa_v2183_game_icons.js -- v2183 game icons: Tyler's illustrated game icons (assets/game-icons/<key>.webp) are the
// one look for a game icon on every HTML surface (regular rounds, tournaments, leagues). Text outputs keep their emoji.
//   Info tab: every tile shows an icon image that loads (none blank -- the v2161/v2180/v2182 tidy regression); sections
//   keep the v2182 outline icons. Setup pickers + junk grid; Score / Board / GPS Card game tiles for every game (qa_v2104
//   catalogue); GPS left-stack chips and right-stack bubbles; the notification card; the Board's Standard heads;
//   tournament (Bad Golf Wednesday fixture): Board pools, Event Leaderboard, Summary pool tiles, event pots menu, side
//   pots, cross-bet picker, TV board; league side games (same setup form). Texted standings / share text: no <img>.
//   node qa/qa_v2183_game_icons.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  // the qa_v2104 round builder + catalogue of every game
  const src2104 = fs.readFileSync(path.join(__dirname, 'qa_v2104_tiles_every_game_cross_bets_gps_card.js'), 'utf8');
  const m = /const LIB = (\(\) => \{[\s\S]*?\n    return \{ mk, cat \};\n  \});/.exec(src2104); if (!m) { console.log('FAIL cannot read the qa_v2104 catalogue'); process.exit(1); }
  const LIB = m[1];
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  // shared in-page helpers: an <img class="bg-gicon"> that is really drawn
  const HELP = `window.__GI = {
    W8: ms => new Promise(r => setTimeout(r, ms)),
    loaded: async (imgs) => { for (const i of imgs) { try { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); setTimeout(r, 2500); }); } catch (e) {} } return imgs.map(i => ({ k: i.dataset.gk, w: i.naturalWidth, bw: Math.round(i.getBoundingClientRect().width), src: i.getAttribute('src') })); },
    imgs: (root, sel) => [...(root || document).querySelectorAll(sel || 'img.bg-gicon')]
  };`;
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    const net = []; p.on('request', r => { const u = r.url(); if (/game-icons\//.test(u)) net.push(u.replace(/.*game-icons\//, '')); });
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const firstPaint = net.slice();
    await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); } catch (e) {} }, dark);
    await p.evaluate(HELP); await p.evaluate('window.__LIB = (' + LIB + ')();');
    ok(firstPaint.length === 0, tag + ' P0 no icon is fetched on first paint (Home has none; lazy images load only when shown)', firstPaint);

    // ============ I. Info tab ============
    const I = await p.evaluate(async () => { const { W8, loaded } = window.__GI;
      state.game = null; switchTab('bets'); await W8(900); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      document.querySelectorAll('#panel-bets details').forEach(d => { d.open = true; }); await W8(200);
      const tiles = [...document.querySelectorAll('#panel-bets .bg-info-tile')];
      for (const t of tiles) { t.scrollIntoView({ block: 'center' }); }
      const per = []; for (const t of tiles) { const ic = t.querySelector('.ic'); const im = ic && ic.querySelector('img.bg-gicon'); const L = im ? (await loaded([im]))[0] : null;
        const r = ic.getBoundingClientRect(); per.push({ lbl: (t.querySelector('.lbl') || {}).textContent, k: L && L.k, w: L && L.w, bw: L && L.bw, icTxt: ic.textContent.trim(), icW: Math.round(r.width) }); }
      // the tidy runs on the whole page: nothing it does may blank a tile
      try { bgBtnTidy(document.getElementById('panel-bets')); } catch (e) {} await W8(100);
      const after = tiles.filter(t => !t.querySelector('.ic img.bg-gicon')).length;
      const secs = [...document.querySelectorAll('#panel-bets .gg-crow-ico')].map(e => ({ svg: !!e.querySelector('svg use'), img: !!e.querySelector('img') }));
      return { n: tiles.length, per, after, secs, keys: [...new Set(per.map(x => x.k))].length }; });
    const blank = I.per.filter(x => !(x.k && x.w > 0 && x.bw >= 30));
    ok(I.n >= 74 && blank.length === 0, tag + ' I1 Info: all ' + I.n + ' tiles show an illustrated icon that loads (none blank)', blank);
    ok(I.keys === I.n, tag + ' I2 Info: every tile has its own icon (no two tiles share one)', I.keys + ' of ' + I.n);
    const want = { 'Banker': 'banker', 'Wolf / Captain': 'wolf', 'Birdie Bump': 'birdiePool', 'GIR': 'gir', 'GIR Pool': 'girPool', 'Sandy': 'sandy', 'Chip-In': 'chipIn', "Team 11's": 'teamElevens', 'Niners (5-3-1)': 'niners', 'Handicap basis': 'hcpBasis', 'The "TEMP" badge': 'hcpTemp', 'Weeks, and missing one': 'lgWeeks', 'Deleting a round, tournament or league': 'gtkDelete', 'Playing a day': 't2PlayDay', 'Closest to the Pin': 'ctp' };
    const wrong = Object.keys(want).filter(l => { const t = I.per.find(x => x.lbl === l); return !t || t.k !== want[l]; });
    ok(wrong.length === 0, tag + ' I3 Info: tiles map to the right icon (games, junk, topics)', wrong.map(l => [l, (I.per.find(x => x.lbl === l) || {}).k]));
    ok(I.after === 0, tag + ' I4 Info: the button-emoji tidy leaves every tile icon in place', I.after);
    ok(I.secs.length >= 8 && I.secs.every(s => s.svg && !s.img), tag + ' I5 Info: the section boxes keep the v2182 outline icons', I.secs);
    if (W === 390 || dark) { await p.evaluate(() => { const t = document.querySelector('#panel-bets .bg-info-tile'); t.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }); await p.waitForTimeout(400); await p.screenshot({ path: SHOT + '/v2183_info_' + W + (dark ? '_dark' : '') + '.png' }); }

    // ============ S. Setup pickers (the same form serves Configure Day, a group's games and league side games) ============
    const S = await p.evaluate(async () => { const { W8, loaded } = window.__GI;
      try { switchTab('setup'); } catch (e) {} await W8(600); try { setupNewGameForm(); } catch (e) {} await W8(400); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const rows = [...document.querySelectorAll('.game-toggle')].filter(l => l.querySelector('.gt-ic'));
      const out = []; for (const l of rows) { const cb = l.querySelector('input'); const im = l.querySelector('.gt-ic img.bg-gicon'); l.style.display = ''; l.scrollIntoView({ block: 'center' }); const L = im ? (await loaded([im]))[0] : null; out.push({ id: cb && cb.id, k: L && L.k, w: L && L.w }); }
      // junk grid: open the junk options
      const jk = document.getElementById('opts-junk'); if (jk) jk.classList.add('show');
      const ji = [...document.querySelectorAll('#junk-grid .ji-ic')]; for (const j of ji) j.scrollIntoView({ block: 'center' });
      const jr = []; for (const j of ji) { const im = j.querySelector('img.bg-gicon'); jr.push(im ? (await loaded([im]))[0] : { k: null, txt: j.textContent }); }
      return { out, jr }; });
    const badS = S.out.filter(x => !(x.k && x.w > 0));
    ok(S.out.length >= 44 && badS.length === 0, tag + ' S1 Setup: every game picker (' + S.out.length + ') shows its illustrated icon', badS);
    const SM = { 'game-bbb': 'bingoBangoBongo', 'game-ctp': 'ctp', 'game-longdrive': 'longDrive', 'game-quota': 'quota', 'game-junk': 'junk', 'game-ryder-cup': 'ryderCup', 'game-stroke': 'stroke', 'tpot-skins-on': 'skins', 'game-p3greenie': 'p3greenie', 'game-team-elevens': 'teamElevens' };
    ok(Object.keys(SM).every(id => (S.out.find(x => x.id === id) || {}).k === SM[id]), tag + ' S2 Setup: pickers carry the right game\'s icon (BBB, CTP, Long Drive, Ryder Cup ... were sharing emoji)', S.out.filter(x => SM[x.id]));
    ok(S.jr.length >= 7 && S.jr.every(x => x.k && x.w > 0) && ['gir', 'sandy', 'barkie', 'polie', 'arnie', 'chipIn', 'rolo'].every(k => S.jr.some(x => x.k === k)), tag + ' S3 Setup: the junk types (GIR, Sandy, Barkie, Polie, Arnie, Chip-In, Rolo) show their junk icons', S.jr);

    // ============ T. every game: its Score tile icon, the Board tile, the GPS Card ============
    const T = await p.evaluate(async () => { const { W8, loaded } = window.__GI; const { mk, cat } = window.__LIB; const res = {};
      const KEY = k => k;   // catalogue keys are the icon keys
      for (const k of Object.keys(cat)) { const g = mk(); g.games[k] = cat[k][0]; _bgGT.openScore = {};
        state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await W8(700); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        const c = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(x => x.querySelector('.bg-gt-name').textContent.trim() === cat[k][1]);
        const im = c && c.querySelector('.bg-gt-ic img.bg-gicon'); if (c) c.scrollIntoView({ block: 'center' });
        const L = im ? (await loaded([im]))[0] : null; res[k] = { want: KEY(k), k: L && L.k, w: L && L.w, bw: L && L.bw, txt: c ? c.querySelector('.bg-gt-ic').textContent.trim() : null, emoji: bgGameIcon(k) }; }
      return res; });
    const badT = Object.keys(T).filter(k => !(T[k].k && T[k].w > 0 && T[k].bw >= 28));
    ok(Object.keys(T).length >= 38 && badT.length === 0, tag + ' T1 Score: every game (' + Object.keys(T).length + ') has its illustrated icon in the tile circle', badT.map(k => [k, T[k]]));
    const wrongT = Object.keys(T).filter(k => T[k].k && T[k].k !== T[k].want && !(k === 'junk' && T[k].k === 'junk'));
    ok(wrongT.length === 0, tag + ' T2 Score: each tile shows ITS game\'s icon (Ryder Cup is not Stroke, Team 11\'s is not 11\'s, CTP is not Quota)', wrongT.map(k => [k, T[k].k]));
    ok(Object.keys(T).every(k => !T[k].emoji || T[k].txt === T[k].emoji), tag + ' T3 the tile keeps the emoji as hidden text (the GPS chip -> tile matcher and older readers still work)', Object.keys(T).filter(k => T[k].txt !== T[k].emoji).map(k => [k, T[k].txt]));

    // ============ G. GPS: left-stack chips, right-stack bubbles, GPS Card ============
    const G = await p.evaluate(async () => { const { W8, loaded } = window.__GI; const { mk, cat } = window.__LIB; const g = mk(); ['nassau', 'quota', 'skins', 'match', 'teamLowball', 'longPutt'].forEach(k => { g.games[k] = cat[k][0]; });
      state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await W8(700);
      const ov = document.getElementById('gps-overlay'); if (ov) ov.classList.add('open'); document.body.classList.add('gps-open');
      updateGpsMoneyMatch(); await W8(200);
      const chips = [...document.querySelectorAll('#gps-mm-matches [data-mm-i], #gps-rs-mm [data-rs-i]')]; /* v2218 moved whole-group game chips to the right stack (#gps-rs-mm); read both stacks */ ['gps-mm-matches', 'gps-rs-mm'].forEach(id => { const host = document.getElementById(id); if (host) { let e = host; while (e) { if (getComputedStyle(e).display === 'none') e.style.display = 'block'; e = e.parentElement; } } });
      const cr = []; for (const c of chips) { const im = c.querySelector('.mm-ic img.bg-gicon'); cr.push({ k: im ? (await loaded([im]))[0] : null, lab: c.querySelector('.mm-lbl').textContent.trim(), txt: c.textContent.replace(/\s+/g, ' ').trim() }); }
      // right stack: the shared bubble label helper
      const lbl = document.createElement('div'); lbl.className = 'lbl'; const rs = document.getElementById('gps-right-stack') || document.body; const bub = document.createElement('div'); bub.appendChild(lbl); rs.appendChild(bub);
      _bgBubbleLbl(lbl, 'quota', 'Quota', 'Tyler'); const bim = lbl.querySelector('img.bg-gicon'); const bL = bim ? (await loaded([bim]))[0] : null; const bTxt = lbl.textContent; bub.remove();
      // GPS Card
      const panel = document.getElementById('gps-scorecard-panel'); let card = []; if (panel) { panel.style.display = 'block'; panel.classList.add('is-open'); _bgGT.openGps = {}; try { await bgPaintGpsScorecard(); } catch (e) {} await W8(400);
        card = await loaded(window.__GI.imgs(document.getElementById('gps-game-tiles'), '.bg-gt-ic img.bg-gicon')); panel.style.display = 'none'; panel.classList.remove('is-open'); }
      if (ov) ov.classList.remove('open'); document.body.classList.remove('gps-open');
      return { cr, bL, bTxt, card }; });
    ok(G.cr.length >= 3 && G.cr.every(c => c.k && c.k.w > 0), tag + ' G1 GPS left stack: every game chip leads with the illustrated icon', G.cr);
    ok(G.cr.some(c => c.k && c.k.k === 'rocket') && G.bL && G.bL.k === 'quota' && G.cr.every(c => c.lab && /\S/.test(c.lab)), tag + ' G2 GPS chips: rocket (v2420) on the Nassau chip, Quota on its bubble (v2217: a whole-group Quota is a bubble, not a chip); the chip text keeps its emoji for the chip -> tile matcher', G.cr.map(c => [c.k && c.k.k, c.lab]));
    ok(G.bL && G.bL.k === 'quota' && G.bL.w > 0 && /Tyler/.test(G.bTxt), tag + ' G3 GPS right-stack bubble: the icon image + " · Name"', [G.bL, G.bTxt]);
    ok(G.card.length >= 6 && G.card.every(x => x.w > 0), tag + ' G4 GPS Card: the game tiles carry the icon images', G.card);

    // ============ B. Board: tiles + the Standard view heads ============
    const B = await p.evaluate(async () => { const { W8, loaded } = window.__GI; const { mk, cat } = window.__LIB; const g = mk(); ['skins', 'nassau', 'ctp', 'p3greenie', 'ryderCup', 'umbrella', 'animals', 'snake', 'junk'].forEach(k => { if (cat[k]) g.games[k] = cat[k][0]; });
      state.game = g; state.viewOnlyMode = false; switchTab('board'); renderBoard(); await W8(500); bgGtPaint(true); await W8(200);
      const tiles = await loaded(window.__GI.imgs(document.getElementById('game-tiles-list'), '.bg-gt-ic img.bg-gicon'));
      try { sessionStorage.setItem('bg_gt_view', 'standard'); } catch (e) {} bgGtPaint(true); renderBoard(); await W8(300); bgGtPaint(true); await W8(200);
      const heads = [...document.querySelectorAll('#game-results-list .game-result > .head > .lbl')].map(l => ({ t: l.textContent.replace(/\s+/g, ' ').trim().slice(0, 40), im: l.querySelector('img.bg-gicon') }));
      const hl = []; for (const h of heads) hl.push({ t: h.t, k: h.im ? (await loaded([h.im]))[0] : null });
      try { sessionStorage.removeItem('bg_gt_view'); } catch (e) {} bgGtPaint(true); await W8(200);
      const back = document.querySelectorAll('#game-tiles-list .bg-gt-card').length;
      return { tiles, hl, back }; });
    ok(B.tiles.length >= 8 && B.tiles.every(x => x.w > 0), tag + ' B1 Board: every game tile has its icon image', B.tiles);
    const hk = t => (B.hl.find(h => h.t.indexOf(t) >= 0) || {}).k;
    ok(B.hl.length >= 6 && B.hl.filter(h => h.k).length >= B.hl.length - 1, tag + ' B2 Board Standard view: the game heads lead with the icon image', B.hl.map(h => [h.t, h.k && h.k.k]));
    ok((hk('Closest to Pin') || {}).k === 'ctp' && (hk('Ryder Cup') || {}).k === 'ryderCup' && (hk('Par 3 Greenie') || {}).k === 'p3greenie', tag + ' B3 Standard heads: CTP (🎯), Ryder Cup (🏆), Par 3 Greenie (⛳) get their own icon, not the emoji\'s', B.hl.map(h => [h.t, h.k && h.k.k]));
    ok(B.back >= 8, tag + ' B4 back to Tiles: the tiles are all still there', B.back);

    // ============ N. in-game notification card ============
    const N = await p.evaluate(async () => { const { W8, loaded } = window.__GI; try { popupsEnabled = () => true; } catch (e) {}
      const out = {};
      for (const [body, msg, want] of [['\u{1F426} Kevin made a BIRDIE on #4!', { id: 'q1', kind: 'system', event: 'birdie' }, 'birdiePool'], ['\u{1F3AF} Gregory takes over closest to the pin on #8 — 4\' 2"', { id: 'q2', kind: 'system', event: 'ctp' }, 'ctp'], ['\u{1F3C6} Steve takes over first place in Quota (+3)', { id: 'q3', kind: 'system', event: 'lead' }, 'quota']]) {
        const host = document.createElement('div'); host.className = 'bg-gn-card'; host.style.cssText = 'position:fixed;left:0;top:0;z-index:999999'; host.innerHTML = bgGnCardHtml(body, msg); document.body.appendChild(host);
        const im = host.querySelector('.bg-gn-badge img.bg-gicon, .bg-gn-solo img.bg-gicon'); out[want] = im ? Object.assign((await loaded([im]))[0], { want, badgeTxt: (host.querySelector('.bg-gn-badge, .bg-gn-solo') || {}).textContent }) : { want, none: host.innerHTML.slice(0, 200) }; host.remove(); }
      return out; });
    ok(Object.values(N).every(x => x.k === x.want && x.w > 0), tag + ' N1 notification card: the badge is the game\'s illustrated icon (birdie, CTP, Quota lead)', N);

    // ============ E. tournament (Bad Golf Wednesday): Board pools, Event Leaderboard, Summary pool tiles, menus ============
    const E = await p.evaluate(async (EV) => { const { W8, loaded } = window.__GI;
      const TID = '521f7c21-5f55-45e4-8d8b-4005a9d54dcf'; const T = { id: TID, name: EV.name, num_days: 1, status: 'active', settings: JSON.parse(JSON.stringify(EV.settings)), commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at }));
      const g = rows.find(r => r.code === 'PINE27').data; delete g.finishedAt;
      t2Get = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      state.game = g; state.currentHole = 18; state.viewOnlyMode = false;
      switchTab('score'); renderScoreEntry(); bgFieldLive(g); await W8(400); try { bgFieldLiveRepaint(); } catch (e) {} renderScoreEntry(); await W8(1300);
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const score = await loaded(window.__GI.imgs(document.getElementById('score-game-tiles'), '.bg-gt-ic img.bg-gicon'));
      const scoreNames = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].map(c => c.querySelector('.bg-gt-name').textContent.trim() + '=' + ((c.querySelector('.bg-gt-ic img') || {}).dataset || {}).gk);
      const sg = document.getElementById('score-games-section'); if (sg) { sg.scrollIntoView({ block: 'start' }); window.scrollBy(0, -60); }
      switchTab('board'); renderBoard(); await W8(500); renderBoard(); await W8(1500); _bgGT.closedBoard = {}; bgGtPaint(true); await W8(300);
      const pools = await loaded(window.__GI.imgs(document.getElementById('board-pools-card'), '.bg-gt-ic img.bg-gicon'));
      const poolNames = [...document.querySelectorAll('#board-pools-card .bg-gt-card')].map(c => c.querySelector('.bg-gt-name').textContent.trim() + '=' + ((c.querySelector('.bg-gt-ic img') || {}).dataset || {}).gk);
      // Summary pool tiles
      const hostS = document.createElement('div'); hostS.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;background:var(--bg-page,#fff)'; hostS.innerHTML = _bgPotTableHtml(bgPotRowsForEvent(T, rows), 'Tournament Summary'); document.body.appendChild(hostS);
      const pot = [...hostS.querySelectorAll('.bg-pot-tile')].map(x => ({ nm: x.querySelector('.bg-pot-nm').textContent, im: x.querySelector('.bg-pot-ic img.bg-gicon') }));
      const potL = []; for (const x of pot) potL.push({ nm: x.nm, k: x.im ? (await loaded([x.im]))[0] : null }); hostS.remove();
      // Event Leaderboard
      await openEventLeaderboard(T); await W8(2600);
      const lbOv = [...document.querySelectorAll('.modal-overlay.show')].find(o => o.querySelector('#evlb-body'));
      const lb = lbOv ? await loaded(window.__GI.imgs(lbOv, 'img.bg-gicon')) : [];
      const lbText = lbOv ? lbOv.querySelector('#evlb-body').innerText : '';
      if (lbOv) lbOv.remove();
      // event pots menu + side pots + skins config
      openEventPotsMenu(T); await W8(300); const pm = document.getElementById('event-pots-menu'); const pmI = pm ? await loaded(window.__GI.imgs(pm, '.ep-ic img.bg-gicon')) : []; const pmN = pm ? pm.querySelectorAll('.ep-ic').length : 0; if (pm) pm.remove();
      let sp = [], spN = 0; try { openTourneySidePotsConfig(T, () => {}); await W8(300); const o = [...document.querySelectorAll('.modal-overlay.show')].pop(); sp = await loaded(window.__GI.imgs(o, '.ep-ic img.bg-gicon')); spN = o.querySelectorAll('.ep-ic').length; o.remove(); } catch (e) { sp = ['ERR ' + e]; }
      let sk = []; try { openTourneySkinsConfig(T, () => {}); await W8(300); const o = [...document.querySelectorAll('.modal-overlay.show')].pop(); sk = await loaded(window.__GI.imgs(o, '.ep-ic img.bg-gicon')); o.remove(); } catch (e) { sk = ['ERR ' + e]; }
      // cross-bet kind picker (the face painter over a select)
      const ov = document.createElement('div'); ov.innerHTML = '<select id="qa-xb-kind"><option value="match">Match play</option><option value="nassau">Nassau — front, back, total</option><option value="stroke">Stroke play</option><option value="quota">Quota</option></select><div class="bg-xb"><div class="bg-xb-opts" data-xb-for="qa-xb-kind"></div></div>'; document.body.appendChild(ov);
      bgXbFacePaint(ov); const xb = await loaded(window.__GI.imgs(ov, '.bg-xb-opt img.bg-gicon')); ov.remove();
      // text outputs keep plain text
      let txt = ''; try { const cp = await t2ComputeCombinedPayouts(T); txt = String(await buildCombinedSettleUpText(T, cp, { allowProvisional: true }) || ''); } catch (e) { txt = 'ERR ' + e; }
      let txt2 = ''; try { state.game = g; txt2 = String(await bgPlainRoundShareText(g) || ''); } catch (e) { txt2 = 'ERR ' + e; }
      let txt3 = ''; try { const { mk, cat } = window.__LIB; const g3 = mk(); ['skins', 'nassau', 'quota', 'ctp'].forEach(k => { g3.games[k] = cat[k][0]; }); state.game = g3; txt3 = String(await bgPlainRoundShareText(g3) || ''); state.game = g; } catch (e) { txt3 = 'ERR ' + e; }
      txt2 = txt2 + '\n----\n' + txt3;
      return { score, scoreNames, pools, poolNames, potL, lb, lbHas: lbText.length, pmI, pmN, sp, spN, sk, xb, txt: txt.slice(0, 400), txtImg: /<img|bg-gicon|game-icons/.test(txt), txt2Img: /<img|bg-gicon|game-icons/.test(txt2), txt2: txt2.slice(0, 600), txt3Len: txt3.length };
    }, EV);
    ok(E.score.length >= 3 && E.score.every(x => x.w > 0) && E.scoreNames.some(x => /^Quota pool=quota$/.test(x)), tag + ' E1 tournament Score: the pools and game tiles carry icon images (Quota pool = Quota)', E.scoreNames);
    ok(E.pools.length >= 2 && E.pools.every(x => x.w > 0) && E.poolNames.some(x => /^Closest to Pin=ctp$/.test(x)), tag + ' E2 Board > Pools: each pool tile has its icon (CTP = the pin, not the dart)', E.poolNames);
    ok(E.potL.length >= 2 && E.potL.every(x => x.k && x.k.w > 0), tag + ' E3 Summary pool tiles: an icon beside each pool name; the name text is unchanged', E.potL.map(x => [x.nm, x.k && x.k.k]));
    ok(E.lbHas > 0 && E.lb.length >= 2 && E.lb.every(x => x.w > 0), tag + ' E4 Event Leaderboard: game / pool icons are images that load', E.lb);
    ok(E.pmN >= 5 && E.pmI.length === E.pmN && E.pmI.every(x => x.w > 0), tag + ' E5 Event prize pools menu: every row\'s circle has its icon (the tidy had been blanking these too)', [E.pmN, E.pmI]);
    ok(E.spN === 4 && E.sp.length === 4 && E.sp.every(x => x.w > 0) && E.sk.length === 1 && E.sk[0].k === 'skins', tag + ' E6 Side pools + Tournament Skins config: icons', { sp: E.sp, sk: E.sk });
    ok(E.xb.length === 4 && ['match', 'nassau', 'stroke', 'quota'].every(k => E.xb.some(x => x.k === k && x.w > 0)), tag + ' E7 cross-bet picker: Match / Nassau / Stroke / Quota show the same icons as the games', E.xb);
    ok(!E.txtImg && !E.txt2Img && E.txt.length > 20 && E.txt3Len > 20 && !/ERR/.test(E.txt + E.txt2), tag + ' E8 texted standings and the round share text stay plain text (no <img>)', [E.txt, E.txt2]);
    if (W === 390 || dark) { await p.evaluate(async () => { switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); const s = document.getElementById('score-games-section'); s.scrollIntoView({ block: 'start' }); window.scrollBy(0, -60); }); await p.waitForTimeout(600); await p.screenshot({ path: SHOT + '/v2183_score_tiles_tourney_' + W + (dark ? '_dark' : '') + '.png' });
      await p.evaluate(async () => { switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 900)); bgGtPaint(true); const s = document.getElementById('board-pools-card'); s.scrollIntoView({ block: 'start' }); window.scrollBy(0, -60); }); await p.waitForTimeout(600); await p.screenshot({ path: SHOT + '/v2183_board_pools_' + W + (dark ? '_dark' : '') + '.png' }); }

    // ============ V. TV board pool cards ============
    const V = await p.evaluate(async (EV) => { const { W8, loaded } = window.__GI; _bgTvLoad = async () => JSON.parse(JSON.stringify(EV)); await bgTvOpen({ tid: 'qa', key: 'k' }); await W8(600);
      const el = document.getElementById('bgtv'); const t = el ? [...el.querySelectorAll('.bgtv-pool .t')].map(x => ({ t: x.textContent.trim(), im: x.querySelector('img.bg-gicon') })) : [];
      const r = []; for (const x of t) r.push({ t: x.t, k: x.im ? (await loaded([x.im]))[0] : null }); try { bgTvClose(); } catch (e) {} return r; }, EV);
    ok(V.length >= 1 && V.every(x => x.k && x.k.w > 0) && V.every(x => /^[A-Za-z]/.test(x.t)), tag + ' V1 TV board: each pool card title leads with its icon; the title text is unchanged', V.map(x => [x.t, x.k && x.k.k]));

    // ============ L. league side games use the setup form (the same pickers) ============
    const L = await p.evaluate(() => { const el = document.querySelector('#game-skins'); const lab = el && el.closest('.game-toggle'); return { inForm: !!(lab && lab.closest('#panel-setup, #setup-form, form, .panel')), img: !!(lab && lab.querySelector('.gt-ic img.bg-gicon[data-gk="skins"]')) }; });
    ok(L.img, tag + ' L1 league side games / Configure Day / group games: the shared setup pickers carry the icons', L);

    // ============ Z ============
    const Z = await p.evaluate(() => ({ emoji: bgGameIcon('skins'), prefix: bgGameIconPrefix('nassau'), fbKeys: BG_GICON_KEYS.length, imgNoKey: bgGameIconImg('nope', 20, 'X'), errSwap: (() => { const d = document.createElement('div'); d.innerHTML = bgGameIconImg('skins', 20); const i = d.querySelector('img'); bgGameIconErr(i); return d.innerHTML; })() }));
    ok(Z.emoji === '⛳' && Z.prefix === '🚩 ' && Z.fbKeys >= 77, tag + ' Z1 bgGameIcon / bgGameIconPrefix still return the emoji for text callers; 77+ icon keys (v2333: max1Stroke)', Z);
    ok(Z.imgNoKey === 'X' && /bg-gicon-fb/.test(Z.errSwap) && /⛳/.test(Z.errSwap) && !/<img/.test(Z.errSwap), tag + ' Z2 no file -> the emoji; an image that fails to load swaps back to the emoji', Z);
    ok(errs.length === 0, tag + ' Z3 no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
