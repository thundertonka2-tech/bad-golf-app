#!/usr/bin/env python3
"""10 — an older round save can no longer overwrite a newer one (lost last hole + lost Finish).

Bug (data loss, reproduced every run on a slow/failing connection): safeSet('game:CODE') writes
the new blob to localStorage, then AWAITS the merge-read of the cloud row (_mergeGameForWrite),
then writes the merged copy to localStorage again and upserts it. Saves fire on every score tap,
so several are in flight at once; when the merge-read is slow (weak signal: supabase-js retries
~7 s) they come back AFTER later taps and each one writes its OLDER merged copy over the newer
local round. Trace of a 9-hole, 3-player round: local copy went n=27 scores + finishedAt, then
older saves landed n=24, finishedAt gone. After Close, the round on this phone had no hole 9 for
two players and was not finished; the dirty queue would push that stale copy to the cloud when
the signal returned; Rounds showed "thru 8, 36 gross".
Fix: every game save takes a per-key sequence number before its first await. After the merge, a
save that is no longer the newest neither rewrites localStorage nor upserts — the newer save
(already in flight, holding a superset of the edits) does both, and it queues itself if it fails.
NOTE: SKIPS ITSELF when the base already carries window._bgSaveSeq (another agent's fix for the same race,
already in the lead's tree at 21:21). Our lifecycle test (P10 checks) passes against either fix.
Usage: python3 10_stale_game_save_never_overwrites_newer.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("""  if (key.startsWith('game:')) {
    const code = key.slice(5);
    try { _bgSaveInFlight[code] = (_bgSaveInFlight[code] || 0) + 1; } catch (e) {}   // v1811 (audit C5): an incoming row merges, not replaces, while this save is out""",
  """  if (key.startsWith('game:')) {
    const code = key.slice(5);
    // v2179 overnight QA: this save's place in line -- see the superseded check after the merge-read below
    let _bgWSeq = 0; try { window._bgLsWriteSeq = window._bgLsWriteSeq || {}; _bgWSeq = (window._bgLsWriteSeq[key] = (window._bgLsWriteSeq[key] || 0) + 1); } catch (e) {}
    try { _bgSaveInFlight[code] = (_bgSaveInFlight[code] || 0) + 1; } catch (e) {}   // v1811 (audit C5): an incoming row merges, not replaces, while this save is out"""),
 ("""        try { parsed = await _mergeGameForWrite(parsed, opts); } catch (e) {}
        try { bgLsSet(key, JSON.stringify(parsed)); } catch (e) {} // cache the merged copy (v970: quota-aware)""",
  """        try { parsed = await _mergeGameForWrite(parsed, opts); } catch (e) {}
        // v2179 overnight QA: a NEWER save of this round started while this one waited on the merge-read. Writing
        // this older copy now put a stale round over the newer one (lost the last hole's scores and the Finish).
        // The newer save holds every edit this one has; it caches, upserts and queues itself on failure.
        try { if (_bgWSeq && window._bgLsWriteSeq && window._bgLsWriteSeq[key] !== _bgWSeq) { _bgSaveInFlightDone(code); return _lsOk; } } catch (e) {}
        try { bgLsSet(key, JSON.stringify(parsed)); } catch (e) {} // cache the merged copy (v970: quota-aware)"""),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    if 'window._bgSaveSeq' in src:
        # another overnight patcher already fixed this exact race (per-round _bgSaveSeq + _bgSuperseded in safeSet) -- keep theirs
        print('skip (already fixed upstream by the _bgSaveSeq patch)', f); continue
    for old, new in EDITS:
        if new in src: continue
        assert src.count(old) == 1, (f, old[:60], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print('patched', f)
