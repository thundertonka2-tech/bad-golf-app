#!/usr/bin/env python3
# v2263 (tourney) 13 -- tap targets to 44px on the tournament and league cards.
#  Before: "Make link" (and Open / Share once the link exists) on the tournament card were 36px tall; "Collapse" at the
#  foot of the tournament card and the league card was 36px; the league card's close arrow was 30 x 30.
#  Now: all 44px. The close arrow keeps its 30px look -- its tap area grows outward (negative margins), so nothing on
#  the card moves. It also sits above the header tile's own invisible tap strip now: on v2262 that strip covered the
#  lower two thirds of the arrow, so only its top 12px closed the card and the rest opened the league instead. CSS only.
#   python3 13_tap_targets_44.py golf-app.html www/index.html
import sys
EDITS = [
("  .t2wl.bg-t2x-wl .bg-btn.t2wl-b{min-height:36px;padding:0 12px !important;font-size:13px;border-radius:10px}\n",
 "  .t2wl.bg-t2x-wl .bg-btn.t2wl-b{min-height:36px;padding:0 12px !important;font-size:13px;border-radius:10px}\n"
 "  /* v2263: 44px tap targets -- Make link / Open / Share, and Collapse on the tournament card */\n"
 "  html .t2wl.bg-t2x-wl .bg-btn.t2wl-b,html[data-btnsys=\"on\"] .t2wl.bg-t2x-wl .bg-btn.t2wl-b{min-height:44px !important}\n"
 "  html #t2-list .bg-btn.t2-collapse-row,html[data-btnsys=\"on\"] #t2-list .bg-btn.t2-collapse-row{min-height:44px !important}\n",
 'tourney card'),
("  .bg-lgx .lg-row-collapse{margin-top:10px !important}\n",
 "  .bg-lgx .lg-row-collapse{margin-top:10px !important}\n"
 "  /* v2263: 44px tap targets on the league card -- Collapse, and the close arrow (same 30px look, bigger tap area) */\n"
 "  html .bg-btn.lg-row-collapse,html[data-btnsys=\"on\"] .bg-btn.lg-row-collapse{min-height:44px !important}\n"
 "  .bg-lgx-shut{position:relative;z-index:1;width:44px;height:44px;margin:-11px -11px -7px -7px}   /* above the header button's own invisible 44px strip, which used to swallow taps on the lower half of the arrow */\n",
 'league card'),
]
TAG = '13_tap_targets_44'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
