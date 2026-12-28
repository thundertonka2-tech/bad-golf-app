#!/usr/bin/env python3
"""v2443 overnight QA (games) -- patch 04: Umbrella with uneven teams shows "game dropped", it no longer just vanishes.

Rule (qa/v2002_matrix/DECISIONS.md): "Uneven teams: a team game that drops always shows a 'game dropped' row."
Nine of the ten team games do. Umbrella's first check was still a bare `return null`, and that is the check a real round
hits: removing a player shortens the saved team list to one name, so the game disappeared from the Board with no reason
(the same hole High & Low had until v2002, matrix MATCH-5). Same wording as the other team games; no new text.
A brand-new Umbrella with no teams picked yet still shows nothing, as before.
Usage: python3 scripts/patch_v2443_games_04_umbrella_uneven_teams_keeps_a_row.py   (from the repo root)
"""
EDITS = [
 ("  if (!cfg.teamA || !cfg.teamB || cfg.teamA.length !== 2 || cfg.teamB.length !== 2) return null;",
  "  if (!cfg.teamA || !cfg.teamB || (cfg.teamA.length === 0 && cfg.teamB.length === 0)) return null;\n"
  "  if (cfg.teamA.length !== 2 || cfg.teamB.length !== 2) return _bgDropBet('umbrella', 'uneven teams \u2014 a player was probably removed mid-round');   // v2443: was a bare return null, so Umbrella vanished with no \"game dropped\" row (High & Low got this in v2002)",
  "umbrella uneven teams"),
]
MARK = "// v2443: was a bare return null, so Umbrella vanished"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
