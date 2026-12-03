#!/usr/bin/env python3
"""v2179 overnight QA (code review): the two live-round pollers trusted state.game across an await.
  1) The 15 s backstop poll (setInterval near "Live-round refresh"): after `await loadGame(state.game.code)` it read
     state.game.updatedAt -- a TypeError (unhandled rejection) whenever the round was closed meanwhile, and, worse, when
     you had switched to ANOTHER round it replaced that round with the old one (`state.game = fresh`). It also skipped
     the v1802/v1811 unsynced-edits merge (_bgAdoptIncomingGame) that the realtime + pollGameOnce paths use.
  2) pollGameOnce checked the code BEFORE `await safeGet(...)` but not after, so a round switch during the read swapped
     the old round back in.
Repro: qa/qa_v2179_code_save_order.js (checks 5-8).   Usage: python3 01_live_poll_round_switch.py <repo-root>"""
import sys, os
ROOT = sys.argv[1]
EDITS = [
    ("    const fresh = await loadGame(state.game.code);\n    if (fresh && fresh.updatedAt > state.game.updatedAt) {\n      try { _applyMyTouchedCells(fresh); } catch (e) {}   // v1798: a just-tapped score is never wiped by the backstop poll\n      state.game = fresh;",
     "    const _pollCode = state.game.code;   // v2179 overnight QA: remember WHICH round this read is for\n    const fresh = await loadGame(_pollCode);\n    if (!state.game || state.game.code !== _pollCode) return;   // v2179 overnight QA: round closed / switched while the read was out\n    if (fresh && fresh.updatedAt > state.game.updatedAt) {\n      try { _applyMyTouchedCells(fresh); } catch (e) {}   // v1798: a just-tapped score is never wiped by the backstop poll\n      state.game = (typeof _bgAdoptIncomingGame === 'function') ? (_bgAdoptIncomingGame(_pollCode, fresh) || fresh) : fresh;   // v2179 overnight QA: same unsynced-edits merge as realtime / pollGameOnce"),
    ("    const v = await safeGet('game:' + code, true);\n    if (!v) return;",
     "    const v = await safeGet('game:' + code, true);\n    if (!state.game || state.game.code !== code || state.game.finishedAt) return;   // v2179 overnight QA: the round changed while the read was out\n    if (!v) return;"),
]
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, rel)
    src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (rel, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', rel)
