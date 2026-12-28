#!/usr/bin/env python3
"""v2443 overnight QA (games) -- patch 05: Wolf with fewer than 3 players left shows "game dropped", it no longer just vanishes.

Rule (v2009 cross audit RL F7 / DECISIONS): a game that cannot settle never vanishes, the Board keeps a "game dropped" row
with the reason. Banker (the other 3+ game) does this; Wolf still had a bare `return null`, so a threesome's Wolf game
disappeared from the Board when a player was removed. Same shape as Banker's line.
One new sentence, "Wolf needs 3 or more players", with es / ko / ja / zh added to scripts/i18n/source_app.json (the i18n
build picks it up; until it is rebuilt the sentence shows in English, which guard_i18n allows and lists).
Usage: python3 scripts/patch_v2443_games_05_wolf_too_few_players_keeps_a_row.py   (from the repo root)
"""
EDITS = [
 ("  if (participants.length < 3) return null;",
  "  if (participants.length < 3) { if (participants.length) _bgDropBet('wolf', 'Wolf needs 3 or more players'); return null; }   // v2443: never vanish (same as Banker)",
  "wolf too few players"),
]
MARK = "// v2443: never vanish (same as Banker)"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
# the translations, beside Banker's
p = 'scripts/i18n/source_app.json'; s = open(p, encoding='utf-8').read()
if '"Wolf needs 3 or more players"' in s:
    print('already applied:', p)
else:
    old = ' "Banker needs a default value per player": {\n'
    assert s.count(old) == 1, (p, s.count(old))
    new = (' "Wolf needs 3 or more players": {\n'
           '  "es": "Lobo necesita 3 o m\u00e1s jugadores",\n'
           '  "ko": "\uc6b8\ud504\ub294 3\uba85 \uc774\uc0c1\uc774 \ud544\uc694\ud574\uc694",\n'
           '  "ja": "\u30a6\u30eb\u30d5\u306f3\u4eba\u4ee5\u4e0a\u304c\u5fc5\u8981\u3067\u3059",\n'
           '  "zh": "\u72fc\u9700\u8981 3 \u540d\u6216\u4ee5\u4e0a\u7403\u5458"\n'
           ' },\n')
    open(p, 'w', encoding='utf-8').write(s.replace(old, new + old))
    print('patched', p)
