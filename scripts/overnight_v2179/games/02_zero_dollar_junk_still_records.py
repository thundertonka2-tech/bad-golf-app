#!/usr/bin/env python3
"""v2179 overnight QA (games) -- patch 02.
Tyler's rule: "$0 bets still show their result". A Junk type ticked at 0 (setup saves it as e.g. junk.sandy = 0) was skipped
by calcJunk (`if (amt === 0) return`), so a $0 Junk game read "0 earned / Nothing to show yet" even with sandies tapped.
Fix: a ticked junk type at 0 still records the event (amt 0, no units move). Unticked types are not in the config at all.
Usage: python3 02_zero_dollar_junk_still_records.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("      const amt = g.games.junk[jt] || 0;\n      if (amt === 0) return;\n",
  "      const amt = g.games.junk[jt] || 0;\n      if (amt === 0 && typeof g.games.junk[jt] !== 'number') return;   // v2179 overnight QA: a junk ticked at $0 still shows who earned it (0 units)\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
