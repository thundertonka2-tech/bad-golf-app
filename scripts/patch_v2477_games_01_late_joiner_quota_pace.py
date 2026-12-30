#!/usr/bin/env python3
"""v2477 games 01: a player who joined late was held to a quota already cut to the holes he had left AND cut again to the holes played,
so while the round was live he read well ahead of his quota (Quota tab, GPS bubble of a second Quota bet, team tile, Tourney total,
"has taken the lead" alert). bgQuotaPace had it right (v2419); every other live read now scales the same way. Settled units never used this."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBS = [
 ("          try {\n            const pts = cp.points[p.id]; let q = _bgQuotaTargetPlayed(x.view, x.cfg, p);\n            const sc = (g.scores && g.scores[p.id]) || []; let n = 0; for (let i = 0; i < rh; i++) if (sc[i] != null && sc[i] !== '') n++;\n            if (!g.finishedAt && n < rh && q != null) q = Math.round(q * n / rh);\n            if (pts != null && q != null) over = (n === 0 && !g.finishedAt) ? 0 : pts - q;\n          } catch (e) {}\n",
  "          try { const pc = bgQuotaPace(x.view, x.cfg, p); if (pc) over = pc.over; } catch (e) {}   // v2477: one read everywhere -- a late joiner's (or leaver's) quota was cut twice here\n"),
 ("      try {\n        const pts = cp.points[p.id]; let q = _bgQuotaTargetPlayed(view, x.cfg, p);\n        const sc = (g.scores && g.scores[p.id]) || []; let n = 0; for (let i = 0; i < rh; i++) if (sc[i] != null && sc[i] !== '') n++;\n        if (!g.finishedAt && n < rh && q != null) q = Math.round(q * n / rh);\n        if (pts != null && q != null) over = (n === 0 && !g.finishedAt) ? 0 : pts - q;\n      } catch (e) {}\n",
  "      try { const pc = bgQuotaPace(view, x.cfg, p); if (pc) over = pc.over; } catch (e) {}   // v2477: as above\n"),
 ("(Number(res.quotas && res.quotas[p.id]) || 0) * thru / nH)", "(Number(res.quotas && res.quotas[p.id]) || 0) * thru / Math.max(1, nH - bgMissedBeforeJoin(g, p.id)))"),
 ("return s + (Number(q.points[p.id]) || 0) - (n >= of || bgLeftAfter(g, p.id) != null ? F : Math.round(F * n / of)); }, 0);",
  "const po = of - bgMissedBeforeJoin(g, p.id); return s + (Number(q.points[p.id]) || 0) - (n >= po || bgLeftAfter(g, p.id) != null ? F : Math.round(F * n / po)); }, 0);"),
 ("if (!g.finishedAt && left == null && thru > 0 && thru < nH) pace = pts - Math.round(quota * thru / nH); }",
  "const of = nH - bgMissedBeforeJoin(g, p.id); if (!g.finishedAt && !R2._bgEarly && left == null && thru > 0 && thru < of) pace = pts - Math.round(quota * thru / of); }"),
 ("const F = Number(four.quotas[p.id]) || 0, pts = Number(four.points[p.id]) || 0; return { p: p, n: n, quota: F, pts: pts, v: pts - (g.finishedAt || g._bgEarly || n >= of || bgLeftAfter(g, p.id) != null ? F : Math.round(F * n / of)) }; }",
  "const F = Number(four.quotas[p.id]) || 0, pts = Number(four.points[p.id]) || 0, po = g._bgEarly ? of : of - bgMissedBeforeJoin(g, p.id); return { p: p, n: n, quota: F, pts: pts, v: pts - (g.finishedAt || g._bgEarly || n >= po || bgLeftAfter(g, p.id) != null ? F : Math.round(F * n / po)) }; }"),
]
def main():
    out = {}
    for f in ('golf-app.html', 'www/index.html'):
        p = os.path.join(ROOT, f); s = open(p, encoding='utf-8', newline='').read()
        if all(b in s for a, b in SUBS): print(f, 'already applied'); continue
        for a, b in SUBS:
            assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
        out[p] = s
    for p, s in out.items(): open(p, 'w', encoding='utf-8', newline='').write(s); print(p, 'patched')
main()
