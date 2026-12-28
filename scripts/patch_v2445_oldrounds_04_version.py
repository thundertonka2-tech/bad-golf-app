#!/usr/bin/env python3
"""v2445 (old rounds keep the units they were settled with) -- patch 04: the build number, v2026.11.2444 -> v2026.11.2445, in both files
(the BGVER line near the top and BG_BUILD in the app script). Run after patches 01-03.
Usage: python3 scripts/patch_v2445_oldrounds_04_version.py   (from the repo root)
"""
EDITS = [
 ("<!--BGVER=v2026.11.2444-->", "<!--BGVER=v2026.11.2445-->", "BGVER"),
 ("const BG_BUILD = 'v2026.11.2444';", "const BG_BUILD = 'v2026.11.2445';", "BG_BUILD"),
]
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if "const BG_BUILD = 'v2026.11.2445';" in src and "<!--BGVER=v2026.11.2445-->" in src:
        print('already applied:', f); continue
    assert 'function bgRuleOld(g, n) {' in src and 'function _bgHammerSoloOld(' in src and 'const _mkOld = bgRuleOld(g, 2426);' in src, (f, 'run patches 01-03 first')
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
