#!/usr/bin/env python3
"""v2477: on a phone without live updates, what another scorer entered while this phone's own save was going out (a fairway, putts, a Banker pick, closest to the pin, a player who left) was stored but never shown here,
because the check looked at scores and settings only (v2260, v2358). It now looks at the whole round. Safe to run twice."""
R = [
 ("    if (!differs && !cfg) return;\n    try { const f = document.activeElement; if (f && (f.tagName === 'INPUT' || f.tagName === 'SELECT' || f.tagName === 'TEXTAREA')) return; } catch (e) {}\n",
  "    if (!differs && !cfg && _bgDrawnSig(merged) === _bgDrawnSig(g)) return;   // v2477: a fairway, putts, a pick, closest to the pin or a player who left counts too\n    try { const f = document.activeElement; if (f && (f.tagName === 'INPUT' || f.tagName === 'SELECT' || f.tagName === 'TEXTAREA')) { _bgShowMergedCells.owed = code; return; } } catch (e) {}   // v2477: the next check shows it\n    _bgShowMergedCells.owed = '';\n"),
 ("        try { if (_bgCacheAhead(code, incoming, state.game)) _bgShowMergedCells(code, incoming); } catch (e) {}\n",
  "        try { if (_bgShowMergedCells.owed === code || _bgCacheAhead(code, incoming, state.game)) _bgShowMergedCells(code, incoming); } catch (e) {}   // v2477: owed\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if '_bgShowMergedCells.owed' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
