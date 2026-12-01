#!/usr/bin/env python3
"""v2132 (Tyler, 12/1: "keeps saying banker needs default value per player but I don't have an option to add it").

Cause: on a tournament's Configure Day the v1580 rule hides every main game's units box (the event
fee pays the main games), and Banker's "Default value per player" matched it -- but the v2002 Banker
check still refuses to start without a value. Tyler's call: Banker is a bet between the banker and each
player, so it keeps its units box in events, like Best Ball and Shamble (v1724 / v1768).

Run:  python3 scripts/patch_v2132_banker_units_in_events.py golf-app.html www/index.html
"""
import sys
OLD_VER, NEW_VER = 'v2026.11.2131', 'v2026.11.2132'
OLD = "    if (key === 'team-lowball' || key === 'shamble') return out;"
NEW = ("    if (key === 'team-lowball' || key === 'shamble') return out;\n"
       "    if (key === 'banker') return out;   // v2132 (Tyler): Banker is a bet with the banker -- its units box stays in events (the v2002 check needs it)")
for path in sys.argv[1:]:
    s = open(path, encoding='utf-8').read()
    assert s.count(OLD) == 1, (path, 'anchor')
    s = s.replace(OLD, NEW)
    assert s.count('<!--BGVER=' + OLD_VER + '-->') == 1 and s.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    s = s.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(s)
    print('patched', path)
