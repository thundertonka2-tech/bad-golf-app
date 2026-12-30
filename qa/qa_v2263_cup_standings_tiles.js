// qa_v2263_cup_standings_tiles.js -- v2263 (tourney) 10: the Cup standings (Team / D1 / D2 / Total table) is drawn as
// one tile per team: place, team dot and name, each day's points under the name, total points big on the right; a
// still-live figure stays in brackets. Same order, same numbers; the day-by-day match lines are unchanged.
//   node qa_v2263_cup_standings_tiles.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_cup_standings_tiles');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    // 1. the real screen: Event Leaderboard of the fake cloud's two-day team cup
    const a = await o.p.evaluate(`(async (TID) => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\\s+/g, ' ').trim(); switchTab('tourneys'); await wait(400); const t = await t2Get(TID); await openEventLeaderboard(t, {}); await wait(3000);
      const h = [...document.querySelectorAll('h3')].find(x => /Cup standings/.test(x.textContent)); if (!h) return { head: false }; h.scrollIntoView({ block: 'start' }); const box = h.parentElement;
      const tiles = [...box.querySelectorAll('.bg-cup-tl .bg-fs-row')].map(r => ({ pos: N(r.querySelector('.bg-et-pos').textContent), name: N(r.querySelector('.bg-fs-main strong').textContent), days: N(r.querySelector('.bg-cup-days').textContent), big: N(r.querySelector('.bg-fs-amt').textContent), lbl: N(r.querySelector('.bg-fst-big small').textContent), radius: parseFloat(getComputedStyle(r).borderTopLeftRadius), right: Math.round(r.getBoundingClientRect().right) }));
      let tbl = 0, seen = false; for (let n = h.nextElementSibling; n && !/^H3$/.test(n.tagName) && !seen; n = n.nextElementSibling) { if (n.classList && n.classList.contains('bg-cup-tl')) seen = true; tbl += (n.tagName === 'TABLE' ? 1 : 0) + (n.querySelectorAll ? n.querySelectorAll('table').length : 0); if (!seen && tbl) break; }   // the old table sat right under the heading
      return { head: true, tiles, tbl, days: [...box.querySelectorAll('.small-text')].map(x => N(x.textContent)).filter(x => /^Day \\d/.test(x)), over: document.documentElement.scrollWidth - innerWidth, vw: innerWidth }; })("${L.TID}")`);
    T.ok(a.head && a.tiles.length === 2 && a.tbl === 0, tag + ' Event Leaderboard: Cup standings is two team tiles, no table', a.head && { tiles: a.tiles.length, tbl: a.tbl });
    T.ok(a.head && a.tiles.length === 2 && /Bombers/.test(a.tiles[0].name) && /Slicers/.test(a.tiles[1].name) && a.tiles[0].pos === '1' && a.tiles[1].pos === '2' && a.tiles.every(t => /Day 1/.test(t.days) && /Day 2/.test(t.days) && t.big === '0' && t.lbl === 'Total'), tag + ' Event Leaderboard: team, each day and the total on every tile', a.tiles);
    T.ok(a.head && a.tiles.every(t => t.radius >= 12 && t.right <= a.vw) && a.over <= 0 && a.days.length === 2, tag + ' Event Leaderboard: tile shape, fits the screen, day lines still listed', a.head && [a.over, a.days]);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    // 2. real numbers: a three-day cup, day 1 final, day 2 with a match still on the course, day 3 not played
    const b = await o.p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const t = { id: 'x', name: 'Cup', num_days: 3, team_a_name: 'Bombers', team_b_name: 'Slicers', settings: { type: 'team' } };
      const st = { anyRounds: true, anyLive: true, teamKeys: ['A', 'B'], points: { A: { key: 'A', final: 1.5, proj: 2 }, B: { key: 'B', final: 2.5, proj: 3 } },
        lines: [{ day: 1, group: 1, final: true, a: 1, b: 1, teamA: 'A', teamB: 'B', label: 'Singles' }, { day: 1, group: 2, final: true, a: 0.5, b: 1.5, teamA: 'A', teamB: 'B', label: 'Singles' }, { day: 2, group: 1, final: false, a: 0.5, b: 0.5, teamA: 'A', teamB: 'B', label: 'thru 9' }] };
      const html = _t2CupDayTableHtml(t, st, [{ day_number: 1 }, { day_number: 2 }, { day_number: 3 }]); const d = document.createElement('div'); d.innerHTML = html;
      return { tiles: [...d.querySelectorAll('.bg-cup-tl .bg-fs-row')].map(r => ({ pos: N(r.querySelector('.bg-et-pos').textContent), name: N(r.querySelector('strong').textContent), days: [...r.querySelectorAll('.bg-cup-d')].map(x => N(x.textContent)), big: N(r.querySelector('.bg-fs-amt').textContent), small: N(r.querySelector('.bg-fst-big small').textContent) })), tbl: d.querySelectorAll('table').length, note: /Numbers in \( \) include matches still on the course\./.test(d.textContent), lines: d.querySelectorAll('.bg-cupd').length };   /* v2311: the match lines are day tiles now */ });
    T.ok(b.tbl === 0 && b.tiles.length === 2 && /Slicers/.test(b.tiles[0].name) && /Bombers/.test(b.tiles[1].name), tag + ' numbers: the leading team is the first tile', b.tiles.map(t => t.name));
    // v2477: half points read 2½ here too, like the day rows and the event page
    T.ok(b.tiles.length === 2 && b.tiles[0].big === '2½' && b.tiles[0].small === '(3) Total' && b.tiles[1].big === '1½' && b.tiles[1].small === '(2) Total', tag + ' numbers: decided total big, projected total in brackets beside "Total"', b.tiles.map(t => [t.big, t.small]));
    T.ok(b.tiles.length === 2 && JSON.stringify(b.tiles[0].days) === JSON.stringify(['Day 1 2½', 'Day 2 (½)', 'Day 3 \u2013']) && JSON.stringify(b.tiles[1].days) === JSON.stringify(['Day 1 1½', 'Day 2 (½)', 'Day 3 \u2013']), tag + ' numbers: each day\'s points -- final, live in brackets, a dash for a day not played', b.tiles.map(t => t.days));
    T.ok(b.note && b.lines === 2, tag + ' numbers: the "( ) include matches still on the course" note and a tile for each day with matches', [b.note, b.lines]);
    T.ok(!o.errs.length, tag + ' no page errors', o.errs); await o.close();
  }
  T.done();
})();
