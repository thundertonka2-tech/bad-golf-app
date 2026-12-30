#!/usr/bin/env python3
"""v2477 tourneys 12. Removing a day moves the later days down by one, but only their course, games, handicap rule, matchups and tracking moved. The match type, its handicaps switch, 9 or 18 holes, shotgun start,
cross games, a canceled day, bracket matches and the long drive stayed under the old number, so they landed on the wrong day or were lost. All of them move now."""
R = [("      if (s.dayTracking) s.dayTracking = renum(s.dayTracking);\n    });\n",
"""      if (s.dayTracking) s.dayTracking = renum(s.dayTracking);
      // v2477: the rest of what is kept by day number
      ['dayMatchType', 'dayMatchHcp', 'dayHoles', 'shotgun', 'crossBets', 'canceledDays', 'bracketDays', 'longDriveDay', 'longDriveDayF'].forEach(k => { const o = s[k]; if (!o || typeof o !== 'object' || Array.isArray(o)) return; const keep = {}; Object.keys(o).forEach(x => { if (!/^\\d+$/.test(x)) keep[x] = o[x]; }); s[k] = Object.assign(keep, renum(o)); });
    });
""")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'v2477: the rest of what is kept by day number' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
