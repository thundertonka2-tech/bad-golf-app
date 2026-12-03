#!/usr/bin/env python3
"""v2179 overnight QA (games) -- patch 05 (help text only).
The Games help tab's Pot of Gold example said "On the No. 1 handicap hole (18) you make the low net -- you take 18 from each
other player". Since v1605 every new Pot of Gold is saved potMode 'split' (one pot per hole that everyone chips into equally),
which the same help card describes two paragraphs later ("an 8 prize pool in a four-ball is 2 from each of the other three,
so the winner nets +6") and which the engine pays (hand-checked: 18 / 4 = 4.5 from each, +13.5). The example now matches.
Usage: python3 05_pot_of_gold_help_example.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("On the No. 1 handicap hole (18) you make the low net — you take 18 from each other player.",
  "On the No. 1 handicap hole (an 18 prize pool) you make the low net in a four-ball — the pool is yours: 4.5 from each of the other three, so you net +13.5.<!-- v2179 overnight QA: matches the split pot every new Pot of Gold uses -->"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
