#!/usr/bin/env python3
"""v2126 (Tyler, 12/1: "now look at the rounds tab and make sure it uses the same CSS as the home page as well",
then "Do the same with all tabs").

The Rounds tab gets the v2125 Home type scale: titles 20 / 800 (card titles AND the section headings
between cards: Completed rounds, Tournaments, Completed Tournament / League Rounds), section labels
inside a list (Live & Unfinished, Regular Rounds) 15 / 700, help lines + tile secondary text 13 / 400,
buttons 14 / 600 (the small "Upcoming & live tournaments" one was 12), scheduled-round rows 15 / 700
with 13px detail lines.

Run:  python3 scripts/patch_v2126_rounds_tab_type_scale.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2125', 'v2026.11.2126'

CSS = r"""
  /* v2126: the Rounds tab on the same type scale as Home (v2125) */
  #panel-rounds h2{font-size:20px !important;font-weight:800 !important;line-height:1.2;letter-spacing:-.01em}
  #panel-rounds .card > h2{margin:0 0 10px}
  #panel-rounds .help-text,#panel-rounds .card > p{font-size:13px !important;line-height:1.45;font-weight:400 !important}
  #panel-rounds .rounds-grp-title{font-size:15px !important;font-weight:700 !important}
  #panel-rounds .bg-rt-sub,#panel-rounds .bg-rt-pn{font-size:13px}
  #panel-rounds .card .bg-btn:not(.bg-rt-chip):not(.bg-fh-act):not(.recent-open-btn):not(.home-invite-btn),#panel-rounds > .bg-btn{font-size:14px !important;font-weight:600 !important}
  #panel-rounds #tourney-list [style*="font-weight:600"],#panel-rounds #open-rounds-list [style*="font-weight:600"]{font-size:15px !important;font-weight:700 !important}
  #panel-rounds #tourney-list .small-text,#panel-rounds #open-rounds-list .small-text{font-size:13px !important}
  @media (max-width: 374px){ #panel-rounds h2{font-size:19px !important} }
  /* v2126 (Tyler, 12/1: "Do the same with all tabs"): the same scale on every tab panel. Titles 20 / 800
     (card titles and the headings between cards), help lines 13 / 400, list section labels 15 / 700.
     In-card h3 labels (small uppercase: TEES, PAR PER HOLE ...) are the 12px label tier and stay. */
  .panel h2{font-size:20px !important;font-weight:800 !important;line-height:1.2;letter-spacing:-.01em}
  .panel .help-text,.panel .card > p{font-size:13px !important;line-height:1.45}
  .panel p.help-text,.panel div.help-text,.panel .card > p{font-weight:400 !important}
  .panel .rounds-grp-title{font-size:15px !important;font-weight:700 !important}
  .panel .bg-rt-sub,.panel .bg-rt-pn{font-size:13px}
  @media (max-width: 374px){ .panel h2{font-size:19px !important} }"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    anchor = '  @media (max-width: 374px){ #panel-home .card h2{font-size:19px !important} }'
    assert src.count(anchor) == 1, (path, 'anchor')
    src = src.replace(anchor, anchor + CSS)
    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    # the count wrapped under the four chips: same header as Home instead ("Your rounds" + count, chips below)
    old = '<div id="rounds-filter-bar"><div class="bg-rt-chips" role="group" aria-label="Show rounds">'
    assert src.count(old) == 1, (path, 'bar')
    src = src.replace(old, '<div id="rounds-filter-bar"><div class="bg-rt-fhd"><h2>Your rounds</h2><span class="bg-rt-fcnt" id="rounds-filter-count"></span></div><div class="bg-rt-chips" role="group" aria-label="Show rounds">')
    old = '<span class="bg-rt-fcnt" id="rounds-filter-count"></span></div></div>'
    assert src.count(old) == 1, (path, 'old count')
    src = src.replace(old, '</div></div>')
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
