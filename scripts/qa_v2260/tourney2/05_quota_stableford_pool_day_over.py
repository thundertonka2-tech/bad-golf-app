#!/usr/bin/env python3
# v2260 QA (tourney2) 05 -- Tyler decision 2: the whole-field Quota and Stableford pools settle once the day is over,
# exactly like Low Net, Most GIRs, Fewest Putts, Birdie Bump, Skins, CTP and Long Putt already do.
#  Before: the pool waited for EVERY cart to tap Finish (or have every hole in), so one cart that stopped at the turn
#  and never tapped Finish held the main pool open forever while every other pool had already paid.
#  Now: the pool's day is also over when _t2DayFieldComplete(day, true) says so -- the ONE gate the other field pools
#  use, called with the same inputs Low Net / GIR / Putts feed it (rounds, Finish stamps, newest activity, posted cards).
#  No new rule is invented:
#     * every cart finished, or every posted card is full, or
#     * the newest activity on any of the day's carts is on an earlier calendar day than today.
#    While it is still today and a cart is out, the pool stays "still live" (noSingle = true: a lone group never
#    settles live, as for Low Net / Birdie Bump).
#  A player whose card is not complete when the day closes is treated the way Low Net / GIR / Putts treat him: he is in
#  the pool (his entry counts, he is charged it) but he cannot win it. If nobody completed the day the pool is void
#  and no units move (Low Net: "no qualifier -> prize pool void").
#  An event where every cart finished pays exactly what it paid before: the old test is kept and the new one is OR-ed
#  to it, and the "cannot win" flag is only ever set on a cart that is NOT finished.
#   python3 05_quota_stableford_pool_day_over.py golf-app.html www/index.html
import sys
EDITS = [
# 1. note the day for the shared gate, the way _t2FieldSidePotsAll does; flag a player whose card is short on an unfinished cart
("      const D = byDay[day] || (byDay[day] = { entries: {}, rounds: 0, finished: 0 });\n      D.rounds++; if (done) D.finished++;",
 "      const D = byDay[day] || (byDay[day] = { entries: {}, rounds: 0, finished: 0 });\n      D.rounds++; if (done) D.finished++;\n"
 "      // v2260 QA (Tyler decision 2): what the shared day gate (_t2DayFieldComplete) reads -- noted exactly as Low Net / GIR / Putts note it\n"
 "      let _q60Need = 18;\n"
 "      try { const _G = D._q60Gate || (D._q60Gate = { rounds: 0, finished: 0 }); _G.rounds++; if (g.finishedAt) _G.finished++;\n"
 "        const _t = _t2RoundTouchMs(g); if (_t > (_G.lastTouch || 0)) _G.lastTouch = _t; _t2NoteDayCards(_G, g);\n"
 "        _q60Need = (Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9) ? 9 : 18; if (g._bgEarly && g._bgEarly.n > 0) _q60Need = g._bgEarly.n; } catch (e) {}",
 'gate notes'),
("        // v2002 (matrix TOURNEY-15): a player who LEFT mid-round pays his entry but cannot win.\n        try { if (typeof bgLeftAfter === 'function' && bgLeftAfter(g, p.id) != null) e.left = true; } catch (e2) {}",
 "        // v2002 (matrix TOURNEY-15): a player who LEFT mid-round pays his entry but cannot win.\n        try { if (typeof bgLeftAfter === 'function' && bgLeftAfter(g, p.id) != null) e.left = true; } catch (e2) {}\n"
 "        // v2260 QA (Tyler decision 2): on a cart that never finished, a card that is short of the day's holes is in the pool but\n"
 "        // cannot win it (the Low Net / GIR / Putts rule: scored >= the day's holes). Never set on a finished cart.\n"
 "        try { if (!done) { const _sc = (g.scores && g.scores[p.id]) || []; let _n = 0; for (let h = 0; h < 18; h++) { if (_sc[h] != null) _n++; } if (_n < _q60Need) e.unfin = true; } } catch (e2) {}",
 'unfinished flag'),
# 2. the day is complete when the old test says so OR the shared gate says the day is over
("      const dayComplete = D.rounds > 0 && D.finished === D.rounds && N > 0;\n      if (!dayComplete) allComplete = false;",
 "      let _q60Over = false; try { _q60Over = N > 0 && !!D._q60Gate && _t2DayFieldComplete(D._q60Gate, true); } catch (e) { _q60Over = false; }   // v2260 QA (Tyler decision 2): the gate every other field pool uses\n"
 "      const dayComplete = (D.rounds > 0 && D.finished === D.rounds && N > 0) || _q60Over;\n"
 "      const _q60Void = dayRows.some(x => x.unfin) && !dayRows.some(x => !x.unfin);   // nobody completed the day -> void, no units move (as Low Net)\n"
 "      if (!dayComplete) allComplete = false;",
 'day complete'),
("      if (dayComplete && buyin > 0 && N >= 2) {\n        dayRows.forEach(x => dayMoney[nmk(x.name)] = -buyin);            // entry",
 "      if (dayComplete && buyin > 0 && N >= 2 && !_q60Void) {\n        dayRows.forEach(x => dayMoney[nmk(x.name)] = -buyin);            // entry", 'void guard'),
("        let _el = dayRows.filter(x => !x.left); if (!_el.length) _el = dayRows;\n        const top = statOf(_el[0]);",
 "        let _el = dayRows.filter(x => !x.left && !x.unfin); if (!_el.length) _el = dayRows.filter(x => !x.unfin);   // v2260 QA: with no short card this is the v2002 line unchanged\n        const top = statOf(_el[0]);", 'eligible'),
]
TAG = '05_quota_stableford_pool_day_over'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
