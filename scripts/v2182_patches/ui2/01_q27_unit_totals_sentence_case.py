#!/usr/bin/env python3
# v2182 Tyler decision Q27: "Unit totals" (sentence case) everywhere -- the Board h2, the shared picture's section title
# and the League settle card. Round complete already says "Unit totals". (The Event Leaderboard heading is renamed by
# the tourney2 patch Q11, not here.) Translations still resolve: the dictionary's loose index is case-folded.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 01_....py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
EDITS = [
    ('<!-- v2109 (Tyler): Unit Totals lives at the bottom, under the game tiles -->',
     '<!-- v2109 (Tyler): Unit totals lives at the bottom, under the game tiles. v2182 Tyler decision Q27: "Unit totals" (sentence case) everywhere -->'),
    ('<h2>Unit Totals<span id="settle-live-stamp"', '<h2>Unit totals<span id="settle-live-stamp"'),
    ("      section('Unit Totals');", "      section('Unit totals');   // v2182 Tyler decision Q27: sentence case, same as every other screen"),
    ("id=\"lg-settle-card\"><h2>Unit Totals</h2>' +", "id=\"lg-settle-card\"><h2>Unit totals</h2>' +   // v2182 Tyler decision Q27: sentence case"),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:60], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print(f, 'ok')
