#!/usr/bin/env python3
"""v2263 round 11 -- 44px tap targets: Home "Join round" and "Show all rounds", and the round-setup reorder arrows.

  * Home: "Join round" / "Resume scoring" on the live tile and "Show all N rounds" under the list were 36px tall.
    They are now 44px tall.
  * Round setup: the two reorder arrows beside each player's handicap were 34 x 32. The arrows stay exactly where
    and how they are (Tyler wants them); each gets an invisible 44 x 44 tap area. The areas are cut so the two
    arrows never share a pixel and neither reaches the handicap box or Remove.
CSS only; new small rules, no shared rule edited.

    python3 11_tap_targets_home_join_and_reorder.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run, css

CSS = """  /* v2263: 44px tap targets -- Home Join round / Show all rounds, round-setup reorder arrows (arrows unchanged, invisible pad) */
  html .bg-btn.home-invite-btn, html[data-btnsys="on"] .bg-btn.home-invite-btn,
  html #home-rounds-showmore, html[data-btnsys="on"] #home-rounds-showmore { min-height: 44px; }
  #setup-card-players .player-row .reorder-btn { position: relative; }
  #setup-card-players .player-row .reorder-btn::after { content: ''; position: absolute; top: -6px; bottom: -6px; left: -5px; right: -5px; }
  #setup-card-players .player-row .reorder-btn.reorder-up::after { left: -7px; right: -3px; }
  #setup-card-players .player-row .reorder-btn.reorder-down::after { left: -3px; right: -7px; }
"""

EDITS = [css(CSS)]

if __name__ == '__main__':
    run(EDITS)
