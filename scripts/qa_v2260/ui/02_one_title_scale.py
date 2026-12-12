#!/usr/bin/env python3
"""v2260 UI consistency 02 -- one title scale (Tyler 12/1: "Titles 20 / 800 ... section + tile title 15 / 700").
Measured outliers moved to the majority with ONE shared block:
  - .bg-sec card titles (League screens, Round setup: "Matches", "Standings", "Course", "Players"...) were 19 / 500
    beside 20 / 800 h2 titles in the same panel                                              -> 20 / 800
  - Score screen "Games" / "Scorecard" were unstyled h3 (18.72 / 700); the same headings on Board are 20 / 800 -> 20 / 800
  - Event leaderboard "Cup standings" / "Who pays who" / "Units by day" were unstyled h3 (18.72) beside the 15 / 700
    "Unit totals" / "Full scorecard" in the same sheet                                       -> 15 / 700
  - Sheet titles: 41 sheets are 17 / 700; 15 were 18, 19, 20 or 21 px (inline sizes)          -> 17 / 700
CSS only. No markup, no behaviour.
   python3 02_one_title_scale.py golf-app.html www/index.html"""
import sys
ANCHOR = ".panel h2{font-size:20px !important;font-weight:800 !important;line-height:1.2;letter-spacing:-.01em}"
ADD = ANCHOR + """
  /* v2260 UI consistency: the stragglers on the same scale (see qa_v2260_ui_consistency.js) */
  .panel .bg-sec{font-size:20px;font-weight:800;line-height:1.2;color:var(--bg-text)}
  @media (max-width: 374px){ .panel .bg-sec{font-size:19px} }
  #score-games-section > h3,#score-tab-scorecard-section > h3{font-size:20px;font-weight:800;line-height:1.2;letter-spacing:-.01em}
  #evlb-body > h3{font-size:15px;font-weight:700}
  .modal-overlay .modal h2[style*="font-size:18px"],.modal-overlay .modal h2[style*="font-size:19px"],#t2-carts-modal .modal h2.t2c-h,.modal-overlay .modal h2.bg-info-modal-title{font-size:17px !important;font-weight:700 !important}"""
for p in sys.argv[1:]:
    src = open(p, encoding='utf-8').read()
    for old, new, name in [(ANCHOR, ADD, 'panel h2 rule')]:
        assert src.count(old) == 1, name + ' (' + p + '): ' + str(src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', p)
