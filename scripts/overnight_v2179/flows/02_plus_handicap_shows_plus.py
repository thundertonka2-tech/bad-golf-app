#!/usr/bin/env python3
"""02 — plus handicaps read "+2", never "-2" (house rule: plus handicaps show with '+', stored negative).

Bug: a +2 guest showed "HCP -2" in Bad Golf Users (roster picker), "HCP -1" on the score
screen row, and "HCP -1" on the scorecard tiles; Friends stat lines printed the raw index too.
Usage: python3 02_plus_handicap_shows_plus.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 # roster picker, a player with no rounds yet
 ("""      hcpLine = `<div class="small-text" style="font-size:11px">HCP ${p.hcp || 0}</div>`;""",
  """      hcpLine = `<div class="small-text" style="font-size:11px">HCP ${(Number(p.hcp) < 0) ? fmtHcp(p.hcp) : (p.hcp || 0)}</div>`;   // v2179 overnight QA: a plus handicap reads +2, not -2"""),
 # score screen player row
 ("""<div class="meta">${p.playsGross ? 'Plays gross' : `HCP ${p.hcp}${bgHcpWhy(g, p)}""",
  """<div class="meta">${p.playsGross ? 'Plays gross' : `HCP ${(Number(p.hcp) < 0) ? '+' + Math.abs(Number(p.hcp)) : p.hcp}${bgHcpWhy(g, p)}"""),
 # scorecard / board tiles
 ("""hcpTxt: noH ? '' : (p.playsGross === true ? 'Gross' : 'HCP ' + (hcp == null ? 0 : hcp) +""",
  """hcpTxt: noH ? '' : (p.playsGross === true ? 'Gross' : 'HCP ' + (hcp == null ? 0 : (hcp < 0 ? '+' + Math.abs(hcp) : hcp)) +   /* v2179 overnight QA: plus handicap reads +N */"""),
 # friends stat line
 ("""    parts.push('HCP ' + (hcp != null ? hcp : 'N/A'));""",
  """    parts.push('HCP ' + (hcp != null ? (Number(hcp) < 0 ? '+' + Math.abs(Number(hcp)) : hcp) : 'N/A'));   // v2179 overnight QA: plus handicap reads +N"""),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        if new in src: continue
        assert src.count(old) == 1, (f, old[:60], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print('patched', f)
