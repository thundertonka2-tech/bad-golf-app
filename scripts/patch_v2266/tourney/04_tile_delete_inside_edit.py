#!/usr/bin/env python3
# v2263 (tourney) 04 -- Tyler decision 16: on small phones the tournament tile's Delete moves inside Edit.
#  Before: on a 320px phone the tile's Details / Board / Chat / Edit / Delete row was five 42px buttons with Delete
#  right beside Edit.
#  Now: on phones narrower than 360px the row is four buttons (Details / Board / Chat / Edit, about 53px each). Delete
#  is still one tap away: Edit opens the tournament's settings sheet, whose trash button deletes the tournament after
#  the same "Delete tournament?" confirmation. From 360px up nothing changes. CSS only.
#   python3 04_tile_delete_inside_edit.py golf-app.html www/index.html
import sys
EDITS = [
("  .bg-t2x .bg-evseg button.bg-btn--seg-danger,.bg-t2x .bg-evseg button.bg-btn--seg-danger .ei{color:var(--bg-danger-text, var(--danger))}\n",
 "  .bg-t2x .bg-evseg button.bg-btn--seg-danger,.bg-t2x .bg-evseg button.bg-btn--seg-danger .ei{color:var(--bg-danger-text, var(--danger))}\n"
 "  /* v2263 (Tyler decision 16): small phones -- Delete lives inside Edit (the settings sheet's trash button, same confirmation) */\n"
 "  @media (max-width: 359px){ #t2-list .bg-t2x .bg-evseg button.t2-row-del{display:none !important} }\n",
 'hide tile Delete under 360px'),
]
TAG = '04_tile_delete_inside_edit'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
