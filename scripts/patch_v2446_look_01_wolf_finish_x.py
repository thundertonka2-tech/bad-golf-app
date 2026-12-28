#!/usr/bin/env python3
# v2446 look 01 (Tyler 12/28) -- the "Wolf pick - hole N" pop-up at Finish gets the same X in the corner as every other sheet.
# The X means "not now": it presses the sheet's own "Go back", so the round is not finished and nothing is saved.
# How: the sheet's "Go back" button is marked as its closer (data-esc-close); the shared sheet-X hook (v2263) then adds the X itself.
#   python3 scripts/patch_v2446_look_01_wolf_finish_x.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ('<button type="button" class="bg-btn bg-btn--ghost bg-btn--full wfp-btn" data-wfp="back">Go back</button></div></div>\';',
  '<button type="button" class="bg-btn bg-btn--ghost bg-btn--full wfp-btn" data-wfp="back" data-esc-close>Go back</button></div></div>\';   /* v2446: data-esc-close = the corner X (and Back) press this */',
  'wolf finish pop-up: Go back is the closer'),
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
