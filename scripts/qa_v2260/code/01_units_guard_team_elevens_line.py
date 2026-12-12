#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2260 QA (code) 01 -- scripts/guard_units_registry.py has been RED since v2078.

The guard reads the money engine's `results` object one key per LINE. v2078 put two games on one
line (`elevens: ..., teamElevens: ...`), so the guard never saw Team 11's and reported
"classified but the engine no longer returns it: teamElevens" on every run -- a guard that is always
red protects nothing (a real missing game would hide behind the same red line).
Fix: one game per line. No behaviour change at all (same object, same order).
"""
import sys
PATCH = '01_units_guard_team_elevens_line'
EDITS = [
    ("    elevens: calcElevens(g), teamElevens: calcTeamElevens(g),   // v2078",
     "    elevens: calcElevens(g),   // v2078\n    teamElevens: calcTeamElevens(g),   // v2078 (v2260: its own line -- guard_units_registry.py reads one game per line)",
     'results: elevens + teamElevens on one line'),
]

def apply(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (PATCH, name, src.count(old), path)
        src = src.replace(old, new, 1)
    open(path, 'w', encoding='utf-8').write(src)
    print('%s: %d edit(s) applied to %s' % (PATCH, len(EDITS), path))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: python3 %s golf-app.html [www/index.html ...]' % sys.argv[0])
    for p in sys.argv[1:]:
        apply(p)
