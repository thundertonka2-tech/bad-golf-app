#!/usr/bin/env python3
"""v2443 overnight QA (flows) -- patch 01: Reopen and Finish no longer depend on two phones' clocks agreeing.

Reopen stamped the round with THIS phone's clock and every phone then asked "is the reopen newer than the finish?".
The finish stamp comes from whichever phone finished the round. When that phone's clock ran ahead of the reopening
phone's (or the reopening phone's ran behind) the answer was "no": the person who tapped Reopen saw "Round reactivated"
and could edit, but the round stayed finished in the cloud and on every other phone, and the next finish after a reopen
from a fast phone could read as "not over". Same idea as the v2352 score-cell stamps: the new stamp is the phone's clock,
but never older than the stamp it answers (reopen > the finish it undoes, finish > the reopen before it).
Usage: python3 scripts/patch_v2443_flows_01_reopen_finish_stamps.py   (from the repo root)
"""
EDITS = [
 ("    delete g.finishedAt;\n    g.reopenedAt = Date.now();",
  "    const _bgFinWas = Number(g.finishedAt) || 0;   // v2443: the reopen stamp is never older than the finish it undoes (two phones' clocks rarely agree)\n    delete g.finishedAt;\n    g.reopenedAt = Math.max(Date.now(), _bgFinWas + 1);",
  "reopen stamp after the finish"),
 ("        if (!g.finishedAt) g.finishedAt = Date.now();\n        try { g.finishPush = bgFinishPushStamp(g); } catch (e2) {}",
  "        if (!g.finishedAt) g.finishedAt = Math.max(Date.now(), (Number(g.reopenedAt) || 0) + 1);   // v2443: never older than the reopen before it\n        try { g.finishPush = bgFinishPushStamp(g); } catch (e2) {}",
  "finish stamp after the reopen (Finish tap)"),
 ("      if (!g.finishedAt) g.finishedAt = Date.now();\n      // v1357: last chance to stamp account ids",
  "      if (!g.finishedAt) g.finishedAt = Math.max(Date.now(), (Number(g.reopenedAt) || 0) + 1);   // v2443\n      // v1357: last chance to stamp account ids",
  "finish stamp after the reopen (summary close)"),
 ("          g.finishedAt = Date.now();\n          try { g.finishPush = bgFinishPushStamp(g); } catch (e) {}   // v2259: the server's finish push",
  "          g.finishedAt = Math.max(Date.now(), (Number(g.reopenedAt) || 0) + 1);   // v2443\n          try { g.finishPush = bgFinishPushStamp(g); } catch (e) {}   // v2259: the server's finish push",
  "finish stamp after the reopen (admin End)"),
]
MARK = "// v2443: the reopen stamp is never older than the finish it undoes"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
