#!/usr/bin/env python3
"""v2179 overnight QA (code review): data-loss race between overlapping saves of the SAME round.
saveGame -> safeSet is not serialised per round: taps 400 ms apart on weak signal put two saves on the wire at once,
each awaiting a 3-8 s merge-read. If the OLDER save (A) finishes last it (1) wrote its older merged blob over the local
cache and (2) cleared the round's unsynced flag -- even when the NEWER save (B) had just failed and queued itself.
Result: B's cell was in neither the cloud, the local copy, nor the retry queue; only memory held it until the next save
(an app kill / reload lost it). flushDirtyGames had the same shape against a live save landing during its merge-read.
Fix (additive): a per-round save sequence. A superseded save does not touch the local cache or the unsynced flag (the
newer save owns them); a flush pass that finds the local copy changed under it leaves the round queued for the next pass.
Repro: qa/qa_v2179_code_save_order.js (checks 1-4).   Usage: python3 03_save_order_guard.py <repo-root>"""
import sys, os
ROOT = sys.argv[1]
TAG = '// v2179 overnight QA: '
EDITS = [
    # safeSet: stamp this save
    ("    try { _bgSaveInFlight[code] = (_bgSaveInFlight[code] || 0) + 1; } catch (e) {}   // v1811 (audit C5): an incoming row merges, not replaces, while this save is out\n",
     "    try { _bgSaveInFlight[code] = (_bgSaveInFlight[code] || 0) + 1; } catch (e) {}   // v1811 (audit C5): an incoming row merges, not replaces, while this save is out\n"
     "    let _bgMySeq = 0; try { const _sq = (window._bgSaveSeq = window._bgSaveSeq || {}); _bgMySeq = _sq[code] = (_sq[code] || 0) + 1; } catch (e) {}   " + TAG + "per-round save order\n"
     "    const _bgSuperseded = () => { try { return !!(_bgMySeq && window._bgSaveSeq[code] !== _bgMySeq); } catch (e) { return false; } };   " + TAG + "a newer save of this round started after this one\n"),
    ("        try { bgLsSet(key, JSON.stringify(parsed)); } catch (e) {} // cache the merged copy (v970: quota-aware)\n",
     "        try { if (!_bgSuperseded()) bgLsSet(key, JSON.stringify(parsed)); } catch (e) {} // cache the merged copy (v970: quota-aware)   " + TAG + "never roll the cache back to an older save\n"),
    ("            if (_viaRpc && _viaRpc.ok) { _cloudOk = true; clearGameDirty(code); updateSyncIndicator(true); try { _bgAdoptSavedGame(code, key, parsed, _viaRpc); } catch (e) {} }\n",
     "            if (_viaRpc && _viaRpc.ok) { _cloudOk = true; if (!_bgSuperseded()) clearGameDirty(code); updateSyncIndicator(true); try { _bgAdoptSavedGame(code, _bgSuperseded() ? null : key, parsed, _viaRpc); } catch (e) {} }   " + TAG + "the newer save owns the unsynced flag + cache\n"),
    ("          else { _cloudOk = true; clearGameDirty(code); updateSyncIndicator(true); try { _bgGameRowAt[code] = _bgIsoMs(_wIso); } catch (e) {} }\n",
     "          else { _cloudOk = true; if (!_bgSuperseded()) clearGameDirty(code); updateSyncIndicator(true); try { _bgGameRowAt[code] = _bgIsoMs(_wIso); } catch (e) {} }   " + TAG + "the newer save owns the unsynced flag\n"),
    # _bgAdoptSavedGame: a null key means "merge into memory only"
    ("    try { bgLsSet(key, JSON.stringify(d)); } catch (e) {}\n",
     "    try { if (key) bgLsSet(key, JSON.stringify(d)); } catch (e) {}   " + TAG + "null key = a superseded save, leave the cache alone\n"),
    # flushDirtyGames: a live save changed the local copy during the merge-read -> leave it queued
    ("      try { localStorage.setItem('game:' + code, JSON.stringify(parsed)); } catch (e) {}\n",
     "      let _lsNow = v; try { _lsNow = localStorage.getItem('game:' + code); } catch (e) {}\n"
     "      if (_lsNow !== v) continue;   " + TAG + "a live save landed while this pass merged; it stays queued, next pass pushes the newer copy\n"
     "      const _bgWroteLs = JSON.stringify(parsed);\n"
     "      const _bgLsSame = () => { try { return localStorage.getItem('game:' + code) === _bgWroteLs; } catch (e) { return true; } };   " + TAG + "\n"
     "      try { localStorage.setItem('game:' + code, _bgWroteLs); } catch (e) {}\n"),
    ("        if (_viaRpc && _viaRpc.ok) { _flushed = true; clearGameDirty(code);",
     "        if (_viaRpc && _viaRpc.ok) { _flushed = true; if (_bgLsSame()) clearGameDirty(code); /* v2179 overnight QA: changed under us -> stay queued */"),
    ("      if (r && !r.error) { clearGameDirty(code); _bgDirtyBackoffReset(code);",
     "      if (r && !r.error) { if (_bgLsSame()) clearGameDirty(code); /* v2179 overnight QA: changed under us -> stay queued */ _bgDirtyBackoffReset(code);"),
]
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, rel)
    src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (rel, old[:100], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', rel)
