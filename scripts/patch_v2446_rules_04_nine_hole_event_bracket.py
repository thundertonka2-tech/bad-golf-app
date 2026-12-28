#!/usr/bin/env python3
"""v2446 (rules) -- patch 04: on a 9-hole tourney day the bracket beside a player's name shows his 9-hole strokes, e.g. "(7)".

Tyler, 12/28. An event stamps the 18-hole roster handicap on the card (hcpRules.hcp18) and the strokes are halved hole by hole
(a 14 gets 7, a 15 gets 8, a +3 gives back 2). The bracket on the table scorecards still printed the 18-hole number, "(14)".
It now prints the number he plays the nine off, worked out exactly as strokesOnHole does. Label only: no strokes or units move.
An 18-hole day and an ordinary 9-hole round (whose number is already the 9-hole one) are untouched. No new wording.
Usage: python3 scripts/patch_v2446_rules_04_nine_hole_event_bracket.py   (from the repo root)
"""
EDITS = [
 ("    const n = (typeof effectiveHcp === 'function')\n      ? Math.round(Number(effectiveHcp(p, g.hcpRules)) || 0) : 0;\n    /* v2085 (Tyler, 11/27)",
  "    let n = (typeof effectiveHcp === 'function')\n      ? Math.round(Number(effectiveHcp(p, g.hcpRules)) || 0) : 0;\n"
  "    // v2446 (Tyler 12/28): a 9-hole tourney day carries the 18-hole handicap (hcp18); show the strokes he gets over the nine, halved as strokesOnHole halves them\n"
  "    try { if (g.hcpRules && g.hcpRules.hcp18 && roundHoles(g) === 9) n = (n < 0 ? -1 : 1) * Math.round(Math.abs(n) / 2); } catch (e) {}\n"
  "    /* v2085 (Tyler, 11/27)",
  "bgHcpTag nine"),
]
MARK = "// v2446 (Tyler 12/28): a 9-hole tourney day carries the 18-hole handicap (hcp18)"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
