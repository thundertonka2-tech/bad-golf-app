#!/usr/bin/env python3
"""v2477 (admin only): the dashboard's Custom range showed the day after the one picked in its second box (it wrote the end of the day in London time), so each Apply moved the range on by a day.
Safe to run twice."""
R = [("    const fv = _dashFrom ? new Date(_dashFrom).toISOString().slice(0, 10) : '';\n    const tv = _dashTo ? new Date(_dashTo).toISOString().slice(0, 10) : '';\n",
      "    const _ld = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };   // v2477: the phone's own day\n    const fv = _dashFrom ? _ld(_dashFrom) : '';\n    const tv = _dashTo ? _ld(_dashTo) : '';\n")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'const fv = _dashFrom ? _ld(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
