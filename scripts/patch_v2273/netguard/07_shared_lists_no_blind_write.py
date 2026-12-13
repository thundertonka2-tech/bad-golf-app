#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2271 07 -- scheduled rounds / tee times, user-added courses and the review queue are never written blind
(Tyler approved 12/12 17:19, netguard decision 2).

Before: for these three shared lists a failed "read the cloud copy first" fell through to "write this phone's copy"
-- a scheduled round another device had just added was dropped. Reproduced on two simulated phones. Every other
shared list (rounds list, message board, course sets, templates ...) already refused that write.
Now: the same rule for all of them -- read failed -> nothing is sent, the list stays on the existing unsynced queue
and the 15 s / back-online retry merges and sends it. Both places that carried the list of "protected" kinds are
changed (the save and the retry). No merge logic changed; no message, nothing is lost and the retry is automatic.
"""
import sys
PATCH = '07_shared_lists_no_blind_write'
EDITS = [
    ("""'roundTemplates','aliasMap'].indexOf(_SHARED_MERGE_STRATEGY[key]) >= 0) { return false; }""",
     """'roundTemplates','aliasMap','arrayById','crqAudit'].indexOf(_SHARED_MERGE_STRATEGY[key]) >= 0) { return false; }   /* v2271: + scheduled rounds, added courses, review queue */""",
     'writeSharedSingleton: arrayById + crqAudit refuse too'),
    ("""'roundTemplates','aliasMap'].indexOf(_SHARED_MERGE_STRATEGY[key]) >= 0) { _bgFlushFail(key); continue; }""",
     """'roundTemplates','aliasMap','arrayById','crqAudit'].indexOf(_SHARED_MERGE_STRATEGY[key]) >= 0) { _bgFlushFail(key); continue; }   /* v2271 */""",
     'flushDirtySingletons: arrayById + crqAudit refuse too'),
]

def apply(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (PATCH, name, src.count(old), path)
        src = src.replace(old, new, 1)
    open(path, 'w', encoding='utf-8').write(src)
    print('%s: %d edit(s) applied to %s' % (PATCH, len(EDITS), path))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: python3 %s golf-app.html [www/index.html ...]' % sys.argv[0])
    for p in sys.argv[1:]:
        apply(p)
