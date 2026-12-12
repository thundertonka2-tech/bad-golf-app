#!/usr/bin/env python3
# v2263 (tourney) 07c -- TEST update, not an app change. Patches qa/qa_v2261_event_page_scorecard_tiles.js (pass that path).
#  Its last check counted the public Leaderboard's TABLE rows to prove the Scorecard tiles did not leak onto that tab.
#  With Tyler decision 29 (patch 07) the Leaderboard opens in its own tiles, so the check counts those (or the table
#  rows in Standard view). What it proves is unchanged: the Leaderboard shows every player and has no scorecard tiles.
#   python3 07c_update_qa_v2261_event_page_scorecard_tiles.py qa/qa_v2261_event_page_scorecard_tiles.js
import sys
EDITS = [
("out.board = { rows: el.querySelectorAll('.evp-row.lb').length, tiles: !!el.querySelector('#rb-sc-tiles') };",
 "out.board = { rows: el.querySelectorAll('.evp-row.lb').length + el.querySelectorAll('.evp-lbt .bg-fs-row').length, tiles: !!el.querySelector('#rb-sc-tiles') };   // v2263: the Leaderboard's own tiles, or the table in Standard view",
 'count'),
("ok(R.board.rows >= 6 && !R.board.tiles,", "ok(R.board.rows >= 5 && !R.board.tiles,", 'five players (the table had a heading row too)'),
]
TAG = '07c_update_qa_v2261_event_page_scorecard_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
