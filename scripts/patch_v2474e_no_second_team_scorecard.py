#!/usr/bin/env python3
"""v2474, part 5 (Tyler 12/29): "we don't need Team Scorecard here when we have the same thing up top by hitting the 11's tab." The Team scorecard fold leaves the game tiles for Team 11's, Team Quota and Team match, wherever the card above has that game's tab. It stays on the Score screen (no card above it) and for shamble, low ball and Combo Score, which have no tab. Run after part 4. Safe to run twice."""
R = [
 ("    let h = '<div class=\"bg-tc' + (open ? ' bg-tc-open' : '') + '\" data-tc=\"'", "    const tk = { teamElevens: 'pt:teamElevens', teamQuota: 'quota', teamMatch: 'match' }[key], dup = !!tk && !bgOldStd() && bgGcList(g).some(x => x.key === tk);   // v2474: the card above has this game's tab\n    let h = '<div class=\"bg-tc' + (open ? ' bg-tc-open' : '') + (dup ? ' bg-tc-dup' : '') + '\" data-tc=\"'"),
 ("  .bg-tc { margin-top: 8px; }", "  .bg-tc { margin-top: 8px; } .bg-tc.bg-tc-dup { display: none; } #score-game-tiles .bg-tc.bg-tc-dup { display: block; }"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'bg-tc-dup' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
