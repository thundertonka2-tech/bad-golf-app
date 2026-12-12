#!/usr/bin/env python3
"""v2263 round 12 -- a brand-new user no longer sees an empty picker strip that does nothing.

Reported as "brand-new user's Stats tab shows an unlabeled friend-picker strip". It is the "Player stats" card on the
FRIENDS tab (the card that moved there from Stats): with no rounds and no friends there is nobody to pick, and the
picker drew as an empty 16px-tall bar under "Player:" that did nothing when tapped.

What the code intends: the picker lists you and the players you can see, and shows the picked player's handicap and
stats. So with nobody to list, the "Player:" label and the picker are hidden and the card just says "No players to
show yet." (its existing line). The moment there is a player (your first round, or a friend) the label and picker are
back and work as before. Also: any of these avatar pickers that has nothing in it yet (while loading) draws nothing
instead of an empty bar.

    python3 12_friends_player_stats_no_empty_picker.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run, css

CSS = """  /* v2263: an avatar picker with nothing in it draws nothing (was an empty 16px bar) */
  .crewstat-picker-btn:empty { display: none; }
"""

EDITS = [
    css(CSS),
    ("  if (!visible.length) { sel.innerHTML = ''; box.innerHTML = '<div class=\"help-text\">No players to show yet.</div>'; return; }",
     "  /* v2263: nobody to pick -> no \"Player:\" label and no empty picker; both come back with the first player */\n"
     "  try { const _cpE = !visible.length, _cpP = document.getElementById('crewstat-picker'), _cpL = document.querySelector('label[for=\"crewstat-select\"]'); if (_cpP) _cpP.style.display = _cpE ? 'none' : ''; if (_cpL) _cpL.style.display = _cpE ? 'none' : 'block'; if (_cpE) { const _cpB = document.getElementById('crewstat-picker-btn'); if (_cpB) _cpB.innerHTML = ''; } } catch (e) {}\n"
     "  if (!visible.length) { sel.innerHTML = ''; box.innerHTML = '<div class=\"help-text\">No players to show yet.</div>'; return; }",
     'renderCrewPlayerStats: hide the empty picker'),
]

if __name__ == '__main__':
    run(EDITS)
