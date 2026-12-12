#!/usr/bin/env python3
"""v2263 round 10 (decision #15) -- round-setup switch rows are 44px tall.

On the round-setup screen the tick / switch rows were short to the finger: the Putts / GIRs / Fairways / Penalties /
Sand saves / Mulligans chips 34px, Private round 32px, No handicaps and "Skins: natural birdies..." 40px, "No strokes
given on par 3s" 24px, and the tick rows inside a game's options (Allow Huckles and friends) 24px. Each of those rows
is now at least 44px tall with its text centred on the row. CSS only; a new small rule, no shared rule edited.

    python3 10_setup_switch_rows_44.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run, css

CSS = """  /* v2263 (Tyler #15): round-setup switch rows -- 44px tall, the whole row is the target */
  #panel-setup label.track-row,
  #setup-hcp-block > label, #natural-boost-row > label, #hcp-rules-detail > label, #setup-unitcap-block label,
  #panel-setup #nassau-instances label, #panel-setup .game-options > label { min-height: 44px; box-sizing: border-box; align-items: center; }
"""

EDITS = [css(CSS)]

if __name__ == '__main__':
    run(EDITS)
