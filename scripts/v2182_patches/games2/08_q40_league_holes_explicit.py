#!/usr/bin/env python3
"""v2182 Tyler decision Q40 (games2): a league night saves its hole count outright -- holes: 18 or holes: 9.
The league round builder wrote `holes: holes` (v985 "always explicit") and then, later in the same object literal,
`holes: (holes === 9) ? 9 : undefined` (v1409), which wins -- so an 18-hole league night was saved with no hole count and
the app inferred 18 from the pars. Now the later key says 9 or 18.
Usage: python3 08_q40_league_holes_explicit.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("      holes: (holes === 9) ? 9 : undefined,\n      lbKey: bgLbMintKey(),   // v1955\n",
  "      holes: (holes === 9) ? 9 : 18,   // v2182 Tyler decision Q40: 18 or 9, always saved explicitly (this key wins over the one above)\n      lbKey: bgLbMintKey(),   // v1955\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
