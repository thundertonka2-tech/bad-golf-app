#!/usr/bin/env python3
# v2263 (tourney) 06 -- Tyler decision 28: under-par is green on the public pages, like the app.
#  Before: the public event page (Leaderboard tab) and the public round page (Standings) printed an under-par total in
#  red, golf-TV style -- but everywhere in the app green means good and red means bad.
#  Now: under-par is the app's green (the same green the units on those pages use); colour-blind mode gets the app's
#  blue (a lighter blue on the dark theme). One rule serves both pages. Colour only.
#   python3 06_public_under_par_green.py golf-app.html www/index.html
import sys
EDITS = [
("    + '#bgevp .evp-row .under{color:#e5484d}'",
 "    + '#bgevp .evp-row .under{color:var(--money-pos,#177a31)}body.bg-cb #bgevp .evp-row .under{color:#0072b2 !important}:root[data-theme=\"dark\"] body.bg-cb #bgevp .evp-row .under{color:#56b4e9 !important}'   /* v2263 (Tyler decision 28): green = good, like the app (was TV red) */",
 'under-par colour'),
]
TAG = '06_public_under_par_green'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
