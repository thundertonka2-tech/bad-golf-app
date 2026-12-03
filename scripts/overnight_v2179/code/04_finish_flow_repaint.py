#!/usr/bin/env python3
"""v2179 overnight QA (code review): bgFinishRoundFlow called `render()` three times (after folding in the server's copy,
after the Wolf-pick fix-up, after the blank-hole fix-up) behind `typeof render === 'function'` -- but no global `render`
exists (only block-local consts named render elsewhere), so all three were silent no-ops: after Finish merged the
server's card (v2034) or the scorer filled a pick / picked-up blank, the Score/Board screen kept painting the old card
until something else repainted it (most visible when the Finish is then cancelled). Repaint the active panel instead.
Usage: python3 04_finish_flow_repaint.py <repo-root>"""
import sys, os
ROOT = sys.argv[1]
OLD = "try { if (typeof render === 'function') render(); } catch (e) {}"
NEW = "try { if (typeof bgFinishRepaint === 'function') bgFinishRepaint(); } catch (e) {}   // v2179 overnight QA: there is no global render()"
HELPER_ANCHOR = "async function bgFinishRoundFlow() {"
HELPER = ("/* v2179 overnight QA: the finish flow's repaint (it used to call a `render` that does not exist). */\n"
          "function bgFinishRepaint() {\n"
          "  try { const _ap = document.querySelector('.panel.active'); const id = _ap && _ap.id;\n"
          "    if (id === 'panel-score' && typeof renderScoreEntry === 'function') renderScoreEntry();\n"
          "    else if (id === 'panel-board' && typeof renderBoard === 'function') renderBoard(); } catch (e) {}\n"
          "}\n")
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, rel)
    src = open(p, encoding='utf-8').read()
    assert src.count(OLD) == 3, (rel, src.count(OLD))
    assert src.count(HELPER_ANCHOR) == 1
    i = src.index(HELPER_ANCHOR)
    assert src.find(OLD) > i   # all three live inside bgFinishRoundFlow
    src = src.replace(OLD, NEW)
    src = src.replace(HELPER_ANCHOR, HELPER + HELPER_ANCHOR)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', rel)
