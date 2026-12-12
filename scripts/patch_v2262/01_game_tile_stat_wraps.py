#!/usr/bin/env python3
"""v2262 (Tyler 12/12, screenshot of a round's game tiles in a sheet): "The text is running off the screen here on
mobile."  A game tile row is  photo | name | stat ("2 greenies · #4, 8") | units.  The stat could neither shrink nor
wrap, so in a narrow sheet the units were pushed past the edge.  The stat now gives way and wraps onto a second line
(right-aligned) when the row is out of room; rows that fit are unchanged."""
import sys
EDITS = [
("""  .bg-et-stat { flex: 0 0 auto; font-size: 14px; font-weight: 700; color: var(--bg-text-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }""",
"""  .bg-et-stat { flex: 0 1 auto; min-width: 0; font-size: 14px; font-weight: 700; color: var(--bg-text-muted); white-space: normal; text-align: right; line-height: 1.25; font-variant-numeric: tabular-nums; }   /* v2262: wraps before it pushes the units off the tile */""", "stat wraps"),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
