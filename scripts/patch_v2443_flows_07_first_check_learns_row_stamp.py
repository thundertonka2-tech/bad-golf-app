#!/usr/bin/env python3
"""v2443 overnight QA (flows) -- patch 07: a phone that just opened a round no longer ignores another phone's update
because that phone's clock is behind.

The 12 second check decides "is this row newer than what I show?" with the SERVER's stamp (v1802 M8) -- but only once
this phone knows the server stamp of the copy on its screen, which it learned from its own first save or first adopted
update. A phone that had only OPENED the round (auto-join, Rejoin, Resume, a watcher) had no stamp yet and fell back to
comparing the two blobs' own clocks -- clocks of two different phones. So if the last save it loaded came from a phone
running 7 minutes fast, every update from a phone with the right time looked "older" and was skipped for up to 7
minutes (a player marked out, a tee change, even scores) until this phone saved something itself.
Now the first check after opening settles it without any clock: the very same version = nothing new, and the phone
now knows that copy's server stamp; a different version is taken in the normal way (replaced, or merged when this
phone has unsent changes). From then on the server stamp decides, as before. A fresh read can never be older than the
copy that was loaded earlier, so nothing can go backwards. The live-socket path is unchanged.
Usage: python3 scripts/patch_v2443_flows_07_first_check_learns_row_stamp.py   (from the repo root)
"""
EDITS = [
 ("    const _stale = (_srvInc && _srvCur) ? (_srvInc <= _srvCur) : !!(state.game.updatedAt && incoming.updatedAt <= state.game.updatedAt);\n    if (_stale) {",
  "    let _stale = (_srvInc && _srvCur) ? (_srvInc <= _srvCur) : !!(state.game.updatedAt && incoming.updatedAt <= state.game.updatedAt);\n    // v2443: first check since this round was opened -- no server stamp for the copy on screen yet, and the two blobs' own stamps\n    // come from two different phones' clocks. Same version = nothing new (and now its stamp is known); any other version is taken in.\n    if (_srvInc && !_srvCur && state.game.updatedAt) { _stale = (incoming.updatedAt === state.game.updatedAt); if (_stale) { try { _bgGameRowAt[code] = _srvInc; } catch (e) {} } }\n    if (_stale) {",
  "first check learns the row stamp"),
]
MARK = "// v2443: first check since this round was opened"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
