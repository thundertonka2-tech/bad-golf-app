#!/usr/bin/env python3
"""v2450 01 (Tyler 12/28: "On team quota we need to show what the total team quota is somewhere so we can keep track as we move along") -- every team on
the Team Quota tile shows its whole quota and the points it has so far. Display only: no unit, standing or saved figure changes.
Run from the repo root; both html files; safe to run twice."""
EDITS = [
 ("T.n = (q.holePoints || []).filter(x => x).length; T.total = q.aTotal;\n",
  "T.n = (q.holePoints || []).filter(x => x).length; T.total = q.aTotal; T.qt = bgTqTotals(team, q);\n", 'one team'),
 ("function bgOneTeam(g, k, t) {\n",
  "/* v2450 (Tyler 12/28: \"show what the total team quota is ... so we can keep track as we move along\"): the team's whole quota and its points so far, on every Team Quota tile */\n"
  "function bgTqTotals(ps, r) { const s = m => Math.round((ps || []).reduce((a, p) => a + (Number((m || {})[p.id]) || 0), 0) * 10) / 10; return r && r.quotas ? { quota: s(r.quotas), pts: s(r.points) } : null; }\n"
  "function bgTqLine(x, done) { return x ? '<small class=\"bg-tqt\"><span>Team quota</span> <i>' + x.quota + '</i> \\u00b7 <i>' + x.pts + '</i> <span>' + (done ? 'pts' : 'pts so far') + '</span></small>' : ''; }\n"
  "function bgOneTeam(g, k, t) {\n", 'helpers'),
 ("(x.gets === 1 ? ' stroke' : ' strokes') + '</span>' : '') + '</small></div><b class=\"money '",
  "(x.gets === 1 ? ' stroke' : ' strokes') + '</span>' : '') + '</small>' + bgTqLine(x.qt, x.fin) + '</div><b class=\"money '", 'team row'),
 ("  const out = S.forfeit ? (S.forfeit === 'A' ? S.A : S.B).filter(p => bgLeftAfter(g, p.id) != null) : [];\n  const pool = S.k === 'teamQuota' && !S.pts,",
  "  const sd = (T, x, w) => { const h = _bgVsSide(g, T, x, w, cl), q = S.k === 'teamQuota' ? bgTqLine(bgTqTotals(T, raw || calcTeamQuota(g)), S.done) : ''; return q ? h.slice(0, -6) + q + '</div>' : h; };   // v2450\n"
  "  const out = S.forfeit ? (S.forfeit === 'A' ? S.A : S.B).filter(p => bgLeftAfter(g, p.id) != null) : [];\n  const pool = S.k === 'teamQuota' && !S.pts,", 'side helper'),
 ("<div class=\"bg-scrr\">' + _bgVsSide(g, S.A, v(S.a), S.side === 'A', cl) + '<div class=\"bg-scrr-vs\">vs</div>' + _bgVsSide(g, S.B, v(S.b), S.side === 'B', cl) + '</div></div></div>' + (extra",
  "<div class=\"bg-scrr\">' + sd(S.A, v(S.a), S.side === 'A') + '<div class=\"bg-scrr-vs\">vs</div>' + sd(S.B, v(S.b), S.side === 'B') + '</div></div></div>' + (extra", 'two sides'),
 ("nm(teamQuota.teamAIds) + '): ' + aStr + '</div>'", "nm(teamQuota.teamAIds) + '): ' + aStr + bgTqLine(bgTqTotals((teamQuota.teamAIds || []).map(id => ({ id: id })), teamQuota), !!g.finishedAt) + '</div>'", 'cart A'),
 ("nm(teamQuota.teamBIds) + '): ' + bStr + '</div>'", "nm(teamQuota.teamBIds) + '): ' + bStr + bgTqLine(bgTqTotals((teamQuota.teamBIds || []).map(id => ({ id: id })), teamQuota), !!g.finishedAt) + '</div>'", 'cart B'),
 (".bg-scrr-vs{align-self:center;", ".bg-tqt{display:block;font-size:12px;line-height:1.35;color:var(--bg-text-muted);white-space:normal;margin-top:2px}.bg-tqt i{font-style:normal;color:var(--bg-text);font-weight:700}\n.bg-scrr-vs{align-self:center;", 'css'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgTqTotals(' in s: print('already applied:', f); continue
    for old, new, name in EDITS:
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
