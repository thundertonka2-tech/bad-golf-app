#!/usr/bin/env python3
"""v2477 tourneys 10. Group stats page setup: Par 3 Greenie was not in the list of games to count (it looked for it under Closest to the Pin), so it could not be left out."""
R = [("on(g.ctp, g.ctp && g.ctp.greenie ? 'Par 3 Greenie' : 'Closest to Pin');", "on(g.p3greenie || (g.ctp && g.ctp.greenie), 'Par 3 Greenie'); on(g.ctp && !_gr, 'Closest to Pin');   /* v2477: named as the units are saved */"),
 ("    Object.keys(s.dayGames || {}).forEach(d => { const g = s.dayGames[d] || {}; on(g.p3greenie", "    const _gr = Object.keys(s.dayGames || {}).some(d => { const g = s.dayGames[d] || {}; return g.p3greenie || (g.ctp && g.ctp.greenie); });\n    Object.keys(s.dayGames || {}).forEach(d => { const g = s.dayGames[d] || {}; on(g.p3greenie")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'v2477: named as the units are saved' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
