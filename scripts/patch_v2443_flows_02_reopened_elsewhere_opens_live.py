#!/usr/bin/env python3
"""v2443 overnight QA (flows) -- patch 02: a round somebody else reopened opens as LIVE on the phone that finished it.

The phone that finished a round keeps its own finished copy. When it read the round again it put its old "finished"
back on top of the cloud copy unless ITS OWN copy had been reopened (the v863 guard for a finish whose save lagged).
So after another player (or the tourney admin) tapped Reopen, the scorer's phone still opened the round as
"Viewing finished round (read-only)" and the scorer could not fix the score they were asked to fix.
v2352 already taught the save-side merge this rule ("its old finish must not close it again"); this is the same rule
on the read side: a cloud copy reopened at/after my finish beats my cached finish. A cloud copy that is merely stale
(no reopen, or a reopen older than my finish) still gets the finish put back, exactly as before.
Usage: python3 scripts/patch_v2443_flows_02_reopened_elsewhere_opens_live.py   (from the repo root)
"""
EDITS = [
 ("""            if (_cached && _cached.finishedAt && !data.data.finishedAt &&
                !(_cached.reopenedAt && _cached.reopenedAt > _cached.finishedAt)) {
              data.data.finishedAt = _cached.finishedAt;""",
  """            if (_cached && _cached.finishedAt && !data.data.finishedAt &&
                !(_cached.reopenedAt && _cached.reopenedAt > _cached.finishedAt) &&
                !(data.data.reopenedAt && Number(data.data.reopenedAt) >= Number(_cached.finishedAt))) {   // v2443: reopened on another phone since my finish -- my old finish is the stale one
              data.data.finishedAt = _cached.finishedAt;""",
  "read side honours a reopen from another phone"),
]
MARK = "// v2443: reopened on another phone since my finish"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
