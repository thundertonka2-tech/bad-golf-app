#!/usr/bin/env python3
"""v2443 (events, overnight QA 12/27): the public group stats page, site/static/group.js (NOT the app files).
1. A player opened from a list the date filter does not narrow (the league's season table) with no round in the chosen dates threw "reading 'bgh'": his sheet now opens with all his rounds.
2. A row with no name can no longer break the avatar.  3. The units footnote said "side bet": house rule is no betting words -> "side game".
Run from the repo root, no arguments. Exits cleanly if already applied. Test: qa/qa_v2443_events_group_page_taps.js"""
import sys
P = 'site/static/group.js'
EDITS = [
 ("function player(n, open) { var a = R.filter(function (x) { return x.n === n && inWhen(x.e.date); }), p = people(a)[0];",
  "function player(n, open) { if (n == null || n === '') return; var a = R.filter(function (x) { return x.n === n && inWhen(x.e.date); }); if (!a.length) a = R.filter(function (x) { return x.n === n; }); /* v2443: tapped from a list the dates do not narrow (season table, a leader): show all his rounds */ if (!a.length) return; var p = people(a)[0];", 'player sheet with no round in the dates'),
 ("function av(n, c) { var p = P[n] || {}, h = 0, i;", "function av(n, c) { n = String(n == null ? '' : n); var p = P[n] || {}, h = 0, i;", 'avatar of a row with no name'),
 ("'Units are every game, pool and side bet that day added up. '", "'Units are every game, pool and side game that day added up. '", 'no betting word'),
]
src = open(P, encoding='utf8').read()
if all(new in src for _, new, _ in EDITS): print('patch_v2443_events_01: already applied'); sys.exit(0)
for old, new, name in EDITS:
    if new in src: continue
    assert src.count(old) == 1, name + ': anchor found %d times' % src.count(old)
    src = src.replace(old, new)
open(P, 'w', encoding='utf8').write(src); print('patch_v2443_events_01: applied %d edits to %s' % (len(EDITS), P))
