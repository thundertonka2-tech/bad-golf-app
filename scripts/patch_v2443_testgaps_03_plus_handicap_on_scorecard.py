#!/usr/bin/env python3
# v2443 testgaps 03 -- house rule (v2179): a plus handicap reads "+3", never "-3". The v2179 fix covered the roster picker, the score row,
# the scorecard tiles and Friends; the number in brackets beside the name on the table scorecards (round card, leaderboard "Standard"
# view, past rounds) was missed and still read "(-3)" for a +3 player.
#   python3 scripts/patch_v2443_testgaps_03_plus_handicap_on_scorecard.py        (run from the repo root; patches both files)
import sys
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ("    return '<span class=\"sc-hcp\">(' + n + ')</span>';",
  "    return '<span class=\"sc-hcp\">(' + (n < 0 ? '+' + Math.abs(n) : n) + ')</span>';   // v2443: a plus handicap reads +3, never -3 (the v2179 rule)",
  'scorecard handicap tag'),
]
for path in FILES:
    src = open(path, encoding='utf-8').read()
    if all(new in src and old not in src for old, new, _ in EDITS):
        print('already applied: ' + path); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: expected exactly 1 in %s, found %d' % (name, path, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched: ' + path)
sys.exit(0)
