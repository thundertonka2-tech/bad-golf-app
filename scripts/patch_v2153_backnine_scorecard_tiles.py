#!/usr/bin/env python3
# v2153 (Tyler 12/02: "if that is true why don't I see the score on the card?"). A back-nine-only round stores its
# nine scores, pars and SIs from index 0 (v1275) -- but the tile scorecard model (bgScStandModel) read a back
# nine at indexes 9-17, so it showed holes 10-18 with no par and no scores. Read from 0, LABEL 10-18
# (N.off = 9), and take the classic card's nine total from its 'out' column (a nine-hole classic card only has Out).
import sys
EDITS = [
 ("    M.nines = (n === 9) ? [back ? { lbl: 'IN', from: 9 } : { lbl: 'OUT', from: 0 }] : [{ lbl: 'OUT', from: 0 }, { lbl: 'IN', from: 9 }];",
  "    M.nines = (n === 9) ? [back ? { lbl: 'IN', from: 0, off: 9, ck: 'out' } : { lbl: 'OUT', from: 0 }] : [{ lbl: 'OUT', from: 0 }, { lbl: 'IN', from: 9 }];   // v2153: a back nine is stored from 0; shown 10-18", 1),
 ("  const e = cells[N.lbl === 'OUT' ? 'out' : 'in'];", "  const e = cells[N.ck || (N.lbl === 'OUT' ? 'out' : 'in')];", 1),
 ("        const ek = N.lbl === 'OUT' ? 'out' : 'in';", "        const ek = N.ck || (N.lbl === 'OUT' ? 'out' : 'in');", 1),
 ("hn += '<span class=\"bg-ss-hn\">' + (i + 1) + '</span>';", "hn += '<span class=\"bg-ss-hn\">' + (i + 1 + (N.off || 0)) + '</span>';", 2),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw, c in EDITS:
        assert s.count(o) == c, (p, o[:50], s.count(o)); s = s.replace(o, nw)
    s = s.replace('<!--BGVER=v2026.11.2152-->', '<!--BGVER=v2026.11.2153-->').replace("const BG_BUILD = 'v2026.11.2152';", "const BG_BUILD = 'v2026.11.2153';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
