#!/usr/bin/env python3
"""v2260 mobile 08 -- Score screen in a tournament round: the "Cross bet with other groups" link in the banner was a
bare line of text, 36px tall to the finger (less where it wraps). Touch devices get a 44px-tall tap strip. Nothing moves."""
from _common import run, css
BLOCK = '''/* v2260 mobile QA: 44px tap strip on the tournament "Cross bet with other groups" link (touch only) */
@media (pointer: coarse) {
  .bg-xbet-add { display: inline-block; position: relative; }
  .bg-xbet-add::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 100%; min-height: 44px; transform: translateY(-50%); }
}
'''
old, new = css(BLOCK)
run([(old, new, 'css anchor (cross bet link)')])
