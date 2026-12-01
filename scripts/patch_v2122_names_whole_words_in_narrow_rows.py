#!/usr/bin/env python3
# v2122 (Tyler 11/30 17:58, two iPhone/TestFlight screenshots, results sheet): "See how the name are not lining up right
# on mobile." Tournament total showed "Britt / Hoglan / d"; Putts & greens showed names one syllable per line.
# His phone is 320 points wide and the sheet leaves these rows ~235px. The name was whatever was left after the
# number / stat boxes, and it was allowed to break inside a word.
#  - Tournament total, Final standings, each-group rows: sized by their own width (container queries) - smaller circle,
#    place and amount in a narrow row - so the name has room; a name only ever wraps between words.
#  - Putts & greens: the two stat boxes are one group; when the row is too narrow for name + boxes they drop to a second
#    line under the name instead of crushing it.
#  - Player tiles: one more step for rows narrower than 250px.
import sys
OLD_V, NEW_V = 'v2026.11.2121', 'v2026.11.2122'
CSS = ("  /* v2122: names wrap between words only; these rows size by their own width */\n"
 "  .bg-et-list, .bg-fs-list, .bg-stt-list, .bg-et-grp { container-type: inline-size; }\n"
 "  .bg-et-nm, .bg-stt-nm, .bg-fs-row .bg-fs-main strong, .bg-pot-tile .bg-pot-wn, .settle-row .bg-st-nm { overflow-wrap: normal; word-break: normal; hyphens: none; }\n"
 "  .bg-et-nm, .bg-fs-row .bg-fs-main { min-width: min-content; }\n"
 "  .bg-stt-row { flex-wrap: wrap; row-gap: 8px; }\n"
 "  .bg-stt-nm { flex: 1 1 7em; min-width: min-content; }\n"
 "  .bg-stt-boxes { display: flex; gap: 8px; flex: 0 0 auto; margin-left: auto; }\n"
 "  @container (max-width: 300px) {\n"
 "    .bg-et-row, .bg-fs-row { gap: 8px; padding-left: 10px; padding-right: 10px; }\n"
 "    .bg-et-pos { flex-basis: 18px; font-size: 14px; }\n"
 "    .bg-et-row .bg-gt-av, .bg-fs-row .bg-gt-av { width: 30px; height: 30px; font-size: 12px; }\n"
 "    .bg-et-nm, .bg-fs-row .bg-fs-main strong { font-size: 15px; }\n"
 "    .bg-et-amt, .bg-fs-row .bg-fs-amt { font-size: 20px; }\n"
 "    .bg-stt-row { gap: 8px; padding-left: 10px; padding-right: 10px; } .bg-stt-nm { font-size: 15px; }\n"
 "  }\n"
 "  @container (max-width: 250px) {\n"
 "    .bg-et-row, .bg-fs-row { gap: 6px; }\n"
 "    .bg-et-row .bg-gt-av, .bg-fs-row .bg-gt-av { width: 28px; height: 28px; font-size: 11px; }\n"
 "    .bg-et-nm, .bg-fs-row .bg-fs-main strong { font-size: 14.5px; }\n"
 "    .bg-et-amt, .bg-fs-row .bg-fs-amt { font-size: 20px; }\n"
 "  }\n"
 "  @container bgss (max-width: 250px) {\n"
 "    :is(#bg-sc-stand, #gps-sc-tiles, #board-sc-tiles, #rb-sc-tiles, #summary-sc-tiles) .bg-ss-row { column-gap: 5px; padding-left: 6px; padding-right: 6px; }\n"
 "    .bg-ss-rank { min-width: 14px; font-size: 13px; }\n"
 "    .bg-ss-meta { font-size: 12.5px; gap: 4px 6px; } .bg-ss-hcp { font-size: 12.5px; padding: 2px 7px; }\n"
 "    .bg-ss-nine { padding-left: 2px; padding-right: 2px; }\n"
 "    .bg-ss-line { grid-template-columns: 25px repeat(9, minmax(0, 1fr)) minmax(0, 2fr); }\n"
 "    .bg-ss-lab { font-size: 9px; }\n"
 "    .bg-ss-hn, .bg-ss-pr { font-size: 11.5px; } .bg-ss-hc { font-size: 10px; }\n"
 "    .bg-ss-mark { width: 18px; height: 18px; font-size: 12.5px; border-width: 1.5px; } .bg-ss-mark.bg-ss-2d { font-size: 10px; }\n"
 "    .bg-ss-sum { font-size: 14px; } .bg-ss-net { font-size: 9px; }\n"
 "    .bg-ss-total { padding-left: 8px; padding-right: 8px; gap: 4px 10px; font-size: 14px; } .bg-ss-total b { font-size: 18px; }\n"
 "  }\n")
def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)
    rep('css', "  .bg-gt-backmap-wrap { margin-top: 12px; }\n", CSS + "  .bg-gt-backmap-wrap { margin-top: 12px; }\n")
    rep('stt-open', """'<div class="bg-stt-nm">' + escapeHtml(r.name) + '</div>' +\n        (anyP ? '<div class="bg-stt-box"><span>Putts</span>""", """'<div class="bg-stt-nm">' + escapeHtml(r.name) + '</div><div class="bg-stt-boxes">' +\n        (anyP ? '<div class="bg-stt-box"><span>Putts</span>""")
    rep('stt-close', """(r.girs + '<small> of ' + r.girHoles + '</small>') : '\\u2014') + '</b></div>' : '') +\n        '</div>';\n""", """(r.girs + '<small> of ' + r.girHoles + '</small>') : '\\u2014') + '</b></div>' : '') +\n        '</div></div>';\n""")
    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)
for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
