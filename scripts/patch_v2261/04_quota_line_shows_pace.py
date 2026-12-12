#!/usr/bin/env python3
"""v2261 (Tyler 12/12, from Kevin): "when we are 1v1 in quota the bubble is still not showing right. The numbers are
not lining up."  The 1v1 bubble reads ON PACE (points against the quota for the holes played, v2228) while the Quota
tab line under each player read against the FULL 18-hole quota ("16 pts · quota 31 · -15"), so at the turn the bubble
said Tyler +5 and the card looked like +1.  While a round is live the line now also carries the pace figure the
bubble uses ("· pace E thru 9"), so the two can be checked against each other; a finished round is unchanged."""
import sys
EDITS = [
("""        rows[p.id] = { cells, outN, innN, outAny, inAny, pts, quota, diff: pts - quota, any: outAny || inAny, left };""",
"""        let pace = null, thru = 0;   // v2261: the bubble's own read -- points vs the quota for the holes played (bgQuotaPace)
        try { cells.forEach(v => { if (v != null) thru++; }); if (!g.finishedAt && left == null && thru > 0 && thru < nH) pace = pts - Math.round(quota * thru / nH); } catch (e) { pace = null; }
        rows[p.id] = { cells, outN, innN, outAny, inAny, pts, quota, diff: pts - quota, any: outAny || inAny, left, pace, thru };""", "model"),
("""    + '<span class="sc-mu sc-mu-' + _bgQCls(r.diff) + ' sc-q-diff">' + _bgQSign(r.diff) + '</span>' + tail;""",
"""    + '<span class="sc-mu sc-mu-' + _bgQCls(r.diff) + ' sc-q-diff">' + _bgQSign(r.diff) + '</span>'
    + ((r.pace != null) ? ' · <span class="sc-q-pace">' + escapeHtml(T('pace')) + ' <b class="sc-mu sc-mu-' + _bgQCls(r.pace) + '">' + (r.pace ? _bgQSign(r.pace) : 'E') + '</b> ' + escapeHtml(T('thru')) + ' ' + r.thru + '</span>' : '') + tail;   // v2261""", "line"),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
