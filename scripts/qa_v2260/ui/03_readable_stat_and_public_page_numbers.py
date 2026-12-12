#!/usr/bin/env python3
"""v2260 UI consistency 03 -- numbers that were too faint to read, moved onto the app's own colour tokens.
  - Stats > Scoring mix: the small "4%" under each tile was written in the bar's fill colour (#22c55e on white =
    2.3:1, pink 2.7:1, blue 3.7:1). The tile's coloured top stripe already carries the colour; the % now uses the
    same muted ink as the tile's label (7:1 light, and readable in dark).
  - Public round / event page: units won / lost used hard-coded #1f9d55 / #e5484d (3.5:1 and 3.9:1 on white, and
    not the app's units green / red). Now var(--money-pos) / var(--money-neg), the same tokens as every units figure.
CSS only.
   python3 03_readable_stat_and_public_page_numbers.py golf-app.html www/index.html"""
import sys
EDITS = [
 (".bg-mix-t em{font-style:normal;font-size:12px;font-weight:700;color:var(--c)}",
  ".bg-mix-t em{font-style:normal;font-size:12px;font-weight:700;color:var(--bg-text-muted)}", 'scoring mix percent'),
 ("#bgevp .evp-urow .v.pos{color:#1f9d55}#bgevp .evp-urow .v.neg{color:#e5484d}",
  "#bgevp .evp-urow .v.pos{color:var(--money-pos,#177a31)}#bgevp .evp-urow .v.neg{color:var(--money-neg,#c0392b)}", 'public page units colours'),
]
for p in sys.argv[1:]:
    src = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + p + '): ' + str(src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', p, len(EDITS), 'edits')
