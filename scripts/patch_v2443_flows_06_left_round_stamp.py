#!/usr/bin/env python3
"""v2443 overnight QA (flows) -- patch 06: "left the round" / "Bring back" between two phones whose clocks differ.

The left-the-round mark is merged "newest stamp wins" and each phone stamped it with its own clock. If the phone that
marked a player out ran a few minutes fast, "Bring back" tapped on another phone a minute later carried an OLDER
stamp, lost the merge, and the player was out again on the next save (and the other way round).
v2352 fixed exactly this for Wolf, greenie, closest to the pin, long putt, 11's and Hammer with _bgNextAt (this phone's
clock, but never older than the stamp it replaces). The same helper is now used for the left / bring back mark and
the late-join mark.
Usage: python3 scripts/patch_v2443_flows_06_left_round_stamp.py   (from the repo root)
"""
EDITS = [
 ("    g.leftRound.byId[pid] = n;\n    g.leftRound.at = Date.now();",
  "    g.leftRound.byId[pid] = n;\n    g.leftRound.at = _bgNextAt(g.leftRound.at);   // v2443: never older than the mark it replaces (two phones' clocks rarely agree)",
  "left the round"),
 ("    delete g.leftRound.byId[pid];\n    g.leftRound.at = Date.now();",
  "    delete g.leftRound.byId[pid];\n    g.leftRound.at = _bgNextAt(g.leftRound.at);   // v2443",
  "bring back"),
 ("    g.joinedRound.byId[p.id] = hole;\n    g.joinedRound.at = Date.now();",
  "    g.joinedRound.byId[p.id] = hole;\n    g.joinedRound.at = _bgNextAt(g.joinedRound.at);   // v2443",
  "late join"),
]
MARK = "g.leftRound.at = _bgNextAt(g.leftRound.at);   // v2443: never older than the mark it replaces"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
