#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2260 QA (code) 03 -- the message board's 5-day clean-up rewrote the whole board for nothing.

loadCrewBoard hides threads with no activity for 5 days (v2204) and then wrote the trimmed list back
to the shared row. That write can never remove anything: the save path unions the phone's list with
the cloud's (the crewBoard merge) and the server guard refuses a message leaving without a delete
stamp -- so the "expired" threads were merged straight back in, the whole board was uploaded again,
every other open phone got a realtime "board changed" event, redrew its Home board and (if its own
60 s throttle had run out) did the same pointless upload. With the cut-off down from 30 days to 5
there is almost always an expired thread, so this fired on practically every Home visit.

Fix: keep hiding expired threads on every phone exactly as before, but do not send the write that
cannot change anything. Nothing else is touched: posting, replying, editing and deleting still save
the way they did (with delete stamps), and no thread or reply is removed from the database by a
phone's clock.
"""
import sys
PATCH = '03_board_prune_no_futile_write'
EDITS = [
    ("      _boardCache = kept;\n      if (Date.now() - _boardPurgedAt > 60000) {",
     "      _boardCache = kept;\n"
     "      /* v2260 QA: this write-back never removed anything -- the save unions with the cloud copy and the server\n"
     "         refuses an id leaving without a delete stamp -- it only re-uploaded the board and woke every other phone.\n"
     "         Expired threads stay hidden here on every load; a real delete still goes through saveCrewBoard(). */\n"
     "      const _bgPruneWriteBack = false;\n"
     "      if (_bgPruneWriteBack && Date.now() - _boardPurgedAt > 60000) {",
     'loadCrewBoard: prune write-back'),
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
