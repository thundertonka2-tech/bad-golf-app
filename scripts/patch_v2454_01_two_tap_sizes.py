#!/usr/bin/env python3
"""v2454 (Tyler 12/29) -- the last two controls under the 44 px tap rule: Full field / My group on the GPS tourney scorecard (41) and the pot switch rows such as Run Tournament Skins (39). Safe to run twice."""
O = "  .ep-pot-head { display: flex; align-items: center; gap: 10px; }\n"
EDITS = [(O, O + "  label.ep-pot-head { min-height: 44px; } html #gps-sc-scope .bg-btn { min-height: 44px !important; }   /* v2454: 44 px tap rule */\n"),
 ("<!--BGVER=v2026.11.2453-->", "<!--BGVER=v2026.11.2454-->"), ("const BG_BUILD = 'v2026.11.2453';", "const BG_BUILD = 'v2026.11.2454';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if all(n in s for _, n in EDITS): print('already applied:', f); continue
    for o, n in EDITS:
        assert s.count(o) == 1, (f, o); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
