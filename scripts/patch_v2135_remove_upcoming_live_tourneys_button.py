#!/usr/bin/env python3
"""v2135 (Tyler 12/01): "we need to remove this button" -- the "Upcoming & live tournaments" button
under + New tournament on the Rounds tab's Tournaments card. Its wiring (btn-rounds-open-t2) is
null-guarded, so it is left alone."""
import sys
EDITS = [
("""        <button class="bg-btn bg-btn--full bg-btn--sm small" id="btn-rounds-open-t2" style="width:100%;margin-top:8px">🏆 Upcoming &amp; live tournaments ›</button>
""", "", "button"),
("<!--BGVER=v2026.11.2134-->", "<!--BGVER=v2026.11.2135-->", "bgver"),
("const BG_BUILD = 'v2026.11.2134';", "const BG_BUILD = 'v2026.11.2135';", "build"),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{p}: {name}: {s.count(o)}"; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
