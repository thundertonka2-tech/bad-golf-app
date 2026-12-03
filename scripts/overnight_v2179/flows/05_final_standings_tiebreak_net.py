#!/usr/bin/env python3
"""05 — Round complete "Final standings": equal units are ranked by net score, not by setup order.

Bug: the list is sorted by units only. A casual round with no games (or all $0 games, every
player on 0 units) printed "1. Kevin (Net 40)  2. Tyler (Net 37)  3. Greg (Net 42)" — just
the order the names were typed, so the player with the best score was ranked 2nd. Ties on
units now break by net (players with a score first), then gross.
Usage: python3 05_final_standings_tiebreak_net.py <repo root>
"""
import sys, os
root = sys.argv[1]
OLD = """  const sorted = [...g.players].sort((a, b) => money[b.id] - money[a.id]);
  const settlements = calculateSettlements(money, g.players);
  const _fsWhole = bgNetsWhole(money, g.players);"""
NEW = """  const sorted = [...g.players].sort((a, b) => (money[b.id] - money[a.id]) || (function () {
    // v2179 overnight QA: equal units (a no-games or $0 round) rank by net, then gross -- not by setup order
    try { const ta = totals[a.id] || {}, tb = totals[b.id] || {}; const ha = ta.count > 0 ? 0 : 1, hb = tb.count > 0 ? 0 : 1;
      return (ha - hb) || ((Number(ta.net) || 0) - (Number(tb.net) || 0)) || ((Number(ta.gross) || 0) - (Number(tb.gross) || 0)); } catch (e) { return 0; }
  })());
  const settlements = calculateSettlements(money, g.players);
  const _fsWhole = bgNetsWhole(money, g.players);"""
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    if NEW in src: print('already', f); continue
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print('patched', f)
