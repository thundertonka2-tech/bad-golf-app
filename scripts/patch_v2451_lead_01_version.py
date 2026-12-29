#!/usr/bin/env python3
"""v2451 -- last patch: the build number v2026.11.2450 -> v2026.11.2451 in both files. Run after patch_v2451_01. Safe to run twice."""
EDITS = [("<!--BGVER=v2026.11.2450-->", "<!--BGVER=v2026.11.2451-->"), ("const BG_BUILD = 'v2026.11.2450';", "const BG_BUILD = 'v2026.11.2451';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if all(n in s for _, n in EDITS): print('already applied:', f); continue
    for o, n in EDITS:
        assert s.count(o) == 1, (f, o); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
