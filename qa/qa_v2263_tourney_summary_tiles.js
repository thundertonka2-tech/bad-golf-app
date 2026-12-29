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
      return { title: N((body.querySelector('h2') || {}).textContent), days: [...body.querySelectorAll('details.bg-dt-d')].map(tile), tm: [...body.querySelectorAll('.bg-dt-g')].map(g => [...g.querySelectorAll('.bg-dt-tm')].map(e => N(e.textContent)).join()), av: body.querySelectorAll('.bg-dt-p .bg-ss-av').length, ppl: body.querySelectorAll('.bg-dt-p').length, small: Math.min(...[...body.querySelectorAll('.bg-dt-m,.bg-dt-m b,.bg-dt-p,.bg-dt-gh b,.bg-rd-bn')].map(e => parseFloat(getComputedStyle(e).fontSize))), cut: [...body.querySelectorAll('.bg-dt-p,.bg-rd-bet,.bg-dt-s')].filter(e => e.scrollWidth > e.clientWidth + 1).length, text: N(body.innerText),
        oldDay: [...body.querySelectorAll('div[style*="border-top:1px solid var(--border)"]')].length, close: !!body.querySelector('#t2sum-close'), mRight: Math.round(mq.right), mLeft: Math.round(mq.left), mScroll: modal.scrollWidth - modal.clientWidth, over: document.documentElement.scrollWidth - innerWidth }; })("${L.TID}")`);
    T.ok(!!r && r.title === 'QA Cup' && r.close, tag + ': Details opens the summary with its title and Close button', r && [r.title, r.close]);
    T.ok(!!r && r.tm.join('|') === 'Bombers,Slicers|Bombers,Slicers', tag + ': v2470: in a cup, a group lists its players under their team', r && r.tm);
    T.ok(!!r && r.days.length === 2 && r.days.every((d, i) => /^\w{3} \d+ \w+, \w+ \d+ /i.test(d.text) && (i ? /Games No games set up yet/ : /Games Skins 5 u/).test(d.text) && /Groups Group 1/.test(d.text) && d.text.includes(i ? '9:00' : '8:10') && ['IDrive', 'Kevin', 'Hoon', 'Britt'].every(n => d.text.includes(n))), tag + ': v2470: a tile per day -- date, course, games, groups', r && r.days.map(t => t.text)); T.ok(!!r && r.av === 8 && r.ppl === 8 && r.small >= 14 && r.cut === 0, tag + ': a bubble for every player, readable, nothing cut off', r && [r.av, r.ppl, r.small, r.cut]);
    T.ok(!!r && r.oldDay === 0, tag + ': no hairline-separated blocks left', r && r.oldDay);
    T.ok(!!r && r.days.every(t => t.radius >= 12 && t.border >= 1 && t.left >= r.mLeft && t.right <= r.mRight) && r.mScroll <= 0 && r.over <= 0, tag + ': tiles have the rounded tile shape and stay inside the pop-up', r && [r.mScroll, r.over]);
    T.ok(!!r && !/players|Team cup|Confirmation|\(\d+\)|\(Q/.test(r.text), tag + ': v2470: nothing else -- no counts, handicaps or confirmation numbers', r && r.text.slice(0, 200));
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
