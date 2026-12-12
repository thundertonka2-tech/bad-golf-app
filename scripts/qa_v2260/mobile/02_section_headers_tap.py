#!/usr/bin/env python3
"""v2260 mobile 02 -- fold-open section headers (Profile: Additional settings / Push notifications / My clubs / My shots,
Stats: Handicap history / Score Differential Chart / Handicap Rounds, Score: How Banker works, Setup: What do these
track?, Enter a past round: Optional putts / fairways / greens, Tournament leaderboard: Event total / Day 1) were only 18-26px tall to the finger. Touch devices now get a 44px-tall tap strip on the header. Nothing moves:
it is an invisible ::before behind the header's own content (so anything already inside a header still gets its taps)."""
from _common import run, css
BLOCK = '''/* v2260 mobile QA: 44px tap strip on fold-open section headers (touch only; invisible, no layout change) */
@media (pointer: coarse) {
  details.card > summary, details.bg-bk-help > summary, details.help-collapse > summary, #past-round-modal details > summary, #evlb-body details > summary { position: relative; isolation: isolate; }
  details.card > summary::before, details.bg-bk-help > summary::before, details.help-collapse > summary::before, #past-round-modal details > summary::before, #evlb-body details > summary::before {
    content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 44px; transform: translateY(-50%); z-index: -1; }
  /* Stats > Handicap history has its 20 rounds / 1 year / All time chips 4-9px under the header: grow the strip upward there */
  details#stats-hcphist-card > summary::before { top: auto; bottom: -3px; transform: none; }
}
'''
old, new = css(BLOCK)
run([(old, new, 'css anchor (section headers)')])
