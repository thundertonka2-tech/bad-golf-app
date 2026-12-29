#!/usr/bin/env python3
"""v2470, part 6 (Tyler 12/29, a finished Saturday): "it said group 2 here. There is no group two in this game". The day was set up as a 3 and a 2, then all five played in Group 1; the empty Group 2 stayed.
Once a day has a round, a group with nobody in it and no round of its own is not shown. Nothing is deleted. Safe to run twice."""
R = [
 ("      const groups = groupsByDay[d.id] || [];\n      for (const g of groups) {\n        const mem = membersByGroup[g.id] || [];\n        const isMine =",
  "      const groups = groupsByDay[d.id] || [], _dayOn = !_agPartial && groups.some(x => x.game_code && (membersByGroup[x.id] || []).length);\n      for (const g of groups) {\n        const mem = membersByGroup[g.id] || [];\n        if (_dayOn && !mem.length && !g.game_code) continue;   // v2470: an empty group left over from setup\n        const isMine ="),
 ("'<h3>Groups</h3>' + gs.map(g => {", "'<h3>Groups</h3>' + gs.filter(g => mem(g).length || !gs.some(z => z.game_code)).map(g => {"),
 # the tourney's own page, Tee times
 ("      const gs = d.groups || []; if (!gs.length) return;", "      const gs = (d.groups || []).filter((g, i, a) => (g.players || []).length || !a.some(z => (z.players || []).length)); if (!gs.length) return;"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'an empty group left over from setup' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:70], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
