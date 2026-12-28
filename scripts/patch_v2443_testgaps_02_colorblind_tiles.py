#!/usr/bin/env python3
# v2443 testgaps 02 -- "Color-blind friendly" (Settings) is meant to hold on every screen that uses colour (v2332: up / under / owed back
# is blue, down / over / owes is orange, never green against red). A sweep of all 112 screens with the switch ON found the units figures
# on the game tiles (Score, GPS scorecard, Leaderboard, pools), the "Unit totals" pills and the red amounts on round / event cards
# still green and red. Same two colours as v2332, only while the switch is on; nothing changes with it off.
#   python3 scripts/patch_v2443_testgaps_02_colorblind_tiles.py        (run from the repo root; patches both files)
import sys
FILES = ['golf-app.html', 'www/index.html']
ANCHOR = ':root[data-theme="dark"] body.bg-cb .rt-pill.negative .rt-money, :root[data-theme="dark"] body.bg-cb .money.neg { color: #ffa040 !important; }\n'
D = ':root[data-theme="dark"] '
POS = ['body.bg-cb .bg-gt-pv small.pos', 'body.bg-cb .bg-gt-ctp-v.pos', 'body.bg-cb .bg-gt-mu-t', 'body.bg-cb .bg-gt-fq .up', 'body.bg-cb .bg-bd-pill.pos']
NEG = ['body.bg-cb .bg-gt-pv small.neg', 'body.bg-cb .bg-gt-ctp-v.neg', 'body.bg-cb .bg-gt-fq .dn', 'body.bg-cb .bg-bd-pill.neg', 'body.bg-cb .rt-bd-money.negative']
NEW = (
 '  /* v2443 (overnight test-gap sweep): the game tiles, the Unit totals pills and the amounts on round / event cards follow Color-blind friendly too */\n'
 '  ' + ', '.join(POS) + ' { color: #0072b2 !important; }\n'
 '  ' + ', '.join(D + s for s in POS) + ' { color: #56b4e9 !important; }\n'
 '  ' + ', '.join(NEG) + ' { color: #d55e00 !important; }\n'
 '  ' + ', '.join(D + s for s in NEG) + ' { color: #ffa040 !important; }\n'
 '  body.bg-cb .bg-gt-mu-p.is-as .bg-gt-mu-t, ' + D + 'body.bg-cb .bg-gt-mu-p.is-as .bg-gt-mu-t { color: var(--st-bt, #1d5fb0) !important; } body.bg-cb .bg-gt-mu-p.is-lost .bg-gt-mu-t, ' + D + 'body.bg-cb .bg-gt-mu-p.is-lost .bg-gt-mu-t { color: var(--bg-text-muted) !important; }\n'
 '  body.bg-cb .bg-bd-pill.pos { background: rgba(0,114,178,.14) !important; } body.bg-cb .bg-bd-pill.neg { background: rgba(213,94,0,.14) !important; }\n'
)
for path in FILES:
    src = open(path, encoding='utf-8').read()
    if NEW in src:
        print('already applied: ' + path); continue
    assert src.count(ANCHOR) == 1, 'colour-blind block anchor: expected exactly 1 in %s, found %d' % (path, src.count(ANCHOR))
    open(path, 'w', encoding='utf-8').write(src.replace(ANCHOR, ANCHOR + NEW))
    print('patched: ' + path)
sys.exit(0)
