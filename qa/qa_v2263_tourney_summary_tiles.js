// qa_v2263_tourney_summary_tiles.js -- v2263 (tourney) 11: the tournament summary pop-up (the tile's Details button) is
// drawn as tiles -- one per team, one per day with that day's groups as rows inside it -- not a plain text list.
// Same words, same order. v2358: the seed's dates move with today, so any date is accepted (it was pinned to the day it was written).
//   node qa_v2263_tourney_summary_tiles.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_tourney_summary_tiles');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    const r = await o.p.evaluate(`(async (TID) => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\\s+/g, ' ').trim(); const t = await t2Get(TID); await openT2Summary(t); await wait(2200);
      const body = document.getElementById('t2-summary-body'); if (!body) return null; const modal = body.closest('.modal');
      const tile = el => { const cs = getComputedStyle(el), q = el.getBoundingClientRect(); return { head: N((el.querySelector('.bg-et-ghd') || {}).textContent), text: N(el.innerText), radius: parseFloat(cs.borderTopLeftRadius), border: parseFloat(cs.borderTopWidth), right: Math.round(q.right), left: Math.round(q.left) }; };
      const mq = modal.getBoundingClientRect();
      [...body.querySelectorAll('details')].forEach(d => { d.open = true; });   // v2467: the days start closed
      return { title: N((body.querySelector('h2') || {}).textContent), teams: [...body.querySelectorAll('.bg-t2sum-team')].map(tile), days: [...body.querySelectorAll('.bg-t2sum-day')].map(tile), text: N(body.innerText),
        oldDay: [...body.querySelectorAll('div[style*="border-top:1px solid var(--border)"]')].length, close: !!body.querySelector('#t2sum-close'), mRight: Math.round(mq.right), mLeft: Math.round(mq.left), mScroll: modal.scrollWidth - modal.clientWidth, over: document.documentElement.scrollWidth - innerWidth }; })("${L.TID}")`);
    T.ok(!!r && r.title === 'QA Cup' && r.close, tag + ': Details opens the summary with its title and Close button', r && [r.title, r.close]);
    T.ok(!!r && r.teams.length === 2 && /^Bombers \(2\)$/.test(r.teams[0].head) && /IDrive \(6\), Kevin \(10\)/.test(r.teams[0].text) && /^Slicers \(2\)$/.test(r.teams[1].head) && /Hoon \(14\), Britt \(18\)/.test(r.teams[1].text), tag + ': each team is a tile -- name and count as its title, players under it', r && r.teams.map(t => t.text));
    T.ok(!!r && r.days.length === 2 && /^Day 1 \u00b7 \d{4}-\d\d-\d\d(\s?\u25BE)?$/.test(r.days[0].head) && /Skins 5/.test(r.days[0].text) && /Group 1 .*08:10: IDrive, Kevin, Hoon, Britt/.test(r.days[0].text) && /^Day 2 \u00b7 \d{4}-\d\d-\d\d(\s?\u25BE)?$/.test(r.days[1].head) && /Group 1 .*09:00: IDrive, Kevin, Hoon, Britt/.test(r.days[1].text), tag + ': each day is a tile -- the day line as its title, its games and groups inside', r && r.days.map(t => t.text));
    T.ok(!!r && r.oldDay === 0, tag + ': no hairline-separated blocks left', r && r.oldDay);
    T.ok(!!r && r.teams.concat(r.days).every(t => t.radius >= 12 && t.border >= 1 && t.left >= r.mLeft && t.right <= r.mRight) && r.mScroll <= 0 && r.over <= 0, tag + ': tiles have the rounded tile shape and stay inside the pop-up', r && [r.mScroll, r.over]);
    T.ok(!!r && /Team cup \u00b7 2 days \u00b7 4 players/.test(r.text), tag + ': the sub-title line is unchanged', r && r.text.slice(0, 60));
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
