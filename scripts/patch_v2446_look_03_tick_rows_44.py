#!/usr/bin/env python3
# v2446 look 03 (Tyler 12/28) -- "Tick-box rows on setup sheets become 44 px tall (tap target)". The v2443 screens crawl measured
# them at 21-41 px: Open round "Schedule multiple tee times", Tourney / League handicap rules ("No handicaps", "No strokes given
# on par 3s", "Max of 1 stroke per hole"), "Charge a tournament entry", "Commissioner is a player", League "Playoffs at the end?",
# GPS Wind "Show wind drifting on the map". All of them are a row written as a flex label with the tick box as its first child,
# so one style rule covers the family: the row is at least 44 px tall and its content stays centred as before.
# Left alone on purpose: the Animals chips (small wrapping chips, not rows) and the admin "Keep" tick (a compact admin list).
# Style sheet only; the app script is untouched.
#   python3 scripts/patch_v2446_look_03_tick_rows_44.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
ANCHOR = '.bg-shx-ttl { padding-right: 48px !important; }\n'
NEW = ('/* v2446 (Tyler 12/28): tick-box rows are a 44 px tap target (the whole row is the target) */\n'
       'label[style*="display:flex"]:has(> input[type="checkbox"]):not(.ap-lbl):not([style*="font-size:11px"]) { min-height: 44px; box-sizing: border-box; }\n')
for path in FILES:
    src = open(path, encoding='utf-8').read()
    if NEW in src: print('already applied: ' + path); continue
    assert src.count(ANCHOR) == 1, 'sheet-X style anchor: expected exactly 1 in %s, found %d' % (path, src.count(ANCHOR))
    open(path, 'w', encoding='utf-8').write(src.replace(ANCHOR, ANCHOR + NEW)); print('patched: ' + path)
sys.exit(0)
