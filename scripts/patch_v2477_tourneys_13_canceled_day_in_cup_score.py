#!/usr/bin/env python3
"""v2477 tourneys 13. A canceled day's matches still counted in a two-team tourney's score inside the app (tourney card, cup screens, records), while the event page left them out and the cancel sheet says "Nothing from this day counts in the tourney". The app leaves them out now too."""
R = [("  const storedByGroup = {};\n  (storedMatches || []).forEach(m => { if (m && m.group_id) storedByGroup[m.group_id] = m; });\n  const wdSet = t2WithdrawnSet(t);\n",
"  days = (days || []).filter(d => !(d && bgT2DayOff(t && t.settings, d.day_number)));   // v2477: a canceled day does not count (the event page already left it out)\n  const storedByGroup = {};\n  (storedMatches || []).forEach(m => { if (m && m.group_id) storedByGroup[m.group_id] = m; });\n  const wdSet = t2WithdrawnSet(t);\n")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'v2477: a canceled day does not count' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
