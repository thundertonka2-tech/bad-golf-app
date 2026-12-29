require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa/qa_v2106_board_scorecard_tiles_standard_switch.js -- real Chromium, phone widths, light and dark, real taps.
// Tyler 11/29 13:44 (leaderboard screenshot): "Can you fix the score card here as well to be tiles? with the option to go to standard."
//   node qa/qa_v2106_board_scorecard_tiles_standard_switch.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 800) : '')); };
  const start = (p, o) => p.evaluate(async (o) => { o = o || {};
    if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const full = { G: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], S: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], T: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], L: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
    const players = [['G', 'Gregory', 'Jackson', 5], ['S', 'Steve', 'Miller', 4], ['T', 'Tyler', 'OConnor', 4], ['L', 'Larry', 'Perkins', 9]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
    const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < 12 ? v : null); }); const ids = players.map(x => x.id);
    const g = { code: 'BS' + Math.floor(Math.random() * 1e6), players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 7200000, firstScoreAt: Date.now() - 5400000, updatedAt: Date.now(),
      games: o.scramble ? { scramble: { value: 5, teamA: ['G', 'S'], teamB: ['T', 'L'] } } : { skins: { value: 1, net: true, participants: ids }, quota: { value: 5, participants: ids } } };
    if (o.scramble) g.scrambleData = { A: full.G.map((v, i) => i < 6 ? v : null), B: full.T.map((v, i) => i < 6 ? v : null) };
    saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); if (!o.keep) sessionStorage.removeItem('bg_board_sc_view'); } catch (e) {}
    try { _bgScStand.open = {}; _bgScStand.seeded = {}; } catch (e) {}
    state.game = g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 900));
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); return true; }, o);
  const snap = p => p.evaluate(() => { const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; const box = document.getElementById('board-sc-tiles'), wrap = document.getElementById('board-sc-wrap'), sw = document.getElementById('board-sc-view'), card = box.closest('.card');
    const rows = [...box.querySelectorAll('[data-ss-toggle]')]; const cr = card.getBoundingClientRect(); const N = s => String(s || '').replace(/\s+/g, ' ').trim();
    return { tiles: vis(box), table: vis(wrap), sw: sw && getComputedStyle(sw).display !== 'none' ? N(sw.textContent) : null, swH: sw ? Math.round(sw.getBoundingClientRect().height) : 0, n: rows.length, rowH: rows.map(r => Math.round(r.getBoundingClientRect().height)), open: rows.filter(r => r.getAttribute('aria-expanded') === 'true').map(r => r.dataset.ssToggle),
      txt: N(box.innerText).slice(0, 260), tabs: box.querySelectorAll('.bg-ss-tab').length, stdTabs: document.querySelectorAll('#scorecard caption .sc-tab').length, time: N((document.getElementById('round-duration') || {}).textContent),
      clip: [...box.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > cr.right + 1 || r.left < cr.left - 1); }).length, over: document.documentElement.scrollWidth > innerWidth, h2: N(card.querySelector('h2').innerText), pref: sessionStorage.getItem('bg_board_sc_view'),
      radius: rows.length ? getComputedStyle(rows[0].closest('.bg-ss-card') || rows[0]).borderRadius : '', scoreTiles: document.querySelectorAll('#bg-sc-stand [data-ss-toggle]').length }; });
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    await start(p, { dark });
    let S = await snap(p);
    ok(S.tiles && !S.table && S.n === 4 && S.rowH.every(h => h >= 56) && parseFloat(S.radius) >= 10, 'A1 ' + tag + ' the leaderboard\'s Scorecard opens on a tile per player; the wide table is hidden', S);
    ok(S.sw === 'Standard' && S.swH >= 44 && /^Scorecard/.test(S.h2), 'A2 ' + tag + ' a "Standard" button sits on the Scorecard title', { sw: S.sw, h: S.swH, h2: S.h2 });
    ok(S.open.join() === 'T' && /Tyler/.test(S.txt), 'A3 ' + tag + ' my own tile starts open, the others closed', S.open);
    ok(S.tabs === 0 && /^(?:⏱ )?1h 30m · live$/.test(S.time), 'A4 ' + tag + ' no game tabs on the tiles; the round time is still on the title', { tabs: S.tabs, time: S.time });
    ok(S.clip === 0 && !S.over, 'A5 ' + tag + ' nothing is cut off or runs off the side', { clip: S.clip, over: S.over });
    await p.locator('#board-sc-tiles [data-ss-toggle="S"]').scrollIntoViewIfNeeded(); await p.locator('#board-sc-tiles [data-ss-toggle="S"]').tap(); await p.waitForTimeout(420); S = await snap(p);
    ok(S.open.indexOf('S') >= 0 && S.clip === 0 && !S.over, 'A6 ' + tag + ' a tap opens another player\'s card, still inside the screen', S.open);
    const par = await p.evaluate(() => { const g = state.game, t = document.querySelector('#board-sc-tiles [data-ss-toggle="S"]').closest('.bg-ss-card') || document.getElementById('board-sc-tiles'); const want = g.scores.S.filter(v => v != null).reduce((a, b) => a + b, 0); return { want, has: new RegExp('\\b' + want + '\\b').test(t.innerText) }; });
    ok(par.has, 'A7 ' + tag + ' Steve\'s open card carries his gross total so far', par);
    await p.locator('#board-sc-view').scrollIntoViewIfNeeded(); await p.locator('#board-sc-view').tap(); await p.waitForTimeout(450); S = await snap(p);
    ok(!S.tiles && S.table && S.sw === 'Tiles' && S.pref === 'standard' && S.stdTabs >= 2, 'B1 ' + tag + ' tap Standard: the full table with its Strokes / Units / game tabs, the button reads "Tiles", remembered', S);
    await start(p, { dark, keep: true }); S = await snap(p);
    ok(!S.tiles && S.table && S.sw === 'Tiles', 'B2 ' + tag + ' the next round opens the way it was left (Standard)', { tiles: S.tiles, table: S.table });
    await p.locator('#board-sc-view').scrollIntoViewIfNeeded(); await p.locator('#board-sc-view').tap(); await p.waitForTimeout(450); S = await snap(p);
    ok(S.tiles && !S.table && S.sw === 'Standard' && S.pref === 'tiles', 'B3 ' + tag + ' tap Tiles: back to the tiles', S);
    const live = await p.evaluate(async () => { state.game.scores.T[12] = 2; renderBoard(); await new Promise(r => setTimeout(r, 500)); const t = document.querySelector('#board-sc-tiles [data-ss-toggle="T"]'); const g = state.game; const want = g.scores.T.filter(v => v != null).reduce((a, b) => a + b, 0) - g.pars.slice(0, 13).reduce((a, b) => a + b, 0); return { txt: t.innerText.replace(/\s+/g, ' '), want }; });
    ok(new RegExp((live.want > 0 ? '\\+' : live.want < 0 ? '[−-]' : 'E') + (live.want ? Math.abs(live.want) : '')).test(live.txt), 'B4 ' + tag + ' a new score updates the tile (gross to par)', live);
    if (W === 390) { try { await p.locator('#board-sc-tiles').screenshot({ path: '/tmp/v2106_board_sc.png' }); } catch (e) {} }
    await start(p, { dark, scramble: true }); S = await snap(p);
    ok(!S.tiles && S.table && S.sw === null, 'C1 ' + tag + ' a team-only round (scramble) keeps the standard scorecard, no button', { tiles: S.tiles, table: S.table, sw: S.sw });
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
