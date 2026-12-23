'use strict';
// qa/qa_v2358_speed_board_close.js -- closing the Event Leaderboard lets go of it at once; opening again, live refresh and Back still work.
//   node qa/qa_v2358_speed_board_close.js golf-app.html
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2335_speed_lib.js');
(async () => {
  const p = await LIB.open(chromium, path.resolve(process.argv[2] || 'golf-app.html'), { settle: 8000 }); let n = 0; const fails = []; const ok = (c, m, d) => { n++; if (!c) fails.push(m + ' ' + JSON.stringify(d == null ? '' : d).slice(0, 300)); };
  const nodes = async () => { for (let i = 0; i < 3; i++) await p.cdp.send('HeapProfiler.collectGarbage'); return (await p.cdp.send('Performance.getMetrics')).metrics.find(x => x.name === 'Nodes').value; };
  await p.evaluate(() => { window.__sleep = ms => new Promise(r => setTimeout(r, ms)); const si = window.setInterval, ci = window.clearInterval; window.__iv = {}; window.setInterval = (f, ms) => { const id = si(f, ms); if (ms === 30000 && /_renderEvlbBody/.test(String(f))) __iv[id] = f; return id; }; window.clearInterval = id => { delete __iv[id]; return ci(id); };
    window.__open = async () => { const t = await t2Get(__IDS.TID); await openEventLeaderboard(t); await __sleep(400); return document.querySelector('#evlb-body').innerHTML; }; });
  await p.evaluate(async () => { await __open(); document.querySelector('#evlb-x').click(); await __sleep(300); }); const base = await nodes();
  const R = await p.evaluate(async () => { const o = {}, x = () => document.querySelector('#evlb-x'), up = () => !!x(); const a = await __open(); o.big = a.length > 20000; o.timer = Object.keys(__iv).length; x().click(); o.gone = !up() && !Object.keys(__iv).length;
    const b = await __open(); o.same = a === b; document.querySelector('#evlb-close').click(); o.bottom = !up();
    // live refresh still shows a new score
    await __open(); const g = __DB.games.find(q => q.data && q.data.t2 && q.data.t2.day === 1), keep = JSON.stringify(g.data.scores), txt = () => document.querySelector('#evlb-body').textContent, t0 = txt(); Object.keys(g.data.scores).forEach(k => { g.data.scores[k] = g.data.scores[k].map(() => 9); }); g.data.updatedAt = Date.now(); g.updated_at = new Date().toISOString(); try { localStorage.removeItem('game:' + g.code); } catch (e) {} _t2InvalidateFieldRounds();
    Object.values(__iv)[0](); await __sleep(1500); o.live = txt() !== t0; g.data.scores = JSON.parse(keep); g.data.updatedAt = Date.now() + 1; g.updated_at = new Date(Date.now() + 1).toISOString(); try { localStorage.removeItem('game:' + g.code); } catch (e) {} _t2InvalidateFieldRounds();
    // tapping outside, and closing while a refresh is out
    const ov = x().closest('.modal-overlay'); ov.onclick({ target: ov }); o.outside = !up(); await __open(); Object.values(__iv)[0](); x().click(); await __sleep(1200); o.mid = !up() && !Object.keys(__iv).length;
    // closed before its first paint
    const t = await t2Get(__IDS.TID); const pr = openEventLeaderboard(t); await __sleep(3); if (up()) x().click(); await pr; await __sleep(300); o.early = !up();
    // Back from a GPS bubble
    let back = 0; const rf = window.returnFromGps; window.returnFromGps = () => { back++; }; try { returnFromGps = window.returnFromGps; } catch (e) {} state._gpsReturn = 'gps'; await __open(); x().click(); o.back = back; window.returnFromGps = rf; try { returnFromGps = rf; } catch (e) {} state._gpsReturn = null;
    for (let i = 0; i < 4; i++) { await __open(); x().click(); } await __sleep(300); o.again = (await __open()) === a; x().click(); await __sleep(300); return o; });
  const end = await nodes();
  ok(R.big && R.timer === 1 && R.gone, 'closing removes the board and its 30 s refresh', R); ok(R.same && R.again, 'opening again shows the same board', R); ok(R.bottom && R.outside, 'bottom Close and a tap outside close it', R);
  ok(R.live, 'the live refresh still shows a new score', R); ok(R.mid && R.early, 'closing in the middle of a refresh, or before the first paint', R); ok(R.back === 1, 'Back to the GPS still runs once', R);
  ok(end - base < 6000, 'screen pieces after 9 more boards', { base, end }); ok(!p.errs.length, 'no page errors', p.errs.slice(0, 3));
  if (fails.length) console.log(fails.map(f => '  \u2717 ' + f).join('\n')); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2358_speed_board_close  nodes ' + base + ' -> ' + end); await p.done(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
