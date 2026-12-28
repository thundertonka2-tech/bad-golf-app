#!/usr/bin/env python3
# v2447 look 01 (Tyler 12/28, answer 2) -- a NEW logo's ring starts on Navy, to go with the Bad Golf blue background it starts on
# (v2446). Before: the ring colour was guessed from the trip's name (green / red / teal / purple ...). Navy is the logo maker's own
# first colour (BG_TL_COL.navy), not a new colour. A logo that was made and saved (logo.m) still opens with its own colour; a
# ready-made logo or his own picture still opens showing that picture. The automatic badge a trip shows before anybody makes a
# logo is unchanged (answer 3: leave it).
#   python3 scripts/patch_v2447_look_01_logo_ring_navy.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ("""O = Object.assign({}, a0, { s: BG_TL_START }, (t.logo && t.logo.m) || {});""",
  """O = Object.assign({}, a0, { s: BG_TL_START, c: BG_TL_START_C }, (t.logo && t.logo.m) || {});   /* v2447: the ring starts navy too */""", 'the maker starts on a navy ring'),
 ("""const BG_TL_START = 'b:sunburst';""",
  """const BG_TL_START_C = 'navy';   /* v2447 (Tyler 12/28): the ring colour the logo maker starts on (a key of BG_TL_COL) */
const BG_TL_START = 'b:sunburst';""", 'the starting ring colour'),
]
for path in FILES:
    src = open(path, encoding='utf-8').read(); done = 0
    for old, new, name in EDITS:
        if new in src: done += 1; continue
        assert src.count(old) == 1, '%s: expected exactly 1 in %s, found %d' % (name, path, src.count(old))
        src = src.replace(old, new)
    if done == len(EDITS): print('already applied: ' + path); continue
    open(path, 'w', encoding='utf-8').write(src); print('patched: ' + path)
sys.exit(0)
