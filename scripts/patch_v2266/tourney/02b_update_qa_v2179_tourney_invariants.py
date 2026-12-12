#!/usr/bin/env python3
# v2263 (tourney) 02b -- TEST update, not an app change. Patches qa/qa_v2179_tourney_invariants.js (pass that path).
#  That suite checks that the texted standings carry a "not every group finished" note whenever a group did not finish,
#  and looked for the word PROVISIONAL. With Tyler decision 2 (patch 02) a past-day event says "The day is over -- N of
#  M groups never finished." (or "Play is over -- ..." on an event of several days) instead, so the suite accepts either.
#   python3 02b_update_qa_v2179_tourney_invariants.py qa/qa_v2179_tourney_invariants.js
import sys
EDITS = [
("out.notes.textProv = /PROVISIONAL/.test(text);",
 "out.notes.textProv = /PROVISIONAL|(The day|Play) is over \\u2014 \\d+ of \\d+ groups? never finished/.test(text);   // v2263 (Tyler decision 2): a past day says what is true instead of PROVISIONAL",
 'text note'),
]
TAG = '02b_update_qa_v2179_tourney_invariants'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
