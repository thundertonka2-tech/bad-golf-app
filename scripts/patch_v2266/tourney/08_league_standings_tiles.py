#!/usr/bin/env python3
# v2263 (tourney) 08 -- old look beside tiles: League standings rows become tiles.
#  Before: the League standings screen ("Table") and the league card's Board pop-up listed the table as plain rows
#  separated by hairlines, while the league card above them, the tournament leaderboard and every other standings list
#  are tiles.
#  Now: one tile per player / team -- place, name, record line under the name, and the big figure on the right (the
#  percentage with "points / possible" under it, or the to-par total with "through N"), using the Event Leaderboard's
#  tile classes (bg-fst-list / bg-fs-row / bg-et-pos / bg-fs-main / bg-fst-big / bg-fs-amt). Same rows, same order,
#  same numbers, same "Out of the race" note and commissioner button. Flight headings stay between the tiles.
#  Display only -- the standings themselves come from the server and are not touched.
#   python3 08_league_standings_tiles.py golf-app.html www/index.html
import sys
EDITS = [
# --- the full standings screen ---
("""    h += '<div class="card"><div class="bg-sec">Table <span class="bg-sec-count">' + rows.length + '</span></div>' +
      rows.map(function (r) {""",
"""    h += '<div class="card"><div class="bg-sec">Table <span class="bg-sec-count">' + rows.length + '</span></div>' +
      '<div class="bg-fst-list bg-lg-stl">' +   /* v2263: the table as tiles */
      rows.map(function (r) {""", 'screen: list wrapper'),
("""        return _head +
          '<div style="display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--bg-border,var(--bg-border))' +
          (r.dq ? ';opacity:.7' : '') + '">' +
          '<div style="flex:0 0 26px;font-weight:800;font-size:15px;color:var(--text-muted)">' + r.rank + '</div>' +
          '<div style="min-width:0;flex:1">' +
          '<div style="font-weight:700;font-size:14px">' + lgEsc(r.name) + '</div>' +
          '<div class="help-text" style="margin:0;font-size:12px">' + lgEsc(rec.join(' · ') + tb) + '</div>' +
          extra + '</div>' +
          '<div style="flex:0 0 auto;text-align:right">' +
          '<div style="font-weight:800;font-size:15px">' + big + '</div>' +
          '<div class="help-text" style="margin:0;font-size:11px">' + small + '</div>' +
          '</div></div>';
      }).join('') + '</div>';""",
"""        /* v2263: one tile per row (the Event Leaderboard's tile classes) -- same figures as the old divider rows */
        return _head +
          '<div class="bg-fs-row bg-fst-row bg-lg-st' + (r.dq ? ' is-wd' : '') + '">' +
          '<span class="bg-et-pos">' + r.rank + '</span>' +
          '<div class="bg-fs-main">' +
          '<strong>' + lgEsc(r.name) + '</strong>' +
          '<div class="small-text">' + lgEsc(rec.join(' · ') + tb) + '</div>' +
          extra + '</div>' +
          '<span class="bg-fst-big">' +
          '<span class="bg-fs-amt">' + big + '</span>' +
          '<small>' + small + '</small>' +
          '</span></div>';
      }).join('') + '</div></div>';""", 'screen: rows'),
("""            _head = '<div class="help-text" style="margin:12px 0 0;font-size:12px;font-weight:700">Flight ' +""",
 """            _head = '<div class="help-text" style="margin:4px 0 0;font-size:12px;font-weight:700">Flight ' +""", 'screen: flight heading spacing (the tile list has its own gap)'),
# --- the Board pop-up on the league card ---
("""    body.innerHTML = rows.map(function (r) {
      const big = toPar ? (r.dq ? 'OUT' : par(r.to_par))""",
"""    body.innerHTML = '<div class="bg-fst-list bg-lg-stl">' + rows.map(function (r) {   /* v2263: tiles */
      const big = toPar ? (r.dq ? 'OUT' : par(r.to_par))""", 'pop-up: list wrapper'),
("""      return '<div style="display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--bg-border,var(--bg-border))' +
        (r.dq ? ';opacity:.7' : '') + '">' +
        '<div style="flex:0 0 26px;font-weight:800;font-size:14px;color:var(--text-muted)">' + r.rank + '</div>' +
        '<div style="min-width:0;flex:1"><div style="font-weight:700;font-size:14px">' + lgEsc(r.name) + '</div>' +
        '<div class="help-text" style="margin:0;font-size:12px">' + lgEsc(sub) + '</div></div>' +
        '<div style="flex:0 0 auto;font-weight:800;font-size:15px">' + big + '</div></div>';
    }).join('');""",
"""      return '<div class="bg-fs-row bg-fst-row bg-lg-st' + (r.dq ? ' is-wd' : '') + '">' +
        '<span class="bg-et-pos">' + r.rank + '</span>' +
        '<div class="bg-fs-main"><strong>' + lgEsc(r.name) + '</strong>' +
        '<div class="small-text">' + lgEsc(sub) + '</div></div>' +
        '<span class="bg-fst-big"><span class="bg-fs-amt">' + big + '</span></span></div>';
    }).join('') + '</div>';""", 'pop-up: rows'),
# --- css (beside the tile classes it reuses) ---
("  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n",
 "  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n"
 "  /* v2263: League standings as tiles (screen + the card's Board pop-up) */\n"
 "  .bg-lg-stl { margin: 8px 0 0; }\n"
 "  .bg-lg-st .bg-fst-big small { white-space: nowrap; }\n"
 "  .bg-lg-st .bg-fs-main .bg-btn { margin-top: 6px; }\n",
 'css'),
]
TAG = '08_league_standings_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
