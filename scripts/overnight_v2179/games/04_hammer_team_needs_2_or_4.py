#!/usr/bin/env python3
"""v2179 overnight QA (games) -- patch 04.
Bug: Hammer's Format defaults to "Team (2v2)". With 3 or 5 players on the card the setup saved it happily, but calcHammer's team
mode only runs with 2 or 4 players and returns null otherwise -- so the whole round the Hammer tile read "No units yet" and the
game never settled. Nothing told the group.
Fix: the setup stops with a clear message ("Hammer Team (2v2) needs 2 or 4 players -- pick Individual for 3 or 5") instead of
saving a game that can never run. Event Configure-Day keeps its per-cart rule (not touched).
Usage: python3 04_hammer_team_needs_2_or_4.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("      mode: ($('hammer-mode-individual') && $('hammer-mode-individual').checked) ? 'individual' : 'team'\n    };\n  }\n",
  "      mode: ($('hammer-mode-individual') && $('hammer-mode-individual').checked) ? 'individual' : 'team'\n    };\n"
  "    // v2179 overnight QA: Team (2v2) Hammer only runs with 2 or 4 players (calcHammer returns nothing otherwise) -- say so here\n"
  "    try {\n"
  "      if (games.hammer.mode === 'team' && !state._t2DayConfig && players.length !== 2 && players.length !== 4) {\n"
  "        showToast('Hammer Team (2v2) needs 2 or 4 players \\u2014 pick Individual for ' + players.length);\n"
  "        return null;\n"
  "      }\n"
  "    } catch (e) {}\n"
  "  }\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
