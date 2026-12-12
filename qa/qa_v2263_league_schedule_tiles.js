// qa_v2263_league_schedule_tiles.js -- v2263 (tourney) 09: on the League schedule screen each fixture is a tile row
// (who v who on the left, the result on the right), not a hairline row. Same fixtures, same order, same words.
//   node qa_v2263_league_schedule_tiles.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_league_schedule_tiles');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    const grab = () => o.p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const el = document.getElementById('league-body');
      const rows = [...el.querySelectorAll('.bg-lg-fxl .bg-et-row')].map(r => { const q = r.getBoundingClientRect(), cs = getComputedStyle(r); return { left: N((r.querySelector('.bg-lg-fxm') || {}).textContent), right: N((r.querySelector('.bg-lg-fxr') || {}).textContent), h: Math.round(q.height), r: Math.round(q.right), radius: parseFloat(cs.borderTopLeftRadius), border: parseFloat(cs.borderTopWidth), bold: [...r.querySelectorAll('.bg-lg-fxm strong')].map(x => N(x.textContent)) }; });
      const old = [...el.querySelectorAll('div[style*="border-top:1px solid"]')].filter(d => /align-items:baseline/.test(d.getAttribute('style') || '')).length;
      const cards = [...el.querySelectorAll('.card')].map(c => N(c.innerText)).filter(x => /^Week \d/.test(x));
      return { rows, old, cards, over: document.documentElement.scrollWidth - innerWidth, vw: innerWidth }; });
    await o.p.evaluate(`(async () => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); switchTab('league'); await wait(1000); await lgOpenSchedule('ls1'); await wait(1800); })()`);
    const s = await grab();
    T.ok(s.rows.length === 2 && s.old === 0, tag + ': the two fixtures of week 2 are tile rows, no hairline rows left', { rows: s.rows.length, old: s.old });
    T.ok(s.rows.length === 2 && s.rows[0].left === 'IDrive Bombs v Kevin Wells' && s.rows[1].left === 'Hoon Park v Britt Kerbo', tag + ': same fixtures, same order, same words', s.rows.map(r => r.left));
    T.ok(s.rows.every(r => r.radius >= 12 && r.border >= 1 && r.h >= 44 && r.r <= s.vw), tag + ': rows have the rounded tile shape and fit the screen', s.rows[0]);
    T.ok(s.cards.length === 3 && /^Week 1/.test(s.cards[0]) && /Nothing scheduled yet\./.test(s.cards[0]) && /^Week 2 .*open/.test(s.cards[1]), tag + ': the week cards, their dates and "Nothing scheduled yet." are unchanged', s.cards.map(c => c.slice(0, 40)));
    T.ok(s.over <= 0, tag + ': nothing sideways', s.over);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    // results, a halved match, a bye and a field week keep their words on the right of the tile
    const r2 = await o.p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const from = supa.from.bind(supa); let seen = null;
      supa.from = (tbl) => { const qb = from(tbl); if (tbl !== 'league_matchups') return qb; const then = qb.then ? qb.then.bind(qb) : null;
        return new Proxy(qb, { get(t, k) { if (k === 'then') return (res, rej) => Promise.resolve(t).then(r => { try { const d = (r && r.data) || []; if (d.length >= 2) { seen = d.length; d[0] = Object.assign({}, d[0], { status: 'final', a_points: 3, b_points: 1 }); d[1] = Object.assign({}, d[1], { status: 'final', a_points: 2, b_points: 2 }); d.push(Object.assign({}, d[0], { id: 'x-bye', kind: 'bye', b_entrant_id: null, status: 'scheduled', a_points: null, b_points: null })); d.push(Object.assign({}, d[0], { id: 'x-vf', kind: 'vs_field', b_entrant_id: null, status: 'final', a_points: 1, b_points: null, result_json: { position: 3, tied_with: 1, net_total: 71 } })); } } catch (e) {} return r; }).then(res, rej); const v = t[k]; return typeof v === 'function' ? (...a) => { const out = v.apply(t, a); return out === t ? this.__p || (this.__p = new Proxy(t, this)) : out; } : v; } }); };
      await lgOpenSchedule('ls1'); await wait(1800); supa.from = from;
      return { seen, rows: [...document.querySelectorAll('#league-body .bg-lg-fxl .bg-et-row')].map(r => [N((r.querySelector('.bg-lg-fxm') || {}).textContent), N((r.querySelector('.bg-lg-fxr') || {}).textContent), [...r.querySelectorAll('.bg-lg-fxm strong')].map(x => N(x.textContent)).join()]) }; });
    if (r2.seen) {
      T.ok(r2.rows.some(x => x[0] === 'IDrive Bombs v Kevin Wells' && /^3(\.0)?\u20131(\.0)?$/.test(x[1]) && x[2] === 'IDrive Bombs'), tag + ': a decided match shows the winner in bold and the score (3 to 1) on the right', r2.rows);
      T.ok(r2.rows.some(x => x[1] === 'halved') && r2.rows.some(x => /· bye$/.test(x[0])) && r2.rows.some(x => x[1] === 'T3 · 71 net'), tag + ': "halved", a bye and a field week\'s "T3 · 71 net" keep their words', r2.rows);
    } else T.ok(true, tag + ': (fake cloud returned no fixtures to decorate -- result wording not exercised)');
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
