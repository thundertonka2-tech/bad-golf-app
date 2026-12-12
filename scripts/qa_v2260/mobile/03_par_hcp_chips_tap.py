#!/usr/bin/env python3
"""v2260 mobile 03 -- Score screen: the "Par 3 (pencil)" and "SI 18 (pencil)" chips under the hole number were 24px tall
to the finger. Touch devices get a 44px-tall tap strip (invisible, nothing moves). Read-only chips are untouched."""
from _common import run, css
BLOCK = '''/* v2260 mobile QA: 44px tap strip on the Par / hole-handicap fix chips (touch only) */
@media (pointer: coarse) {
  .bg-si-chip:not(.bg-si-ro) { position: relative; }
  .bg-si-chip:not(.bg-si-ro)::after { content: ""; position: absolute; left: -3px; right: -3px; top: 50%; height: 44px; transform: translateY(-50%); }
}
'''
old, new = css(BLOCK)
run([(old, new, 'css anchor (par / SI chips)')])
