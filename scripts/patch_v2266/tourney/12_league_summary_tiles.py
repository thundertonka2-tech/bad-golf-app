#!/usr/bin/env python3
# v2263 (tourney) 12 -- old look beside tiles: the League summary pop-up (the league card's Details button) becomes tiles.
#  Before: Details opened a plain text list -- each team as loose lines and each week a block separated by a hairline
#  with its fixtures under it.
#  Now: each team is a tile (name and head count as the tile title, players under it) and each week is a tile ("Week 2
#  . course . date  open" as the tile title, one row per fixture inside it, sub notes kept under their fixture) -- the
#  same grouped-tile classes the tournament summary uses (bg-et-grp / bg-et-ghd). Same words, same order. Display only.
#  Only the wrapper markup of the team block and the week block changes; the fixture lines inside (and their icon) are
#  left exactly as they are, so a patch that swaps that icon still applies.
#   python3 12_league_summary_tiles.py golf-app.html www/index.html
import sys
EDITS = [
("""        return '<div style="margin-bottom:8px"><div style="font-weight:700">' + lgEsc(t.name || 'Team') +
          ' <span class="small-text" style="color:var(--text-muted)">(' + ps.length + ')</span></div>' +""",
 """        return '<div class="bg-et-grp bg-lgsum-t bg-lgsum-team"><div class="bg-et-ghd">' + lgEsc(t.name || 'Team') +
          ' <span class="small-text" style="color:var(--text-muted)">(' + ps.length + ')</span></div>' +""",
 'team tile'),
("""        h += '<div style="border-top:1px solid var(--border);padding-top:8px;margin-top:8px">' +
          '<div style="font-weight:700">Week ' + w.week_number +""",
 """        h += '<div class="bg-et-grp bg-lgsum-t bg-lgsum-week">' +   /* v2263: each week is a tile; its fixtures are rows inside it (CSS: .bg-lgsum-week) */
          '<div class="bg-et-ghd">Week ' + w.week_number +""",
 'week tile'),
("  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n",
 "  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n"
 "  /* v2263: League summary pop-up (Details) as tiles -- a tile per team and per week, the week's fixtures as rows inside it */\n"
 "  .bg-lgsum-t { margin-top: 8px; }\n"
 "  .bg-lgsum-t .bg-et-ghd { font-size: 15px; margin-bottom: 2px; }\n"
 "  .bg-lgsum-week > div:not(.bg-et-ghd) { line-height: 1.4; }\n"
 "  .bg-lgsum-week > div[style*=\"margin-top:3px\"] ~ div[style*=\"margin-top:3px\"] { border-top: 1px solid var(--bg-border); margin-top: 8px !important; padding-top: 8px; }\n",
 'css'),
]
TAG = '12_league_summary_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
