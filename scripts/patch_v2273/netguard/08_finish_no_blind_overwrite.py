#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2271 08 -- a Finish is never sent as a blind overwrite (Tyler approved 12/12 17:19, netguard decision 2).

Before: on a round with 2+ players, a save whose "read the cloud row first" failed is parked as unsynced -- EXCEPT a
finished round, which is sent anyway so the Finish lands. That is safe when the phone knows the row's stamp (the
server refuses a stale write and hands back the newer row). But a phone that has only OPENED the round this session
holds no stamp, and then the Finish replaced the whole cloud row: the other scorer's holes, fairways, putts, CTP and
long putt were gone from the cloud. Reproduced on two simulated phones.
Now: in exactly that case (2+ players, the read failed, no stamp) the finished round is parked on the existing
unsynced queue like any other save; the retry merges and sends it, and the scorer's summary already says
"Not sent yet" for a parked finish. Everything else is untouched: a Finish with a stamp, any save whose read worked,
and 1-player rounds behave exactly as on v2270. No merge logic changed.
"""
import sys
PATCH = '08_finish_no_blind_overwrite'
EDITS = [
    ("""        if (parsed && parsed.__bgMergeReadOk === false && Array.isArray(parsed.players) && parsed.players.length > 1 && !parsed.finishedAt) {
          markGameDirty(code); updateSyncIndicator(false);""",
     """        /* v2271: ...and a FINISHED round too when this phone holds no row stamp -- without one the server cannot
           refuse a stale write, so the Finish would replace the other scorer's holes. Park it; the retry merges. */
        if (parsed && parsed.__bgMergeReadOk === false && Array.isArray(parsed.players) && parsed.players.length > 1 && (!parsed.finishedAt || !_bgGameRowAt[code])) {
          markGameDirty(code); updateSyncIndicator(false);""",
     'safeSet: finished + no stamp + failed read -> park'),
    ("""      if (parsed && parsed.__bgMergeReadOk === false && Array.isArray(parsed.players) && parsed.players.length > 1 && !parsed.finishedAt) { _bgDirtyBackoffBump(code); continue; }""",
     """      if (parsed && parsed.__bgMergeReadOk === false && Array.isArray(parsed.players) && parsed.players.length > 1 && (!parsed.finishedAt || !_bgGameRowAt[code])) { _bgDirtyBackoffBump(code); continue; }   // v2271: finished + no stamp stays parked too""",
     'flushDirtyGames: same rule'),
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
