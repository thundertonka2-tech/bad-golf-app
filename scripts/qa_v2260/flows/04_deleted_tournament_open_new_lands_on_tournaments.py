#!/usr/bin/env python3
# v2260 flows 04 -- "Tournament deleted ... Open the new tournament" (v2045) switched to a tab called 'tourney'. There is
# no such tab (it is 'tourneys'), so every screen was hidden: the new tournament opened over a BLANK page, and closing it
# left the player on an empty app until he tapped the tab bar. It now lands on the Tournaments screen.
import sys
EDITS = [
 ("""if (typeof switchTab === 'function') switchTab('tourney'); } catch (e) {} try { await openT2Home(rep.id); }""",
  """if (typeof switchTab === 'function') switchTab('tourneys'); } catch (e) {} try { await openT2Home(rep.id); }""", 'open the new tournament -> Tournaments tab'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + path + ')'
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
