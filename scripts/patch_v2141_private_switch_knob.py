#!/usr/bin/env python3
"""v2141 (Tyler 12/01): "when I turn this on it knocks the button off the screen." The v2139 Private round
switch moved its knob with left:21px, and the old .track-row rule (line ~1723) ALSO slid it
translateX(19px) when checked, so the knob ended 40px over, past the track. One move only now."""
import sys
EDITS = [
("  #setup-private-block .track-row:has(input:checked) .tk-sw::after { left: 21px; }",
 "  #setup-private-block .track-row:has(input:checked) .tk-sw::after { left: 21px; transform: none !important; }   /* v2141: the old translateX doubled the move */", 'knob'),
("<!--BGVER=v2026.11.2140-->", "<!--BGVER=v2026.11.2141-->", 'bgver'),
("const BG_BUILD = 'v2026.11.2140';", "const BG_BUILD = 'v2026.11.2141';", 'build'),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{p}: {name}: {s.count(o)}"; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
