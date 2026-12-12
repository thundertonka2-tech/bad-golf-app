#!/usr/bin/env python3
# v2260 QA (tourney2) 05b -- goes with patch 05 (Tyler decision 2). NOT an app patch: it updates one expected figure in
# the existing test qa/qa_v2182_tourney_misc.js.
#  That test builds event B on a past day with cart 3 stuck at 9 holes and pinned Rambo's breakdown Total at +51 -- a
#  figure that only existed because the Quota pool never settled on that event. With decision 2 the pool pays once the
#  day is over (Rambo is charged his 10 entry), so his Unit total is +40 (40.33 exact). The point of the check -- the
#  breakdown Total is the Unit totals figure -- is unchanged.
#   python3 05b_update_qa_v2182_tourney_misc.py qa/qa_v2182_tourney_misc.js
import sys
EDITS = [
("    ok(ram[ram.length - 1] === '+51', 'Known: provisional evB Per-game breakdown Total for Rambo = +51 (Unit totals), was +50', ram); }",
 "    ok(ram[ram.length - 1] === '+40', 'Known: evB Per-game breakdown Total for Rambo = +40 (Unit totals; +51 before v2260, when the Quota pool never settled on a past day with a cart stuck at 9)', ram); }", 'rambo total'),
]
TAG = '05b_update_qa_v2182_tourney_misc'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
