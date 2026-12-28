#!/usr/bin/env python3
"""v2443 overnight QA (flows) -- patch 03: a typed date like "1/3" in late December means next January, not last January.

The tourney "tell it what to change" box reads dates two ways. "Jan 3" typed on Dec 27 already rolls to next year
(a date more than 30 days in the past with no year typed is taken as next year). "1/3" did not: it became Jan 3 of the
year that is ending, so "day 2 is 1/3" moved the day almost a year into the past. The numbers form now follows the
same rule as the month-name form. A typed year ("1/3/26") is always kept as typed.
Usage: python3 scripts/patch_v2443_flows_03_typed_date_new_year.py   (from the repo root)
"""
EDITS = [
 ("if (m) { let y = m[3] ? Number(m[3]) : now.getFullYear(); if (y < 100) y += 2000; return mk(y, Number(m[1]), Number(m[2])); }",
  "if (m) { let y = m[3] ? Number(m[3]) : now.getFullYear(); if (y < 100) y += 2000; const r0 = mk(y, Number(m[1]), Number(m[2])); if (r0 && !m[3] && new Date(r0) < new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30)) return mk(y + 1, Number(m[1]), Number(m[2])); return r0; }   // v2443: no year typed + long past = next year, same as \"Jan 3\" below",
  "numbers-only date rolls over New Year"),
]
MARK = "// v2443: no year typed + long past = next year"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
