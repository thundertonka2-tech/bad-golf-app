#!/usr/bin/env python3
# v2263 (tourney) 03b -- TEST update, not an app change. Patches qa/qa_v2182_tourney_misc.js (pass that path).
#  Q34 pinned "28px dots with a 44px invisible tap area" on a phone. With Tyler decision 13 (patch 03) the dots are
#  display-only on phones: still 28px circles, but not tap targets (the invisible tap area is gone there).
#   python3 03b_update_qa_v2182_tourney_misc.py qa/qa_v2182_tourney_misc.js
import sys
EDITS = [
("    ok(r.w === 28 && r.h === 28 && r.br === '50%' && r.aw === '44px' && r.ah === '44px' && r.above, 'Q34 wizard dots: 28px circles with a 44px invisible tap area', r); }",
 "    ok(r.w === 28 && r.h === 28 && r.br === '50%' && !r.above, 'Q34 wizard dots: 28px circles, no tap area around them on a phone (v2263, Tyler decision 13: display-only on phones -- qa_v2263_step_dots_display_only covers the tap behaviour)', r); }",
 'Q34'),
]
TAG = '03b_update_qa_v2182_tourney_misc'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
