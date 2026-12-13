#!/usr/bin/env python3
# v2271 (tourney, SET A / display) 20 -- Tyler 12/12 decision 5: on the TV board under-par is green, like the public
# pages (v2266) and the app -- it was golf-TV red.
#  Now: under-par totals on the TV board are the app's bright green (#4ade80, the green the app uses on dark
#  backgrounds). In colour-blind mode under-par is the app's blue and over-par the app's orange, so the two can still
#  be told apart (over-par is normally a light blue on this board). Even and over-par are otherwise unchanged.
#  Colour only.
#   python3 20_tv_board_under_par_green.py golf-app.html www/index.html
import sys
EDITS = [
("    + '#bgtv .bgtv-row .under{color:#f87171}#bgtv .bgtv-row .even{color:#f3f6fa}#bgtv .bgtv-row .over{color:#93c5fd}'",
 "    + '#bgtv .bgtv-row .under{color:#4ade80}#bgtv .bgtv-row .even{color:#f3f6fa}#bgtv .bgtv-row .over{color:#93c5fd}'   /* v2271 (Tyler 12/12 decision 5): under par is green (was TV red) */\n"
 "    + 'body.bg-cb #bgtv .bgtv-row .under{color:#56b4e9 !important}body.bg-cb #bgtv .bgtv-row .over{color:#ffa040 !important}'   /* colour-blind mode: blue = under, orange = over */",
 'tv under-par colour'),
]
TAG = '20_tv_board_under_par_green'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
