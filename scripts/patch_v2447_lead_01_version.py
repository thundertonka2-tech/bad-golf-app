#!/usr/bin/env python3
"""v2447 -- last patch: the build number v2026.11.2446 -> v2026.11.2447 in both files (BGVER line + BG_BUILD).
Run after patch_v2447_look_01 and _02.   python3 scripts/patch_v2447_lead_01_version.py   (from the repo root; safe to run twice)
"""
EDITS = [
 ("<!--BGVER=v2026.11.2446-->", "<!--BGVER=v2026.11.2447-->", "BGVER"),
 ("const BG_BUILD = 'v2026.11.2446';", "const BG_BUILD = 'v2026.11.2447';", "BG_BUILD"),
]
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if all(new in src for _, new, _ in EDITS):
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
