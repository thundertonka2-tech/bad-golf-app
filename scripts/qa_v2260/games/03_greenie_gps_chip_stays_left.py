#!/usr/bin/env python3
"""v2260 games QA 03 -- GPS: the Par 3 Greenie chip stays on the LEFT on every hole.

v2218 (Tyler 12/4, "Keep both on the left"): CTP and Greenies sit in the left stack. On a par 3 the Greenie
chip comes from gpsMyStatuses with side 'left'. On every other hole there is no such status, so the game fell
through to the generic chip, which goes by "whole group -> right": the Greenie chip jumped to the right stack
on 14 holes out of 18 and back to the left on the par 3s.

Fix: the generic chip for p3greenie is a left chip, like Match Play. Display only.

    python3 03_greenie_gps_chip_stays_left.py golf-app.html www/index.html
"""
import sys

EDITS = [
    ("side: (key === 'match' || key === 'matchPlay' || !_bgGpsWholeGroup(g, cfg)) ? 'left' : 'right', title: nm };",
     "side: (key === 'match' || key === 'matchPlay' || key === 'p3greenie' || !_bgGpsWholeGroup(g, cfg)) ? 'left' : 'right', title: nm };   /* v2260: Greenies stay left off the par 3s too */",
     'bgGpsGenericChip: greenie is a left chip'),
]


def main(paths):
    for p in paths:
        src = open(p, encoding='utf-8').read()
        for old, new, name in EDITS:
            assert src.count(old) == 1, name + ' (' + str(src.count(old)) + ' matches in ' + p + ')'
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
        print('patched', p, '(' + str(len(EDITS)) + ' edits)')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: 03_greenie_gps_chip_stays_left.py <html> [<html> ...]')
    main(sys.argv[1:])
