#!/usr/bin/env python3
# v2026.11.2099 -- Tyler, 11/28 2:34pm: "I went to add 11's as a tournament game and it was not listed."
# v2079 built the whole-field 11's / Team 11's pool and its "Who plays for the pool" row for Configure Day, but the
# director's tile filter (t2FilterDayConfigGames) only shows games on T2_DAY_MAIN_ALLOW, and neither key was added
# to it -- so the tiles were hidden on every tournament day and the pool could only be reached from a group's games.
import io
OLD_V, NEW_V = 'v2026.11.2098', 'v2026.11.2099'
def patch(path):
    src = io.open(path, encoding='utf-8', newline='').read()
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    old = "'stableford', 'quota', 'stroke', 'ctp', 'match', 'team-lowball', 'shamble', 'banker']);"
    assert src.count(old) == 1, (path, 'allow', src.count(old))
    src = src.replace(old, "'stableford', 'quota', 'stroke', 'ctp', 'match', 'team-lowball', 'shamble', 'banker', 'elevens', 'team-elevens']);   // v2099: + 11's / Team 11's (the v2079 whole-field pool was never on this list)")
    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print('patched', path)
for p in ('golf-app.html', 'www/index.html'):
    patch(p)
