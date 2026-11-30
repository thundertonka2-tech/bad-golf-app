#!/usr/bin/env python3
# v2121 (Tyler 11/30 13:30, two iPhone screenshots of the Tournaments results sheet):
#   "The first screen shot we need the names to read clearly it is wrapping them incorrectly."   (Hunte/r, Micha/el)
#   "The second screen shot if they get a bogey on hole 9 or 18 the text is coverd by the border." (OUT / IN total)
# The sheet gives the player tiles less room than the phone is wide (about 260-290px), and the tiles only ever sized
# themselves by the SCREEN width. They now size by their own width (container queries): circle, name, score, the hole
# boxes and the nine's total scale down together, the total gets a wider column, and a name is never broken inside a
# word (one line; a name too long for even that ends in an ellipsis).
import sys
OLD_V, NEW_V = 'v2026.11.2120', 'v2026.11.2121'
H = ':is(#bg-sc-stand, #gps-sc-tiles, #board-sc-tiles, #rb-sc-tiles, #summary-sc-tiles)'
CSS = ("  /* v2121: the tiles size by THEIR width, not the screen's */\n"
 "  " + H + " { container-type: inline-size; container-name: bgss; }\n"
 "  .bg-ss-name { overflow-wrap: normal; word-break: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }\n"
 "  .bg-ss-team .bg-ss-name { white-space: normal; overflow: visible; text-overflow: clip; }\n"
 "  .bg-ss-sum { min-width: 0; }\n"
 "  @container bgss (max-width: 345px) {\n"
 "    " + H + " .bg-ss-row { column-gap: 6px; padding-left: 8px; padding-right: 8px; }\n"
 "    .bg-ss-rank { min-width: 18px; font-size: 14px; }\n"
 "    .bg-ss-av { width: clamp(32px, 13cqi, 42px); height: clamp(32px, 13cqi, 42px); font-size: 14px; }\n"
 "    .bg-ss-name { font-size: clamp(14px, 6.2cqi, 19px); }\n"
 "    .bg-ss-big { font-size: clamp(19px, 8.4cqi, 26px); }\n"
 "    .bg-ss-meta { font-size: 13.5px; } .bg-ss-hcp { font-size: 13.5px; padding: 2px 8px; }\n"
 "    .bg-ss-nine { padding-left: 4px; padding-right: 4px; }\n"
 "    .bg-ss-line { grid-template-columns: 30px repeat(9, minmax(0, 1fr)) minmax(0, 2fr); }\n"
 "    .bg-ss-lab { font-size: 10.5px; }\n"
 "    .bg-ss-hn, .bg-ss-pr { font-size: 13.5px; } .bg-ss-hc { font-size: 12px; letter-spacing: -0.3px; }\n"
 "    .bg-ss-mark { width: 22px; height: 22px; font-size: 15px; border-radius: 5px; } .bg-ss-mark.bg-ss-2d { font-size: 12px; }\n"
 "    .bg-ss-mark.bg-ss-k { width: 16px; height: 16px; }\n"
 "    .bg-ss-sum { font-size: 16px; } .bg-ss-net { font-size: 10px; }\n"
 "    .bg-ss-gv { font-size: 11.5px; } .bg-ss-gv.bg-ss-gsum { font-size: 12.5px; }\n"
 "  }\n"
 "  @container bgss (max-width: 275px) {\n"
 "    .bg-ss-line { grid-template-columns: 27px repeat(9, minmax(0, 1fr)) minmax(0, 2fr); }\n"
 "    .bg-ss-lab { font-size: 9.5px; }\n"
 "    .bg-ss-hn, .bg-ss-pr { font-size: 12.5px; } .bg-ss-hc { font-size: 11px; }\n"
 "    .bg-ss-mark { width: 20px; height: 20px; font-size: 14px; } .bg-ss-mark.bg-ss-2d { font-size: 11px; }\n"
 "    .bg-ss-sum { font-size: 15px; } .bg-ss-net { font-size: 9.5px; }\n"
 "  }\n")
def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)
    rep('css', "  .bg-ss-team .bg-ss-big.bg-ss-big-txt { max-width: 96px; }\n", "  .bg-ss-team .bg-ss-big.bg-ss-big-txt { max-width: 96px; }\n" + CSS)
    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)
for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
