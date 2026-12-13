#!/usr/bin/env python3
"""v2263 look 07 -- approved #18 (Tyler 12/12): the tournament Leaderboard tab strip (Tournament / Group 1 / Group 2 ...)
is 44px tall (it was 38, which clipped the tabs' own 44px tap area). Pills are the standard 36px chip height,
centred in the strip. CSS only.
   python3 07_leaderboard_tabs_44.py golf-app.html www/index.html"""
from _common import run
ANCHOR = "html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }"
ADD = """/* v2263 look #18: Leaderboard tab strip 44px tall */
.evlb-tabs { min-height: 44px; box-sizing: border-box; align-items: center; padding-top: 4px !important; padding-bottom: 4px !important; }
html .evlb-tabs .bg-btn.evlb-tab, html[data-btnsys="on"] .evlb-tabs .bg-btn.evlb-tab { height: 36px; min-height: 36px; padding-top: 0 !important; padding-bottom: 0 !important; display: inline-flex; align-items: center; }
"""
run([(ANCHOR, ADD + ANCHOR, 'modal-lock anchor')])
