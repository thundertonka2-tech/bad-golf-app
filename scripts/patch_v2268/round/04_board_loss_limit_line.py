#!/usr/bin/env python3
"""v2263 round 04 (decision #9) -- the Board says what the loss limit is when one is set.

With Unit restrictions on, the unit totals on the Board were already capped but nothing on the Board said a limit
existed (Round complete and the Per-game breakdown do). Now the Unit totals card opens with one small tile:
"Max loss 30 per player" (an event round, where the limit only covers the cart's own bets, adds "group bets only").
Outline icon, no emoji. Display only: the figure is the round's own unitCap (bgUnitCapOf); no total is touched.

    python3 04_board_loss_limit_line.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run, css

CSS = """  /* v2263 (Tyler #9): the loss limit on the Board's Unit totals card -- one small tile */
  .bg-ucap-note { display: flex; align-items: center; gap: 10px; margin: 0 0 8px; padding: 10px 12px; min-height: 44px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .bg-ucap-note .bg-ucap-ic { flex: 0 0 auto; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--surface-2); color: var(--bg-brand); }
  .bg-ucap-note .bg-ucap-ic svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .bg-ucap-note .bg-ucap-t { min-width: 0; display: flex; flex-direction: column; line-height: 1.25; }
  .bg-ucap-note .bg-ucap-t b { font-size: 15px; font-weight: 800; color: var(--bg-text, inherit); }
  .bg-ucap-note .bg-ucap-t small { font-size: 12px; font-weight: 600; color: var(--bg-text-muted); }
"""

EDITS = [
    css(CSS),
    ("  const sl = $('settle-up-list');\n  sl.innerHTML = '';",
     "  const sl = $('settle-up-list');\n  sl.innerHTML = '';\n"
     "  /* v2263 (Tyler #9): say what the loss limit is. Casual round: every game. Event round: the cart's own bets only. */\n"
     "  try {\n"
     "    const _ucN = (typeof bgUnitCapOf === 'function') ? bgUnitCapOf(g) : 0;\n"
     "    const _ucEv = !!(g.t2 && typeof g.t2 === 'object');\n"
     "    if (_ucN > 0 && (!_ucEv || (g.groupGames && typeof g.groupGames === 'object' && Object.keys(g.groupGames).length))) {\n"
     "      const _ucD = document.createElement('div'); _ucD.className = 'bg-ucap-note'; _ucD.id = 'bg-ucap-note';\n"
     "      _ucD.innerHTML = '<span class=\"bg-ucap-ic\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z\"/><path d=\"M9 12h6\"/></svg></span>'\n"
     "        + '<span class=\"bg-ucap-t\"><b>Max loss ' + _ucN + ' per player</b><small>' + (_ucEv ? 'Unit restrictions \\u00b7 group bets only' : 'Unit restrictions') + '</small></span>';\n"
     "      sl.appendChild(_ucD);\n"
     "    }\n"
     "  } catch (e) {}",
     'renderBoard: loss limit tile on top of Unit totals'),
]

if __name__ == '__main__':
    run(EDITS)
