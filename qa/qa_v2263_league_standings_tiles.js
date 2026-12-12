// qa_v2263_league_standings_tiles.js -- v2263 (tourney) 08: the League standings table (the Standings screen and the
// league card's Board pop-up) is drawn as tiles -- one per player, same order, same figures -- not hairline rows.
//   node qa_v2263_league_standings_tiles.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
const READ = `(root) => { const N = s => String(s || '').replace(/\\s+/g, ' ').trim(); const el = document.querySelector(root); if (!el) return null;
  const tiles = [...el.querySelectorAll('.bg-lg-stl .bg-fs-row')].map(r => { const q = r.getBoundingClientRect(), cs = getComputedStyle(r); return { pos: N((r.querySelector('.bg-et-pos') || {}).textContent), name: N((r.querySelector('.bg-fs-main strong') || {}).textContent), sub: N((r.querySelector('.bg-fs-main .small-text') || {}).textContent), big: N((r.querySelector('.bg-fs-amt') || {}).textContent), small: N((r.querySelector('.bg-fst-big small') || {}).textContent), h: Math.round(q.height), right: Math.round(q.right), radius: parseFloat(cs.borderTopLeftRadius), border: parseFloat(cs.borderTopWidth) }; });
  const old = [...el.querySelectorAll('div[style*="border-top:1px solid"]')].filter(d => /display:flex/.test(d.getAttribute('style') || '') && /%|played|round/.test(d.textContent)).length;
  return { tiles, old, text: N(el.innerText), over: document.documentElement.scrollWidth - innerWidth, vw: innerWidth }; }`;
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_league_standings_tiles');
  const WANT = [['1', 'IDrive Bombs', '4-0-0', '100%', '8.0 / 8.0'], ['2', 'Kevin Wells', '3-1-0', '75%', '6.0 / 8.0'], ['3', 'Hoon Park', '2-2-0', '50%', '4.0 / 8.0'], ['4', 'Britt Kerbo', '1-3-0', '25%', '2.0 / 8.0']];
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    // the Standings screen
    await o.p.evaluate(`(async () => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); switchTab('league'); await wait(1000); await lgOpenStandings('ls1'); await wait(1800); })()`);
    const s = await o.p.evaluate('(' + READ + ')("#league-body")');
    T.ok(!!s && s.tiles.length === 4 && s.old === 0, tag + ' Standings screen: four tiles, no hairline rows left', s && { tiles: s.tiles.length, old: s.old });
    T.ok(!!s && WANT.every((w, i) => { const t = s.tiles[i]; return t && t.pos === w[0] && t.name === w[1] && t.sub.includes(w[2]) && t.sub.includes('4 played') && t.big === w[3] && t.small === w[4]; }), tag + ' Standings screen: each tile shows place, name, record, percentage and points -- same order and figures', s && s.tiles.map(t => [t.pos, t.name, t.sub, t.big, t.small]));
    T.ok(!!s && s.tiles.every(t => t.radius >= 12 && t.border >= 1 && t.h >= 56 && t.right <= s.vw), tag + ' Standings screen: tiles have the rounded tile shape and fit the screen', s && s.tiles[0]);
    T.ok(!!s && /Table\s*4/.test(s.text) && s.over <= 0, tag + ' Standings screen: the "Table 4" heading is still there; nothing sideways', s && s.over);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    // the Board pop-up on the league card
    await o.p.evaluate(`(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); switchTab('league'); await wait(900); await lgOpenBoardModal('ls1'); await wait(1200); })()`);
    const m = await o.p.evaluate('(' + READ + ')("#lg-board-body")');
    T.ok(!!m && m.tiles.length === 4 && m.old === 0, tag + ' Board pop-up: four tiles, no hairline rows left', m && { tiles: m.tiles.length, old: m.old });
    T.ok(!!m && WANT.every((w, i) => { const t = m.tiles[i]; return t && t.pos === w[0] && t.name === w[1] && t.sub === w[2] && t.big === w[3]; }), tag + ' Board pop-up: place, name, record and percentage -- same order and figures', m && m.tiles.map(t => [t.pos, t.name, t.sub, t.big]));
    T.ok(!!m && m.tiles.every(t => t.radius >= 12 && t.right <= m.vw) && m.over <= 0, tag + ' Board pop-up: tile shape, fits the screen', m && m.over);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT.replace(/(\.jpe?g)$/i, '_board$1'), type: 'jpeg', quality: 85 });
    // a to-par season with a player out of the race: the note and the dimmed tile survive
    const tp = await o.p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); document.getElementById('lg-board-modal').remove(); const orig = supa.rpc.bind(supa);
      supa.rpc = (fn, a) => fn === 'league_standings_get' ? Promise.resolve({ data: [{ rank: 1, name: 'Kevin Wells', race: 'to_par_total', to_par: -3, weeks_played: 2, low_net: 68, entrant_id: 'a' }, { rank: 2, name: 'Hoon Park', race: 'to_par_total', to_par: 4, weeks_played: 1, dq: true, dq_week: 2, entrant_id: 'b' }], error: null }) : orig(fn, a);
      await lgOpenStandings('ls1'); await wait(1800); supa.rpc = orig; const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      return [...document.querySelectorAll('#league-body .bg-lg-stl .bg-fs-row')].map(r => ({ cls: r.className, name: N(r.querySelector('strong').textContent), main: N(r.querySelector('.bg-fs-main').textContent), big: N(r.querySelector('.bg-fs-amt').textContent), small: N(r.querySelector('.bg-fst-big small').textContent), op: getComputedStyle(r).opacity })); });
    T.ok(tp.length === 2 && tp[0].big === '-3' && /2 rounds/.test(tp[0].main) && /best net 68/.test(tp[0].main) && tp[0].small === 'through 2', tag + ' to-par season: total big, rounds and best net under the name, "through 2" under the total', tp[0]);
    T.ok(tp.length === 2 && tp[1].big === 'OUT' && /Out of the race — no card for week 2/.test(tp[1].main) && /is-wd/.test(tp[1].cls) && parseFloat(tp[1].op) < 1, tag + ' a player out of the race: OUT, the reason, and a dimmed tile', tp[1]);
    T.ok(!o.errs.length, tag + ' no page errors', o.errs); await o.close();
  }
  T.done();
})();
