#!/usr/bin/env python3
"""v2477 checker 01. tourneys_02 took a cross game in Quota out of the whole-field tabs, so that the event page does not call the day "Quota". The tab also went from the round's own card (Score screen and Board),
where nothing else shows those points hole by hole. It now steps aside only where the leaderboard's own "Cross quota" tab is there, as Matches does, and the event page skips it itself. Safe to run twice."""
R = [
 ("xm = (extra || []).some(x => x.key === 'x:matches');", "xm = (extra || []).some(x => x.key === 'x:matches'), xq = (extra || []).some(x => x.key === 'x:quota');"),
 ("|| (x.key === 'quota' && x.m && x.m.xOnly)) return;   /* v2477: a cross game in Quota has its own tab */", "|| (xq && x.key === 'quota' && x.m && x.m.xOnly)) return;   /* v2477: a cross game in Quota has its own tab on the leaderboard */"),
 ("const X = bgGcTabs(g, rows).find(x => x.kind === 'quota'),", "const X = bgGcTabs(g, rows).find(x => x.kind === 'quota' && !(x.m && x.m.xOnly)),"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "xq = (extra || [])" in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
