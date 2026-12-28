#!/usr/bin/env python3
"""v2446 (rules) -- patch 01: a game that needs more players is GREYED OUT with its reason in game setup, not hidden.

Tyler, 12/28. The setup code already greys the tile and writes "Needs 4+ players -- there are 2." on it (v1092), but an older
style rule on the same tile (`.game-toggle.locked-players { display: none !important }`) hid it. That one style line goes; the
tile keeps the look of every other greyed game (half strength, not tappable, reason in red under the name).
No new wording. Style only: the app <script> is untouched.
Usage: python3 scripts/patch_v2446_rules_01_too_few_players_greyed.py   (from the repo root)
"""
EDITS = [
 ("""    display: none !important;
    opacity: 0.35;
    pointer-events: none;
    user-select: none;
  }
  #team-game-note {""",
  """    /* v2446: greyed with its reason, not hidden (Tyler 12/28) -- same strength as every other greyed game */
    opacity: 0.5;
    pointer-events: none;
    user-select: none;
  }
  #team-game-note {""",
  "locked-players no longer hidden"),
]
MARK = "/* v2446: greyed with its reason, not hidden (Tyler 12/28)"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
