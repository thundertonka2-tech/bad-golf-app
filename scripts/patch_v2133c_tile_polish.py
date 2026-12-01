#!/usr/bin/env python3
"""v2133 part 3: polish after the screenshots.
- .bg-rt-gn.sm lost to a later two-class rule, so the tee time / Pending printed at full size.
- Game History "Pending" read "Gross" underneath (empty bigLabel fell back) -> "Units", muted.
- Standings tile sub line was three facts too long for a phone -> "Gross 101 (+30) · Finished".
"""
import sys
EDITS = [
("""  .bg-rt-gn.sm{font-size:24px}""",
 """  .bg-rt .bg-rt-gn.sm, .bg-rt-gn.sm{font-size:22px !important}
  .bg-rt .bg-rt-gn.pend{font-size:17px !important;color:var(--bg-text-muted) !important}""", "sm css"),
("""gross: r.pending ? 'Pending' : fmtRow(r), bigLabel: r.pending ? '' : 'Units', bigCls: r.pending ? 'sm' : (_w > 0 ? 'pos' : (_w < 0 ? 'neg' : '')),""",
 """gross: r.pending ? 'Pending' : fmtRow(r), bigLabel: 'Units', bigCls: r.pending ? 'pend' : (_w > 0 ? 'pos' : (_w < 0 ? 'neg' : '')),""", "pending"),
("""          : ((r.toPar != null ? 'Gross ' + _evFmtTp(r.toPar) : '') + (r.gross != null ? ' \\u00b7 ' + r.gross : '') + (r.net != null ? ' \\u00b7 Net ' + r.net : '') + ' \\u00b7 ' + (r.fin ? 'Finished' : 'Thru ' + r.thru));""",
 """          : ((r.gross != null ? 'Gross ' + r.gross + (r.toPar != null ? ' (' + _evFmtTp(r.toPar) + ')' : '') : '') + ' \\u00b7 ' + (r.fin ? 'Finished' : 'Thru ' + r.thru));""", "sub"),
]
for path in sys.argv[1:]:
    s = open(path, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{path}: {name}: {s.count(o)}"
        s = s.replace(o, n)
    open(path, 'w', encoding='utf-8').write(s); print('patched', path)
