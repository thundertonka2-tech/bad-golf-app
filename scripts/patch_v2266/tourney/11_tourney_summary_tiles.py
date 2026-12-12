#!/usr/bin/env python3
# v2263 (tourney) 11 -- old look beside tiles: the tournament summary pop-up (the tile's Details button) becomes tiles.
#  Before: Details opened a plain text list -- team names and players as loose lines, each day a block separated by a
#  hairline with the groups listed under it.
#  Now: each team is a tile (name and head count as the tile title, its players under it) and each day is a tile (the
#  "Day 1 . course . date" line as the tile title, the day's games under it, then one row per group with its tee time
#  and players, rows separated inside the tile) -- the app's grouped-tile classes (bg-et-grp / bg-et-ghd). Same
#  words, same order; nothing is added or removed. Display only.
#  Only the wrapper markup of the team block and the day block changes; the lines inside them (games, groups, their
#  icons) are left exactly as they are, so a patch that swaps those icons still applies.
#   python3 11_tourney_summary_tiles.py golf-app.html www/index.html
import sys
EDITS = [
("""      const teamLine = (label, arr) => '<div style="margin-bottom:8px"><div style="font-weight:700">' + t2esc(label) + ' <span class="small-text" style="color:var(--text-muted)">(' + arr.length + ')</span></div><div style="font-size:13px;color:var(--text-muted)">' + (""",
 """      const teamLine = (label, arr) => '<div class="bg-et-grp bg-t2sum-t bg-t2sum-team"><div class="bg-et-ghd">' + t2esc(label) + ' <span class="small-text" style="color:var(--text-muted)">(' + arr.length + ')</span></div><div style="font-size:13px;color:var(--text-muted)">' + (""",
 'team tile'),
("""      h += '<div style="border-top:1px solid var(--border);padding-top:8px;margin-top:8px">';
      h += '<div style="font-weight:700">Day ' + d.day_number + """,
 """      h += '<div class="bg-et-grp bg-t2sum-t bg-t2sum-day">';   /* v2263: each day is a tile; its groups are rows inside it (CSS: .bg-t2sum-day) */
      h += '<div class="bg-et-ghd">Day ' + d.day_number + """,
 'day tile'),
("  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n",
 "  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n"
 "  /* v2263: tournament summary pop-up (Details) as tiles -- a tile per team and per day, the day's groups as rows inside it */\n"
 "  .bg-t2sum-t { margin-top: 8px; }\n"
 "  .bg-t2sum-t .bg-et-ghd { font-size: 15px; margin-bottom: 2px; }\n"
 "  .bg-t2sum-day > div:not(.bg-et-ghd) { line-height: 1.4; }\n"
 "  .bg-t2sum-day > div:nth-child(n+3):not(.small-text) { border-top: 1px solid var(--bg-border); margin-top: 8px !important; padding-top: 8px; }\n",
 'css'),
]
TAG = '11_tourney_summary_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
