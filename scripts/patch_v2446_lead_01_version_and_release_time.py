#!/usr/bin/env python3
"""v2446 -- last patch: the build number v2026.11.2445 -> v2026.11.2446 in both files (BGVER line + BG_BUILD) and the real release time of
v2446 in BG_RULE_AT (patch rules_02 left a placeholder). Run after every patch_v2446_rules_* and patch_v2446_look_*.
Usage: python3 scripts/patch_v2446_lead_01_version_and_release_time.py   (from the repo root)
"""
EDITS = [
 ("<!--BGVER=v2026.11.2445-->", "<!--BGVER=v2026.11.2446-->", "BGVER"),
 ("const BG_BUILD = 'v2026.11.2445';", "const BG_BUILD = 'v2026.11.2446';", "BG_BUILD"),
 ("  2446: 1798483000000 /* v2446 PLACEHOLDER release time: the lead sets the real one */ };", "  2446: 1798490700000 /* v2446 went out 12/28/2026 about 3 PM CT */ };", "release time"),
]
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if "const BG_BUILD = 'v2026.11.2446';" in src and "<!--BGVER=v2026.11.2446-->" in src and "2446: 1798490700000" in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
