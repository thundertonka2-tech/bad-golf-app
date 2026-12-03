#!/usr/bin/env python3
"""v2182 Tyler 12/03 (extras #1): the Score screen's "Tournament" text block
   (Tournament / Quota (whole field): -6 vs quota · #6 of 9 · Pool 180 · −20 / Full standings & awards)
   is gone. The game tiles below it (field pool tiles, cross-bet tiles, group bets) already show every line it
   printed, and "View leaderboard" at the foot of the screen opens the same Event Leaderboard. Same switch as the
   v2112 status boxes: window._bgStatusBanners = true brings the block back (old tests).
   It was the only caller of t2InjectTourneySummaryLink left (Board and Round summary dropped it in v840/v846).
Usage: python3 01_score_no_tournament_block.py <repo root>"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("  try { if (g && g.t2 && g.t2.tournamentId && typeof t2InjectTourneySummaryLink === 'function') t2InjectTourneySummaryLink(g, banners); } catch (e) {}\n}",
  "  // v2182 Tyler 12/03: the Score screen's \"Tournament\" text block (Quota (whole field) ... Pool ... units) is gone -- the\n"
  "  // game tiles below show it and View leaderboard opens the same board. _bgStatusBanners (v2112) still brings it back.\n"
  "  try { if (_stat && g && g.t2 && g.t2.tournamentId && typeof t2InjectTourneySummaryLink === 'function') t2InjectTourneySummaryLink(g, banners); } catch (e) {}\n}"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
