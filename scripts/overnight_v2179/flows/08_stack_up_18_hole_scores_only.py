#!/usr/bin/env python3
"""08 — Stats "How You Stack Up" compares 18-hole scores only (v1759 rule), so a 9-hole 48 is not "better than a Pro".

Bug: buildStatsInsights averaged every complete card, 9-hole ones included. After one 9-hole
round (gross 48) the Avg Score track read "You: 48.0" with the dot past the Pro tick, and the
"Work on this next" pick was skewed. Every other Avg/Best in the app filters bgIs18Card (v1759);
this one missed it. The card's Avg Score row now appears only once there is an 18-hole card.
Usage: python3 08_stack_up_18_hole_scores_only.py <repo root>
"""
import sys, os
root = sys.argv[1]
OLD = """  const completeRounds = history.filter(s => typeof s.gross === 'number' && s.complete)
    .sort((a, b) => (a.date || 0) - (b.date || 0));"""
NEW = """  const completeRounds = history.filter(s => typeof s.gross === 'number' && s.complete && (typeof bgIs18Card !== 'function' || bgIs18Card(s)))   // v2179 overnight QA: 18-hole cards only (v1759) -- a 9-hole 48 plotted past "Pro"
    .sort((a, b) => (a.date || 0) - (b.date || 0));"""
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    if NEW in src: print('already', f); continue
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print('patched', f)
