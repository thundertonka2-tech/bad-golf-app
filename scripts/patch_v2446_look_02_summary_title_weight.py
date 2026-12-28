#!/usr/bin/env python3
# v2446 look 02 (Tyler 12/28) -- the round summary sheet's title (the course name) was drawn heavier (800) than every other
# sheet title (700, the v2263 "one sheet header pattern"). Now 700. Style sheet only; size, colour and wording unchanged.
#   python3 scripts/patch_v2446_look_02_summary_title_weight.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ('.modal .bg-rbh-m h2.bg-rbh-c{margin:0 !important;padding:0;font-size:17px;font-weight:800;line-height:1.25;',
  '.modal .bg-rbh-m h2.bg-rbh-c{margin:0 !important;padding:0;font-size:17px;font-weight:700;/* v2446: 700 like every sheet title (was 800) */line-height:1.25;',
  'round summary sheet title weight'),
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
