#!/usr/bin/env python3
# v2263 (tourney) 10 -- old look beside tiles: the Cup standings table becomes tiles.
#  Before: on a team cup, "Cup standings" (Event Leaderboard, the Games sheet, the round-complete summary, the setup
#  page) was a small grey table -- Team / D1 / D2 / Total -- sitting above tiled scorecards.
#  Now: one tile per team, in the same order -- place, the team's dot and name, each day's points under the name
#  ("D1 1 . D2 0.5", with a still-live figure in brackets exactly as before) and the total points big on the right
#  (the bracketed projected total under it while matches are on the course). The match lines under each day and the
#  "Numbers in ( ) include matches still on the course." note are unchanged. Same numbers; display only -- cup points
#  and the prize pool are not touched. Reuses bg-fst-list / bg-fs-row / bg-et-pos / bg-fs-main / bg-fst-big.
#   python3 10_cup_standings_tiles.py golf-app.html www/index.html
import sys
EDITS = [
# the table header -> the list opens
("""    let h = '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">';
    h += '<tr style="font-size:11px;color:var(--text-muted)"><th style="text-align:left;padding:3px 4px">Team</th>' + cols.map(dn => '<th style="padding:3px 4px;text-align:right">D' + dn + '</th>').join('') + '<th style="padding:3px 4px;text-align:right">Total</th></tr>';""",
"""    let h = '<div class="bg-fst-list bg-cup-tl">';   /* v2263: one tile per team (was a Team / D1 / D2 / Total table) */""", 'list open'),
# a team row -> a tile
("""      h += '<tr style="border-top:1px solid var(--border)' + (i === 0 ? ';font-weight:700' : '') + '"><td style="padding:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px">' + dot(k) + ' ' + t2esc(name(k)) + '</td>';""",
"""      h += '<div class="bg-fs-row bg-fst-row bg-cup-t" data-team="' + t2esc(String(k)) + '"><span class="bg-et-pos">' + (i + 1) + '</span><div class="bg-fs-main"><strong>' + dot(k) + ' ' + t2esc(name(k)) + '</strong><div class="small-text">';""", 'tile open'),
# a day cell -> a "D1 1" piece under the name
("""        h += '<td style="padding:4px;text-align:right;color:' + (live ? 'var(--text-muted)' : 'inherit') + '">' + (f != null ? fmtPts(f) : '') + (live ? '<span style="font-size:10px"> (' + fmtPts(pj) + ')</span>' : (f == null ? '–' : '')) + '</td>';""",
"""        h += (dn !== cols[0] ? ' \\u00b7 ' : '') + '<span class="bg-cup-d" data-day="' + dn + '">D' + dn + '\\u00a0' + (f != null ? fmtPts(f) : '') + (live ? '<span class="bg-cup-pj">' + (f != null ? ' ' : '') + '(' + fmtPts(pj) + ')</span>' : (f == null ? '–' : '')) + '</span>';""", 'day piece'),
# the total cell -> the big number
("""      h += '<td style="padding:4px;text-align:right;color:var(--accent);font-weight:700">' + fmtPts(tot) + (Math.abs(proj - tot) > 0.001 ? '<span style="font-size:10px;color:var(--text-muted)"> (' + fmtPts(proj) + ')</span>' : '') + '</td></tr>';""",
"""      h += '</div></div><span class="bg-fst-big"><span class="bg-fs-amt">' + fmtPts(tot) + '</span><small>' + (Math.abs(proj - tot) > 0.001 ? '<span class="bg-cup-pj">(' + fmtPts(proj) + ')</span> ' : '') + '<span>Total</span></small></span></div>';""", 'total'),
("""    h += '</table></div>';
    if (standings.anyLive) h += '<div class="small-text" style="color:var(--text-muted);margin-top:2px">Numbers in ( ) include matches still on the course.</div>';""",
"""    h += '</div>';
    if (standings.anyLive) h += '<div class="small-text" style="color:var(--text-muted);margin-top:2px">Numbers in ( ) include matches still on the course.</div>';""", 'list close'),
("  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n",
 "  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n"
 "  /* v2263: Cup standings as tiles */\n"
 "  .bg-cup-tl { margin-top: 6px; }\n"
 "  .bg-cup-t .bg-cup-d { white-space: nowrap; }\n"
 "  .bg-cup-t .bg-fs-amt { color: var(--bg-brand); }\n",
 'css'),
]
TAG = '10_cup_standings_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
