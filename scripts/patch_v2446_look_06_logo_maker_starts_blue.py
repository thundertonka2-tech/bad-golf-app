#!/usr/bin/env python3
# v2446 look 06 (Tyler 12/28) -- the logo maker ("Make a logo" for a tourney, "Trip logo" for a trip) always STARTS on the new
# "Bad Golf blue" background (b:sunburst, added in v2443), and that picture is marked as selected when the maker opens.
# Before: it started on a drawn scene guessed from the name (links / desert / palm ...), which is not in the Picture row any more,
# so nothing was marked. A logo that was MADE and saved (logo.m) still opens exactly as saved; a ready-made one or his own
# picture still opens showing that picture. The words and the colour it starts with are unchanged.
# The automatic badge a trip shows before anybody makes a logo is NOT changed by this (question for Tyler in the report).
#   python3 scripts/patch_v2446_look_06_logo_maker_starts_blue.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ("""a0 = _bgTlAuto(t), O = Object.assign({}, a0, (t.logo && t.logo.m) || {});""",
  """a0 = _bgTlAuto(t), O = Object.assign({}, a0, { s: BG_TL_START }, (t.logo && t.logo.m) || {});   /* v2446: starts on Bad Golf blue; a saved made logo (logo.m) wins */""",
  'the maker starts on Bad Golf blue'),
 ("""const BG_TL_BG = [['b:sunburst', 'Bad Golf blue'],""",
  """const BG_TL_START = 'b:sunburst';   /* v2446 (Tyler 12/28): the background the logo maker starts on */
const BG_TL_BG = [['b:sunburst', 'Bad Golf blue'],""", 'the starting background'),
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
