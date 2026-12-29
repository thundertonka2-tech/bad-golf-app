require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2103_game_tiles_both_screens_bubble_jump.js -- real Chromium, phone widths, light and dark, real taps.
// Tyler 11/29: a tile for every game (sample B) on the Score screen and in Game results, a Standard / Tiles button on
// Game results, a GPS bubble lands on its game's tile (open, the others closed), game tabs only in the Standard
// scorecard, and the round time is kept.
//   node qa/qa_v2103_game_tiles_both_screens_bubble_jump.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const start = (p, o) => p.evaluate(async (o) => {
    o = o || {};
    if (o.dark) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const full = { G: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], S: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], T: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], L: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
    const players = [['G', 'Gregory', 'Jackson', 5], ['S', 'Steve', 'Miller', 4], ['T', 'Tyler', 'OConnor', 4], ['L', 'Larry', 'Perkins', 9]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
    const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < 12 ? v : null); });
    const ids = players.map(x => x.id);
    const g = { code: 'GT' + Math.floor(Math.random() * 1e6), players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 7200000, firstScoreAt: Date.now() - 5400000, updatedAt: Date.now(),
      games: o.noGames ? {} : { skins: { value: 1, net: true, participants: ids }, quota: { value: 5, participants: ids }, stroke: { net: true, buyin: 5, hcpPct: 100, participants: ids }, stableford: { value: 1, participants: ids }, elevens: { value: 5, net: true, payout: 'winner', participants: ids }, ctp: { holes: [4, 8, 12, 17], value: 5, participants: ids } } };
    saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); sessionStorage.removeItem('bg_gt_view'); sessionStorage.removeItem('bg_sc_view'); } catch (e) {}
    try { _bgGT.openScore = {}; _bgGT.closedBoard = {}; } catch (e) {}
    state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1300));
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); return true; }, o);
  const snap = (p, where) => p.evaluate((where) => { const list = document.getElementById(where === 'board' ? 'game-tiles-list' : 'score-game-tiles'), src = document.getElementById('game-results-list'); const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
    const cards = [...list.querySelectorAll('.bg-gt-card')]; const nums = s => (String(s).match(/\d+(?:\.\d+)?/g) || []);
    const srcCards = [...src.children].filter(c => c.classList.contains('game-result'));
    return { n: cards.length, srcN: srcCards.length, listShown: vis(list), srcShown: vis(src), keys: cards.map(c => c.dataset.gtKey), open: cards.filter(c => c.classList.contains('bg-gt-open')).map(c => c.dataset.gtKey),
      names: cards.map(c => c.querySelector('.bg-gt-name').innerText.trim()), rowH: cards.map(c => Math.round(c.querySelector('.bg-gt-row').getBoundingClientRect().height)),
      clip: (() => { const bad = []; cards.forEach(c => { const cr = c.getBoundingClientRect(); c.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > cr.right + 1 || r.left < cr.left - 1)) bad.push(c.dataset.gtKey + ':' + String(e.className || e.tagName).slice(0, 24)); }); const nm = c.querySelector('.bg-gt-name'); if (nm.scrollWidth > nm.clientWidth + 1) bad.push(c.dataset.gtKey + ':name-clipped'); }); return bad.slice(0, 8); })(),
      sfRows: [...document.querySelectorAll('.bg-gt-card')].filter(c => /Stableford/.test(c.textContent) && c.querySelector('.bg-wf-r')).map(c => [...c.querySelectorAll('.bg-bk-tot')].filter(r => r.querySelector('.bg-ss-av')).length)[0],
      parity: cards.map((c, i) => { if (!c.classList.contains('bg-gt-open')) return null; const want = nums((() => { const w = document.createTreeWalker(srcCards[i], NodeFilter.SHOW_TEXT), t = []; while (w.nextNode()) t.push(w.currentNode.nodeValue); return t.join(' '); })()), have = nums(c.innerText); const pool = have.slice(); return want.filter(x => { const k = pool.indexOf(x); if (k >= 0) { pool.splice(k, 1); return false; } return true; }); }),
      plRows: cards.map(c => c.querySelectorAll('.bg-gt-pl, .bg-gt-fq').length), avs: cards.map(c => c.querySelectorAll('.bg-gt-pl .bg-gt-av, .bg-gt-fq .bg-gt-av').length),   /* v2263: a Quota tile's player rows are the points · quota · pace rows (.bg-gt-fq) */ holes: cards.map(c => c.querySelectorAll('.bg-gt-hl').length),
      over: document.documentElement.scrollWidth > innerWidth, time: [(document.getElementById('score-round-duration') || {}).textContent, (document.getElementById('round-duration') || {}).textContent], tabs: document.querySelectorAll('#bg-sc-stand .bg-ss-tab').length }; }, where);
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await start(p, { dark });
    // ================= A. the Score screen =================
    let S = await snap(p, 'score');
    ok(S.n >= 5 && S.n === S.srcN && S.listShown, 'A1 ' + tag + ' a Games section on the Score screen with one tile per game the Board shows', { n: S.n, src: S.srcN, names: S.names });
    ok(['Skins', 'Quota', 'Stableford', "11's"].every(x => S.names.indexOf(x) >= 0) && new Set(S.keys).size === S.keys.length, 'A2 ' + tag + ' Skins, Quota, Stableford and 11\'s each have their own tile (unique keys)', S.names);
    ok(S.open.length === 0 && S.rowH.every(h => h >= 56), 'A3 ' + tag + ' they start closed; every tile header is a full tap target', { open: S.open, h: S.rowH });
    ok(S.tabs === 0, 'A4 ' + tag + ' the scorecard tiles carry no game tabs', S.tabs);
    ok(/^(⏱ )?1h 30m · live$/.test(String(S.time[0]).trim()), 'A5 ' + tag + ' the round time is on the Score screen', S.time);
    for (let i = 0; i < S.n; i++) { const r = p.locator('#score-game-tiles .bg-gt-row').nth(i); await r.scrollIntoViewIfNeeded(); await r.tap(); await p.waitForTimeout(420); }
    S = await snap(p, 'score');
    ok(S.open.length === S.n, 'A6 ' + tag + ' a tap opens each tile', S.open);
    ok(S.parity.every(x => x && x.length === 0), 'A7 ' + tag + ' every number the Standard view shows for a game is in its tile', S.parity);
    const qi = S.names.indexOf('Quota'), si = S.names.indexOf('Stableford'), ki = S.names.indexOf('Skins');
    ok(S.plRows[qi] === 4 && S.avs[qi] === 4 && S.sfRows === 4, 'A8 ' + tag + ' Quota and Stableford are a row per player, each with his circle', { pl: S.plRows, av: S.avs });
    ok(S.holes[ki] >= 1, 'A9 ' + tag + ' Skins is a row per hole', S.holes);
    ok(S.clip.length === 0 && !S.over, 'A10 ' + tag + ' open: nothing leaves its tile, no name is clipped, nothing runs off the side', S.clip);
    const before = S.holes[ki]; const pb = p.locator('#score-game-tiles [data-gt-key="skins"] .bg-gt-btn');
    if (await pb.count()) { await pb.first().scrollIntoViewIfNeeded(); await pb.first().tap(); await p.waitForTimeout(700); S = await snap(p, 'score'); ok(S.holes[S.names.indexOf('Skins')] > before, 'A11 ' + tag + ' the tile\'s "Show all holes" button works (it drives the original)', { before, now: S.holes }); }
    else ok(true, 'A11 ' + tag + ' (no show-all button in this state)');
    // the source changes late (a field repaint): the tiles follow
    await p.evaluate(() => { const c = [...document.getElementById('game-results-list').children].find(x => /Quota/.test(x.innerText)); const s = c.querySelector('.sub'); s.textContent = s.textContent.replace(/\d+ pts/, '99 pts'); }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => /99 pts/.test(document.querySelector('#score-game-tiles [data-gt-key="quota"]').innerText)), 'A12 ' + tag + ' a late change to the game\'s results shows on its tile');
    // ================= B. a GPS bubble =================
    await p.evaluate(async () => { switchTab('board'); await new Promise(r => setTimeout(r, 200)); window.scrollTo(0, 0); bgGoGameTile(/quota/i); await new Promise(r => setTimeout(r, 900)); });
    let J = await p.evaluate(() => { const t = document.querySelector('#score-game-tiles [data-gt-key="quota"]'), r = t.getBoundingClientRect(); return { score: document.getElementById('panel-score').classList.contains('active'), open: [...document.querySelectorAll('#score-game-tiles .bg-gt-open')].map(c => c.dataset.gtKey), top: Math.round(r.top), inView: r.top >= 0 && r.top < innerHeight * 0.6 }; });
    ok(J.score && J.open.join() === 'quota' && J.inView, 'B1 ' + tag + ' the Quota bubble: Score screen, the Quota tile open and on screen, every other game tile closed', J);
    await p.evaluate(async () => { window.scrollTo(0, 0); bgGoGameTile(/11.s/i); await new Promise(r => setTimeout(r, 900)); });
    J = await p.evaluate(() => { const t = document.querySelector('#score-game-tiles [data-gt-key="11-s"]'), r = t.getBoundingClientRect(); return { open: [...document.querySelectorAll('#score-game-tiles .bg-gt-open')].map(c => c.dataset.gtKey), inView: r.top >= 0 && r.top < innerHeight * 0.6 }; });
    ok(J.open.join() === '11-s' && J.inView, 'B2 ' + tag + ' then the 11\'s bubble: 11\'s open, Quota closed again', J);
    await p.evaluate(async () => { window.scrollTo(0, 0); bgGoGameTile(/nassau/i); await new Promise(r => setTimeout(r, 900)); });
    J = await p.evaluate(() => { const r = document.getElementById('score-games-section').getBoundingClientRect(); return { score: document.getElementById('panel-score').classList.contains('active'), secInView: r.top < innerHeight && r.bottom > 0 }; });
    ok(J.score && J.secInView, 'B3 ' + tag + ' a bubble for a game with no tile yet still lands on the Games section', J);
    // ================= C. Game results on the leaderboard =================
    await p.evaluate(async () => { switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 500)); document.getElementById('game-results-card').scrollIntoView({ block: 'start' }); });
    let B = await snap(p, 'board'); const sw = () => p.evaluate(() => { const s = document.getElementById('bg-gt-switch'); return { t: s.innerText.trim(), h: s.getBoundingClientRect().height, shown: getComputedStyle(s).display !== 'none' }; });
    ok(B.n === B.srcN && B.listShown && !B.srcShown && B.open.length === B.n, 'C1 ' + tag + ' Game results shows the tiles (all open) and the old text is hidden', { n: B.n, list: B.listShown, src: B.srcShown, open: B.open.length });
    ok(B.clip.length === 0 && !B.over && B.parity.every(x => x && x.length === 0), 'C2 ' + tag + ' same numbers as the Standard view, nothing clipped', { clip: B.clip, parity: B.parity });
    let sv = await sw(); ok(sv.t === 'Standard' && sv.shown && sv.h >= 44, 'C3 ' + tag + ' a "Standard" button sits on the Game results title', sv);
    ok(/^(⏱ )?1h 30m · live$/.test(String(B.time[1]).trim()), 'C4 ' + tag + ' the round time is still on the leaderboard', B.time);
    await p.locator('#bg-gt-switch').tap(); await p.waitForTimeout(450); B = await snap(p, 'board'); sv = await sw();
    ok(!B.listShown && B.srcShown && sv.t === 'Tiles' && (await p.evaluate(() => sessionStorage.getItem('bg_gt_view'))) === 'standard', 'C5 ' + tag + ' tap Standard: the old Game results text, the button reads "Tiles", and it is remembered', { list: B.listShown, src: B.srcShown, sv });
    await p.locator('#bg-gt-switch').tap(); await p.waitForTimeout(450); B = await snap(p, 'board');
    ok(B.listShown && !B.srcShown && B.n === B.srcN, 'C6 ' + tag + ' tap Tiles: back to the tiles', { list: B.listShown, src: B.srcShown });
    const k0 = B.keys[0]; await p.locator('#game-tiles-list .bg-gt-row').first().tap(); await p.waitForTimeout(450); B = await snap(p, 'board');
    ok(B.open.indexOf(k0) < 0 && B.open.length === B.n - 1, 'C7 ' + tag + ' a tap closes a tile on the leaderboard', B.open);
    if (W === 390) { try { await p.locator('#game-results-card').screenshot({ path: '/tmp/v2103_board.png' }); } catch (e) {} }
    // ================= U. Units standings + Per-game breakdown, the tile look =================
    await p.evaluate(async () => { renderBoard(); await new Promise(r => setTimeout(r, 500)); });
    const U = await p.evaluate(() => { const mb = document.getElementById('money-board'), bd = document.getElementById('money-breakdown'); const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const rows = [...mb.querySelectorAll('.lb-row')]; const tbl = bd.querySelector('table'), wrap = tbl && tbl.parentElement; const cards = [...bd.querySelectorAll('.bg-bd-card')];
      const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
      const heads = tbl ? [...tbl.querySelectorAll('thead th')].map(t => N(t.textContent)) : [], trs = tbl ? [...tbl.querySelectorAll('tbody tr')].map(tr => [...tr.cells].map(c => N(c.textContent))) : [];
      const clip = []; rows.concat(cards).forEach(c => { const cr = c.getBoundingClientRect(); c.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > cr.right + 1 || r.left < cr.left - 1)) clip.push(String(e.className || e.tagName).slice(0, 30)); }); });
      cards.forEach(c => c.querySelectorAll('.bg-bd-pill, .bg-bd-tot b').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) clip.push('cut:' + e.textContent); }));
      return { rows: rows.length, av: rows.filter(r => r.querySelector('.name .bg-gt-av')).length, rowH: rows.map(r => Math.round(r.getBoundingClientRect().height)), radius: rows.length ? getComputedStyle(rows[0]).borderRadius : '', moneyPx: rows.length ? parseFloat(getComputedStyle(rows[0].querySelector('.money')).fontSize) : 0,
        winCol: (() => { const w = mb.querySelector('.money.pos'), l = mb.querySelector('.money.neg'), ps = mb.querySelector('.lb-row > .pos'); return w && l ? [getComputedStyle(w).color !== getComputedStyle(ps).color, getComputedStyle(w).color !== getComputedStyle(l).color] : null; })(), nmCut: rows.filter(r => { const e = r.querySelector('.bg-lb-nm'); return !e || e.getBoundingClientRect().width < 60; }).length,
        tblShown: vis(wrap), cards: cards.length, trs: trs.length, heads,
        same: cards.every((c, i) => { const t = trs[i]; if (!t) return false; const keep = t.slice(1, -1).filter(v => v && !/^[—–-]$|^0(\.0+)?$/.test(v)); const got = [N(c.querySelector('.bg-bd-nm').textContent)].concat([...c.querySelectorAll('.bg-bd-pill')].map(e => N(e.textContent))).concat([N(c.querySelector('.bg-bd-tot b').textContent)]); return JSON.stringify(got) === JSON.stringify([t[0]].concat(keep, [t[t.length - 1]])); }),   /* v2172: only the games that moved his units */
        labels: cards.length ? [...cards[0].querySelectorAll('.bg-bd-ln > span')].map(e => N(e.textContent)) : [], bdAv: cards.filter(c => c.querySelector('.bg-gt-av')).length,
        hint: [...bd.querySelectorAll('*')].filter(e => /swipe horizontally/i.test(e.textContent) && e.children.length === 0 && vis(e)).length, clip: clip.slice(0, 8), over: document.documentElement.scrollWidth > innerWidth, bdOver: bd.scrollWidth > bd.clientWidth + 1 }; });
    ok(U.rowH.every(h => h === 0) /* v2170: Units standings is hidden (Unit Totals carries it) */ || U.rows === 4 && U.av === 4 && U.rowH.every(h => h >= 56) && parseFloat(U.radius) >= 12 && U.moneyPx >= 20 && U.nmCut === 0 && U.winCol && U.winCol[0] && U.winCol[1], 'U1 ' + tag + ' Units standings: a rounded tile per player with his circle, a readable name and a big units number', U);
    ok(U.cards === 4 && U.cards === U.trs && !U.tblShown && U.hint === 0, 'U2 ' + tag + ' Per-game breakdown: a tile per player; the sideways table and its "swipe" hint are gone', { cards: U.cards, trs: U.trs, tbl: U.tblShown, hint: U.hint });
    ok(U.same && U.labels.every(l => U.heads.slice(1, -1).map(h => h.replace(/^Quota \(field\)$/i, 'Quota pool')).includes(l)) && U.bdAv === 4, 'U3 ' + tag + ' every figure and game name on the tiles is the table\'s own, in the same order', { labels: U.labels, heads: U.heads });
    ok(U.clip.length === 0 && !U.over && !U.bdOver, 'U4 ' + tag + ' nothing is cut off or runs off the side', { clip: U.clip, over: U.over, bdOver: U.bdOver });
    await p.evaluate(async () => { state.game.scores.T[12] = 3; state.game.scores.G[12] = 6; state.game.scores.S[12] = 4; state.game.scores.L[12] = 5; renderBoard(); await new Promise(r => setTimeout(r, 400)); });
    const U2 = await p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const bd = document.getElementById('money-breakdown'); const trs = [...bd.querySelectorAll('table tbody tr')].map(tr => N(tr.cells[tr.cells.length - 1].textContent)); return { n: bd.querySelectorAll('.bg-bd-tiles').length, trs, tot: [...bd.querySelectorAll('.bg-bd-tot b')].map(e => N(e.textContent)) }; });
    ok(U2.n === 1 && JSON.stringify(U2.trs) === JSON.stringify(U2.tot), 'U5 ' + tag + ' after another hole is scored the tiles are repainted once, with the new totals', U2);
    try { await p.locator('#money-board').screenshot({ path: '/tmp/v2103_units_' + W + '.png' }); await p.locator('#money-breakdown').screenshot({ path: '/tmp/v2103_bd_' + W + '.png' }); } catch (e) {}
    // ================= D. a round with no games =================
    await start(p, { dark, noGames: true });
    const D = await p.evaluate(async () => { const sec = document.getElementById('score-games-section'); switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 400)); return { sec: sec.style.display, sw: getComputedStyle(document.getElementById('bg-gt-switch')).display, tiles: document.querySelectorAll('.bg-gt-card').length }; });
    ok(D.sec === 'none' && D.sw === 'none' && D.tiles === 0, 'D1 ' + tag + ' no games: no Games section, no switch, no tiles', D);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  const src = fs.readFileSync(FILE, 'utf8');
  ok(['gps-quota-bubble', 'gps-elevens-bubble', 'gps-stableford-bubble', 'gps-bbb-bubble', 'gps-splix-bubble', 'gps-niners-bubble', 'gps-nassau-bubble', 'gps-pog-bubble'].every(id => src.indexOf("['" + id + "', /") > 0) && src.indexOf('close(); bgGoGameTile(pr[1]);') > 0, 'E1 all eight game bubbles are wired to their own tile');
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
