// qa/qa_v2333_evp_schedule_tiles.js -- Tyler 12/21: event page Schedule lists the day's pool games, and each group is a tile of player bubbles.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  const c = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: true, hasTouch: true }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(1800);
  const X = await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
    const ppl = ['Tyler OConnor', 'Big Bets', 'Bob Vandyke', 'Apple Test Review (no delete)', 'Deez Nuts'];
    const D = { num_days: 3, settings: { tourneySidePots: { lowNet: { on: true, value: 20 }, girs: { on: true, value: 10 } }, tourneySkins: { on: true, value: 5 } },
      game_settings: { dayGames: { 2: { quota: { value: 20 } } } },
      days: [1, 2, 3].map(dn => ({ day: dn, date: '2026-12-' + (27 + dn), course: 'Lost Key Golf Club', format: 'stroke', groups: [{ n: 1, time: '1:30 PM', players: ppl }] })) };
    const host = document.createElement('div'); host.id = 'qa-evp'; host.style.cssText = 'position:fixed;inset:0;z-index:999999;overflow:auto;background:var(--bg-canvas,#f1f5f9);padding:12px';
    host.innerHTML = bgEvpScheduleHtml(D, d => d); document.body.appendChild(host);
    const day2 = [...host.querySelectorAll('.evp-sched-games')][1];
    return { tiles: host.querySelectorAll('.evp-gtile').length, bubbles: host.querySelectorAll('.evp-gtile')[0].querySelectorAll('.evp-gb .bg-ss-av').length,
      games: [...host.querySelectorAll('.evp-sched-games')].map(g => g.innerText.replace(/\s+/g, ' ')), d2: day2 && day2.innerText, inside: [...host.querySelectorAll('.evp-gb')].every(e => e.getBoundingClientRect().right <= innerWidth) }; });
  ok(X.tiles === 3 && X.bubbles === 5 && X.inside, 'each group is a tile with a bubble per player', X);
  ok(X.games.length === 3 && X.games.every(g => /Low Net/.test(g) && /Most GIRs/.test(g) && /Skins/.test(g)) && /Quota/.test(X.d2 || ''), 'every day lists its pool games (Day 2 also its Quota)', X.games);
  await p.screenshot({ path: SHOT + '/v2333_evp_schedule.png' });
  ok(!errs.length, 'no page errors', errs.slice(0, 3));
  console.log(fails.length ? fails.map(f => '  \u2717 ' + f).join('\n') : ''); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
