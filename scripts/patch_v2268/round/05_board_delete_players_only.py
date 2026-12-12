#!/usr/bin/env python3
"""v2263 round 05 (decision #10) -- a finished round's Board: "Delete" (remove from my list) is for players only.

v2260 (flows 01) hid Text Final Standings / Reopen / Delete on the Board from anyone who was neither in the round
nor running it. One non-player still got Delete: somebody who runs the round without playing in it (the event's
director / assigned admin, or the person whose account created the card). That Delete only ever removes the round
from YOUR OWN list, and a non-player has no round of his own to remove.

Now, when I am only looking at the round (state.viewOnlyMode), the Board's Delete shows only if I played in it. A
guest keeps it on a round started on his phone (Tyler's guest rule: those rounds are his). Text Final Standings and
Reopen are unchanged (player or runner). Nothing else moves: the scorer's own results sheet keeps its buttons, and
a scorer who is not just looking is not touched at all.

    python3 05_board_delete_players_only.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run

EDITS = [
    ("          if (_vAb && _vAbWas) _vAb.style.display = '';",
     "          if (_vAb && _vAbWas && (a.member || (typeof bgCreatedHere === 'function' && bgCreatedHere(g)))) _vAb.style.display = '';   // v2263 (Tyler #10): remove-from-my-list is for players (a guest keeps his own phone's rounds)",
     'board delete: players only when just looking'),
]

if __name__ == '__main__':
    run(EDITS)
