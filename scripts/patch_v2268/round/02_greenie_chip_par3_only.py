#!/usr/bin/env python3
"""v2263 round 02 (decision #5) -- GPS: the Par 3 Greenie chip shows only on par 3s, like the CTP chip.

v2260 (games 03) kept the Greenie chip on the left on every hole. Tyler 12/12: show it only on par 3s. On a par 3 the
chip comes from gpsMyStatuses (side 'left', unchanged). Off a par 3 the game no longer gets a generic chip. The side
rule from v2260 stays in place (a Greenie chip, whenever one is made, is a left chip). Display only.

NOTE for the lead: qa/qa_v2260_greenie_chip_left.js asserted "one Greenie chip on every hole" -- that is the old rule.
tests/qa_v2260_greenie_chip_left.js in this folder is the same test brought in line (par 3: one chip on the left;
other holes: none); copy it over the repo's.

    python3 02_greenie_chip_par3_only.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run

EDITS = [
    ("    if ((k === 'match' || k === 'matchPlay') && (covered.match || covered.matchPlay)) return;\n    const c = bgGpsGenericChip(g, res, k, myId);",
     "    if ((k === 'match' || k === 'matchPlay') && (covered.match || covered.matchPlay)) return;\n"
     "    try { if (k === 'p3greenie' && Number(g.pars && g.pars[(Number(state.currentHole) || 1) - 1]) !== 3) return; } catch (e) {}   // v2263 (Tyler #5): Greenie chip on par 3s only, like CTP\n"
     "    const c = bgGpsGenericChip(g, res, k, myId);",
     'bgGpsSplitChips: no Greenie chip off a par 3'),
]

if __name__ == '__main__':
    run(EDITS)
