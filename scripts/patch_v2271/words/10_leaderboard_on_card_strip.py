#!/usr/bin/env python3
# v2271 words 10 -- Tyler 12/12 17:19: the tournament and league cards' button strip says "Leaderboard" (the event's
# board), not "Board".  The word must fit at 320 / 360 / 390 / 430 without being cut off or wrapping, so the strip's
# tiles are sized by their label (flex, spare room shared equally) instead of five equal columns, with a 4px gap.
# Nothing is removed: the tournament card keeps Delete from 360px up (under 360 it already lives inside Edit, v2266),
# the league card keeps Delete for its creator at every width.
# Translations: "Leaderboard" is already a key in es / ko / ja / zh (the same word the event page uses), so the
# dictionaries need no change -- this patcher has no json part.
#     python3 10_leaderboard_on_card_strip.py golf-app.html www/index.html
import sys
TAG = '10_leaderboard_on_card_strip'
EDITS = [
("bgT2xIco('board') + '</span>Board</button>' +\n        '<button class=\"bg-btn bg-btn--seg t2-row-msgs\"",
 "bgT2xIco('board') + '</span>Leaderboard</button>' +\n        '<button class=\"bg-btn bg-btn--seg t2-row-msgs\"", 'tournament card strip'),
("bgT2xIco('board') + '</span>Board</button>' +\n          '<button class=\"bg-btn bg-btn--seg lg-row-chat\"",
 "bgT2xIco('board') + '</span>Leaderboard</button>' +\n          '<button class=\"bg-btn bg-btn--seg lg-row-chat\"", 'league card strip'),
("#t2-list .bg-t2x .bg-evseg button.t2-row-del{display:none !important} }\n",
 "#t2-list .bg-t2x .bg-evseg button.t2-row-del{display:none !important} }\n"
 "  /* v2271 (Tyler 12/12): \"Leaderboard\" on the card strip -- tiles sized by their label so the long word is never cut off or wrapped */\n"
 "  .bg-t2x .bg-evseg{display:flex;gap:4px}\n"
 "  .bg-t2x .bg-evseg button{flex:1 1 auto;min-width:0;white-space:nowrap;padding-left:3px !important;padding-right:3px !important}\n"
 "  @media (max-width: 359px){ .bg-t2x .bg-evseg{gap:3px} .bg-t2x .bg-evseg button{font-size:10.5px;padding-left:1px !important;padding-right:1px !important} }\n", 'strip css'),
]
for path in sys.argv[1:]:
    if path.endswith('.json'): continue
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
