#!/usr/bin/env python3
# v2263 (tourney) 04b -- TEST update, not an app change. Patches qa/qa_v2136_tourney_card_tiles.js (pass that path).
#  That suite pinned "five icon tiles" on the tournament tile at 320px. With Tyler decision 16 (patch 04) a phone under
#  360px shows four (Details / Board / Chat / Edit) and Delete lives inside Edit; 360px and wider still shows five.
#   python3 04b_update_qa_v2136_tourney_card_tiles.py qa/qa_v2136_tourney_card_tiles.js
import sys
EDITS = [
("    ok(A.strip.length === 5 && A.strip.every(s => s.svg && s.h >= 50) && A.strip.map(s => s.t).join() === 'Details,Board,Chat,Edit,Delete', 'A2 ' + tag + ' five icon tiles with line icons', A.strip);",
 "    { const _vis = A.strip.filter(s => s.h > 0), _small = W < 360;   // v2263 (Tyler decision 16): under 360px Delete lives inside Edit\n"
 "      ok(A.strip.length === 5 && _vis.every(s => s.svg && s.h >= 50) && _vis.map(s => s.t).join() === (_small ? 'Details,Board,Chat,Edit' : 'Details,Board,Chat,Edit,Delete'), 'A2 ' + tag + (_small ? ' four icon tiles with line icons (Delete is inside Edit on small phones)' : ' five icon tiles with line icons'), A.strip); }",
 'A2 five / four icon tiles'),
]
TAG = '04b_update_qa_v2136_tourney_card_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
