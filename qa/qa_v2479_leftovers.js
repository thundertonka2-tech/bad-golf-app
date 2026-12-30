'use strict';
/* qa_v2479_leftovers.js -- the small things fixed in v2479: when an event counts as over, days still to play, "Group games" say the day, home-course window closed quickly, TV board.
   node qa/qa_v2479_leftovers.js golf-app.html */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(3000);
  const R = await p.evaluate(async () => {
    const o = [], ok = (c, l, d) => o.push([!!c, l, d]); const day = n => { const d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }, now = new Date().toISOString(), old = new Date(Date.now() - 5 * 864e5).toISOString();
    const E = (x, s) => Object.assign({ status: 'complete', num_days: 3, updated_at: now, settings: s || {} }, x);
    ok(bgT2EvOver(E({ num_days: 1 })), 'one-day event closed: over'); ok(!bgT2EvOver(E({})), 'three days, closed by itself today: looked at again'); ok(bgT2EvOver(E({ updated_at: old })), 'closed five days ago: over');
    ok(bgT2EvOver(E({}, { endedByHand: 1 })), 'closed by the organizer: over'); ok(bgT2EvOver(E({}, { canceled: true })), 'canceled: over'); ok(!bgT2EvOver(E({ status: 'live' })), 'live: not over'); ok(!bgT2EvOver(null), 'nothing: no crash');
    const D = (n, w) => ({ id: 'd' + n, day_number: n, play_date: day(w) }), G = (d, c) => ({ id: 'g' + d + c, day_id: 'd' + d, game_code: c || null });
    ok(bgT2DaysLeft({}, [D(1, -1), D(2, 0)], [G(1, 'A'), G(2)]), 'today not teed off: golf left'); ok(!bgT2DaysLeft({}, [D(1, -1), D(2, 0)], [G(1, 'A'), G(2, 'B')]), 'all out: none left'); ok(bgT2DaysLeft({}, [D(1, -1), D(2, 0)], [G(1, 'A'), G(2, 'B'), G(2)]), 'one group of two not out: golf left');
    ok(!bgT2DaysLeft({}, [D(1, -2), D(2, -1)], [G(1, 'A'), G(2)]), 'a group that never went out yesterday does not hold it open'); ok(bgT2DaysLeft({}, [D(1, 0), D(2, 1)], [G(1, 'A')]), 'tomorrow without groups yet: golf left'); ok(!bgT2DaysLeft({ settings: { canceled: true } }, [D(1, 1)], []), 'canceled event: none'); ok(!bgT2DaysLeft({}, [{ id: 'd1', day_number: 1 }], [G(1)]), 'a day without a date does not hold it open');
    const ev = nd => ({ num_days: nd, game_settings: { groupGames: { g1: { skins: { value: 2, participantNames: ['Al One', 'Bo Two'] } } } }, days: [{ day: 1, groups: [{ n: 1, players: ['Al One', 'Bo Two'] }] }] }), tx = h => { const e = document.createElement('div'); e.innerHTML = h; return e.textContent.replace(/\s+/g, ' '); };
    ok(/Day 1/.test(tx(bgEvpGroupGamesHtml(ev(2)))), 'group games in a two-day event say the day', tx(bgEvpGroupGamesHtml(ev(2)))); ok(!/Day 1/.test(tx(bgEvpGroupGamesHtml(ev(1)))) && /Skins/i.test(tx(bgEvpGroupGamesHtml(ev(1)))), 'a one-day event does not', tx(bgEvpGroupGamesHtml(ev(1))));
    let why = null, seen = 0; try { const q = openHomeCoursePicker({ onCancel: w => { why = w; } }); await new Promise(r => setTimeout(r, 30)); const m = [...document.querySelectorAll('.modal-overlay.show')].pop(); seen = !!m; if (m) { const x = [...m.querySelectorAll('button')].find(z => /^(cancel|close|✕|×|back)/i.test((z.getAttribute('aria-label') || z.textContent).trim())); if (x) x.click(); } await Promise.race([q, new Promise(r => setTimeout(r, 4000))]); } catch (e) { why = 'ERR ' + e; }
    ok(why === 'closed' && ![...document.querySelectorAll('.modal-overlay.show')].some(z => /course/i.test(z.id)), 'home course window opened and closed at once: stays closed, and says he closed it', [seen, why, [...document.querySelectorAll('.modal-overlay.show')].map(z => z.id)]);
    return o;
  });
  let bad = 0; R.forEach(r => { if (!r[0]) { bad++; console.log('  x ' + r[1] + '  ' + JSON.stringify(r[2] === undefined ? null : r[2]).slice(0, 400)); } }); if (errs.length) { bad++; console.log('  x page errors', errs); }
  await b.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (R.length + 1 - bad) + '/' + (R.length + 1)); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
