#!/usr/bin/env python3
# v2446 look 07 (Tyler 12/28) -- "Color-blind friendly" (Settings) also covers the handicap trend and the Stats arrows.
# With the switch ON, better / up is blue and worse / down is orange (the same two colours v2332 uses everywhere), in light and dark:
#   * the handicap trend pill beside the index on Home / Friends / Stats (the down-arrow "better" pill, the up-arrow "worse" pill)
#   * the Units figure in the same card (it was the red / green figure the v2443 sweep listed under that card)
#   * Stats > Handicap history: the arrow under Current, the Lowest figure, the low-point marker and the (+/-) change in the tapped-point note
#   * Stats > Accuracy trends: the Better / Worse arrows
#   * Stats > Hole-by-Hole: the "vs par" notes under Avg score / Toughest / Your best
# Every one of them already carries an arrow, a sign or a word, so the colour is never the only signal. Nothing changes with the switch off.
# Style sheet only; the app script is untouched.
#   python3 scripts/patch_v2446_look_07_colorblind_trend_arrows.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
ANCHOR = '  body.bg-cb .bg-xs-won, body.bg-cb .bg-xs-live { color: #0072b2 !important; }\n'
D = ':root[data-theme="dark"] '
SCOPE = ['body.bg-cb #stats-hcphist', 'body.bg-cb #hbh-body .bg-hbh-st', 'body.bg-cb .bg-acc-v']
NEW = (
 '  /* v2446 (Tyler 12/28): the handicap trend and the Stats arrows follow Color-blind friendly too (better = blue, worse = orange) */\n'
 '  body.bg-cb .bg-hk-tr--down { background: rgba(0,114,178,.14) !important; color: #0072b2 !important; } body.bg-cb .bg-hk-tr--up { background: rgba(213,94,0,.14) !important; color: #d55e00 !important; }\n'
 '  ' + D + 'body.bg-cb .bg-hk-tr--down { background: rgba(86,180,233,.16) !important; color: #56b4e9 !important; } ' + D + 'body.bg-cb .bg-hk-tr--up { background: rgba(255,160,64,.16) !important; color: #ffa040 !important; }\n'
 '  body.bg-cb .bg-hk-v[style*="--money-pos"] { color: #0072b2 !important; } body.bg-cb .bg-hk-v[style*="--danger"] { color: #d55e00 !important; }\n'
 '  ' + D + 'body.bg-cb .bg-hk-v[style*="--money-pos"] { color: #56b4e9 !important; } ' + D + 'body.bg-cb .bg-hk-v[style*="--danger"] { color: #ffa040 !important; }\n'
 '  ' + ', '.join(SCOPE) + ' { --st-gt: #0072b2; --st-g1: #0072b2; --st-rt: #d55e00; }\n'
 '  ' + ', '.join(D + s for s in SCOPE) + ' { --st-gt: #56b4e9; --st-g1: #56b4e9; --st-rt: #ffa040; }\n'
)
for path in FILES:
    src = open(path, encoding='utf-8').read()
    if NEW in src: print('already applied: ' + path); continue
    assert src.count(ANCHOR) == 1, 'colour-blind block anchor: expected exactly 1 in %s, found %d' % (path, src.count(ANCHOR))
    open(path, 'w', encoding='utf-8').write(src.replace(ANCHOR, ANCHOR + NEW)); print('patched: ' + path)
sys.exit(0)
