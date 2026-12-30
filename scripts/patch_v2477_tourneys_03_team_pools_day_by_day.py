#!/usr/bin/env python3
"""v2477 tourneys 03. On a tourney of more than one day, Team Quota, Best Ball, Shamble and Scramble team pools went back to 0 in everybody's total as soon as the next day teed off, and came back when it finished, while the Day tile
still showed them. They now count from the moment their own day is done, like Quota, Stableford, Skins and Closest to the Pin (v2008). A finished tourney's units do not change."""
R = [("    if (field%s && field%s.money && field%s.complete) {" % (k, k, k), "    if (field%s && field%s.money) {   // v2477: each finished day counts at once, like Quota (v2008)" % (k, k)) for k in ('Scram', 'BB', 'SH', 'TQ4')]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'v2477: each finished day counts at once' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
