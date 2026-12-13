#!/usr/bin/env python3
"""v2263 look 01 -- approved #19 + #20 (Tyler 12/12).
  #19 Profile titles match the other tabs: card titles and the fold-open rows ("Account", "Appearance", "Language",
      "Additional settings", "Push notifications" ...) were 17px bold; every other tab is 20px extra-bold (19px on
      phones under 375px like the other tabs; 18px under 360px so the longest row stays on one line).
  #20 Stats card titles ("Compare to a friend", "Accuracy Trends", "Scoring Mix", "How You Stack Up", "Hole-by-Hole")
      were the small grey CAPITALS label; they are bold card titles now, like Home / Rounds. The Friends tab's twin
      "Compare to a friend" card follows. Small-capital labels INSIDE a card (TEES, PER-GAME BREAKDOWN ...) stay.
Also the last one-off title sizes from the inventory: the More sheet, "Request a new course", the round-details and
"Fix the card" bottom sheets are 17 / 700 dark blue like every other sheet title; the "Bad Golf Badges" card title on
Friends is 20 / 800 like every other card title.
CSS only, one new block; no markup, no wording, no shared rule edited.
   python3 01_titles_profile_stats.py golf-app.html www/index.html"""
from _common import run
ANCHOR = "html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }"
ADD = """/* v2263 look #19: Profile titles on the same scale as every other tab (20 / 800; 19 under 375px) */
#panel-profile > .card > h2, #panel-profile > .card > h3, #panel-profile > details.card > summary, #panel-profile .bg-prof-h { font-size: 20px !important; font-weight: 800 !important; line-height: 1.2 !important; letter-spacing: -.01em !important; }
@media (max-width: 374px) { #panel-profile > .card > h2, #panel-profile > .card > h3, #panel-profile > details.card > summary, #panel-profile .bg-prof-h { font-size: 19px !important; } }
@media (max-width: 359px) { #panel-profile > .card > h2, #panel-profile > .card > h3, #panel-profile > details.card > summary, #panel-profile .bg-prof-h { font-size: 18px !important; } }   /* one size for all of them; the longest row stays on one line at 320px */
/* v2263 look #20: Stats card titles are bold titles, not the small CAPITALS label */
#panel-stats .card > h3:first-child, #panel-stats .card > .bg-mix-hd h3, #panel-stats .card > .bg-hbh-hd h3, #crew-compare-card > h3:first-child { font-size: 20px; font-weight: 800; line-height: 1.2; letter-spacing: -.01em; text-transform: none; color: var(--bg-text); }
@media (max-width: 374px) { #panel-stats .card > h3:first-child, #panel-stats .card > .bg-mix-hd h3, #panel-stats .card > .bg-hbh-hd h3, #crew-compare-card > h3:first-child { font-size: 19px; } }
/* v2263 look: the title sizes the inventory still listed as one-offs */
.bnav-sheet h4, #course-req-ov .bg-ttl-x, .bg-rd-title, .bg-si-title { font-size: 17px !important; font-weight: 700 !important; color: var(--bg-brand-dark); }
.bdg-title { font-size: 20px; font-weight: 800; line-height: 1.2; letter-spacing: -.01em; }
@media (max-width: 374px) { .bdg-title { font-size: 19px; } }
"""
run([(ANCHOR, ADD + ANCHOR, 'modal-lock anchor')])
