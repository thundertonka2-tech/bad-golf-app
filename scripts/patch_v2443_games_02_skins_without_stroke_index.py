#!/usr/bin/env python3
"""v2443 overnight QA (games) -- patch 02: Skins on a round that has no stroke indexes no longer breaks the whole settle.

calcSkins read g.sis[h] without checking that the round has a stroke-index list. Every other engine checks first. 1,207 of the
14,036 saved rounds carry no list (none of them has Skins today), so adding Skins to one of those rounds threw inside
computeAllGameMoney and took every game's result with it. The value read there is not used (the net score comes from siFor,
which already copes), so the read is simply made safe: such a round plays Skins with no strokes, like the other games do.
Usage: python3 scripts/patch_v2443_games_02_skins_without_stroke_index.py   (from the repo root)
"""
EDITS = [
 ("    const si = g.sis[h];",
  "    const si = g.sis ? g.sis[h] : null;   // v2443: a round with no stroke-index list must not throw here (every other engine checks)",
  "skins stroke index read"),
]
MARK = "// v2443: a round with no stroke-index list must not throw here"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
