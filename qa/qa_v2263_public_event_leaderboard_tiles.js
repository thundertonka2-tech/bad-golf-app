require('./v2453_old_standard.js');   // v2453: this suite checks the table behind the tiles through the old Standard button
// qa_v2263_public_event_leaderboard_tiles.js -- v2263 (tourney) 07, Tyler decision 29: the public event page's
// Leaderboard tab opens in the tile look (one tile per player) with a Standard switch that brings the table back --
// same players, same order, same ties, same numbers. The choice survives the page refreshing itself.
//   node qa_v2263_public_event_leaderboard_tiles.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_public_event_leaderboard_tiles');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); await o.p.evaluate(L.PUB); const tag = W + (dark ? ' dark' : ' light');
    await o.p.evaluate(async () => { try { sessionStorage.removeItem('bg_evp_lb_view'); } catch (e) {} await window.__pubEvent('board'); });
    const snap = () => o.p.evaluate(() => { const el = document.getElementById('bgevp'); const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const tiles = [...el.querySelectorAll('.evp-lbt .bg-fs-row')].map(r => ({ pos: N(r.querySelector('.bg-et-pos').textContent), name: N(r.querySelector('.bg-fs-main strong').textContent), sub: N(r.querySelector('.bg-fs-main .small-text').textContent), big: N(r.querySelector('.bg-fs-amt').textContent), lbl: N(r.querySelector('.bg-fst-big small').textContent), av: !!r.querySelector('.bg-gt-av'),
        h: Math.round(r.getBoundingClientRect().height), right: Math.round(r.getBoundingClientRect().right), nameLines: Math.round(r.querySelector('.bg-fs-main strong').getBoundingClientRect().height / parseFloat(getComputedStyle(r.querySelector('.bg-fs-main strong')).lineHeight)) }));
      const table = [...el.querySelectorAll('.evp-row.lb:not(.hd)')].map(r => { const v = [...r.querySelectorAll('.v')].map(x => N(x.textContent)); return { pos: N(r.querySelector('.p').textContent), name: N(r.querySelector('.n').textContent), toPar: v[0], net: v[1], gross: v[2], thru: v[v.length - 1] }; });
      const sw = el.querySelector('#evp-lb-view'); const big = el.querySelector('.evp-lbt .bg-fs-amt.pos');
      return { tiles, table, sw: sw ? N(sw.textContent) : null, swH: sw ? Math.round(sw.getBoundingClientRect().height) : 0, head: N((el.querySelector('#evp-lb-head span') || {}).textContent), over: document.documentElement.scrollWidth - innerWidth, elOver: el.scrollWidth - el.clientWidth, vw: innerWidth,
        green: big ? window.__rgb(getComputedStyle(big).color) : null, tileBg: el.querySelector('.evp-lbt .bg-fs-row') ? getComputedStyle(el.querySelector('.evp-lbt .bg-fs-row')).borderRadius : '' }; });
    const first = await snap();
    T.ok(first.tiles.length === 5 && !first.table.length, tag + ' Leaderboard opens in tiles: five player tiles, no table', { tiles: first.tiles.length, table: first.table.length });
    T.ok(first.sw === 'Standard' && first.head === 'Leaderboard', tag + ' a "Leaderboard" heading carries a Standard switch', [first.head, first.sw]);
    T.ok(first.swH >= 44, tag + ' the switch is a 44px tap target', first.swH);
    T.ok(first.tiles.every(t => t.av && t.h >= 56 && t.lbl === 'To par') && parseFloat(first.tileBg) >= 12, tag + ' each tile has the player circle, the rounded tile shape and "To par" under the big number', first.tiles.slice(0, 2));
    T.ok(first.tiles.every(t => t.right <= first.vw) && first.over <= 0 && first.elOver <= 0, tag + ' tiles fit the phone: nothing sideways', [first.over, first.elOver]);
    T.ok(first.tiles.every(t => t.nameLines <= 2), tag + ' full names stay readable (two lines at most)', first.tiles.map(t => [t.name, t.nameLines]));
    T.ok(!!first.green && first.green[1] > first.green[0] + 30, tag + ' the under-par total is green on its tile', first.green);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    // Standard brings the table back
    await o.p.evaluate(() => { const b = document.querySelector('#evp-lb-view'); if (b) b.click(); }); await o.p.waitForTimeout(150); const std = await snap();
    T.ok(std.table.length === 5 && !std.tiles.length && std.sw === 'Tiles', tag + ' Standard brings the table back (switch now reads Tiles)', { table: std.table.length, tiles: std.tiles.length, sw: std.sw });
    // same information, same order
    const same = std.table.length === first.tiles.length && std.table.every((r, i) => { const t = first.tiles[i]; return t && t.pos === r.pos && t.name === r.name && t.big === r.toPar && t.sub.includes('Net ' + r.net) && t.sub.includes('Gross ' + r.gross) && (r.thru === 'F' ? /Finished/.test(t.sub) : t.sub.includes(r.thru)); });
    T.ok(same, tag + ' every tile shows its table row: place, name, to par, net, gross, thru -- same order', { table: std.table, tiles: first.tiles.map(t => [t.pos, t.name, t.big, t.sub]) });
    T.ok(std.over <= 0, tag + ' Standard view: nothing sideways', std.over);
    // the choice survives the page's own refresh
    await o.p.evaluate(async () => { await _bgEvpRender(false); }); const kept = await snap();
    T.ok(kept.table.length === 5 && !kept.tiles.length, tag + ' the choice survives the page refreshing itself', { table: kept.table.length, tiles: kept.tiles.length });
    await o.p.evaluate(() => { const b = document.querySelector('#evp-lb-view'); if (b) b.click(); }); await o.p.waitForTimeout(150); const back = await snap();
    T.ok(back.tiles.length === 5 && !back.table.length && back.sw === 'Standard', tag + ' Tiles switches back', { tiles: back.tiles.length, sw: back.sw });
    // the other tabs are untouched: Scorecard still paints its own tiles, and the Leaderboard switch is not on it
    const other = await o.p.evaluate(async () => { const el = document.getElementById('bgevp'); el.querySelector('[data-evtab="card"]').click(); await new Promise(r => setTimeout(r, 1500)); const a = { sc: !!el.querySelector('#rb-sc-tiles'), lb: !!el.querySelector('#evp-lb-view') }; el.querySelector('[data-evtab="board"]').click(); await new Promise(r => setTimeout(r, 300)); a.back = el.querySelectorAll('.evp-lbt .bg-fs-row').length; return a; });
    T.ok(other.sc && !other.lb && other.back === 5, tag + ' Scorecard tab unchanged; coming back to Leaderboard shows the tiles', other);
    // a tie reads T
    const tie = await o.p.evaluate(async () => { const g = window.__pubG(); g.scores.p0 = g.scores.p3.slice(); g.players[0].hcp = g.players[3].hcp; g.players[0].rawHcp = g.players[3].rawHcp; _bgEvp.data.rounds = [g]; await _bgEvpRender(false); return [...document.querySelectorAll('#bgevp .evp-lbt .bg-et-pos')].map(x => x.textContent.trim()); });
    T.ok(tie.filter(x => /^T\d/.test(x)).length >= 2 && tie[0] === '1', tag + ' tied players read "T" before the place, as in the table', tie);
    T.ok(!o.errs.length, tag + ' no page errors', o.errs); await o.close();
  }
  T.done();
})();
