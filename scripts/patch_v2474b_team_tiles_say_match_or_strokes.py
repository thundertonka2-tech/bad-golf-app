#!/usr/bin/env python3
"""v2474, part 2. Tyler 12/29, a 2v2 Scramble tile that read 4 vs 2, "no units, match play, 12 halved": "What does the 4 and 2 represent. If it's scramble stroke play it should show their scores. If it's match play it should show the score that way." Team tiles: match play shows 2&1 (3 up / 3 down on the way) with the holes won under each side; every other number says what it is (strokes, points). "12 halved" is "12 holes tied"; a tourney's own game no longer says "no units". The Final standings line matches. Run after part 1. Safe to run twice."""
R = [
 ("  const v = x => !S.n ? '\\u2013' : S.k === 'teamQuota' ? (x > 0 ? '+' + x : x < 0 ? '\\u2212' + (-x) : '0') : x;\n  const sd = (T, x, w) => { const h = _bgVsSide(g, T, x, w, cl), q = S.k === 'teamQuota' ? bgTqLine(bgTqTotals(T, raw || calcTeamQuota(g)), S.done) : '';",
  "  const v = (x, k) => !S.n ? '\\u2013' : S.match ? bgTeamMatchTxt(S, k) : S.k === 'teamQuota' ? (x > 0 ? '+' + x : x < 0 ? '\\u2212' + (-x) : '0') : x;   // v2474: match play reads as match play\n  const sub = x => !S.n || S.k === 'teamQuota' ? '' : '<div class=\"bg-scrr-u\">' + (S.match ? x + ' <span>' + (x === 1 ? 'hole won' : 'holes won') + '</span>' : '<span>' + (S.low ? 'strokes' : 'points') + '</span>') + '</div>';\n  const sd = (T, x, w, k) => { const h = _bgVsSide(g, T, v(x, k), w, cl), q = S.k === 'teamQuota' ? bgTqLine(bgTqTotals(T, raw || calcTeamQuota(g)), S.done) : sub(x);"),
 ("sd(S.A, v(S.a), S.side === 'A')", "sd(S.A, S.a, S.side === 'A', 'A')"),
 ("sd(S.B, v(S.b), S.side === 'B')", "sd(S.B, S.b, S.side === 'B', 'B')"),
 (" : 'per player') + '</span>' : '<span>no units</span>'].concat((terms || [])", " : 'per player') + '</span>' : g.t2 && g.t2.tournamentId ? '' : '<span>no units</span>'].filter(Boolean).concat((terms || [])"),
 ("function bgTeamTile(g, key, raw, name, terms, extra) {\n", "function bgTeamMatchTxt(S, k) {   // v2474: one side's match play score: 2&1, 1 up; \"3 up\" / \"3 down\" while it is on\n  if (!S.side) return bgT(S.done ? 'Tied' : 'Even'); if (S.forfeit) return S.done && S.side === k ? bgT('Won') : '\\u2013'; if (S.done) return S.side === k ? S.score : '\\u2013';\n  return S.by + ' ' + bgT(S.side === k ? 'up' : 'down');\n}\nfunction bgHolesTied(n) { return n ? n + (n === 1 ? ' hole tied' : ' holes tied') : ''; }\nfunction bgTeamTile(g, key, raw, name, terms, extra) {\n"),
 ("  return label + ' \\u2014 ' + a + ' ' + v(S.a)", "  if (S.match) return label + ' \\u2014 ' + a + ' v ' + b + ' \\u00b7 ' + who + ' \\u00b7 holes won ' + S.a + '\\u2013' + S.b + (S.done ? '' : ' (thru ' + S.n + ')');   // v2474\n  return label + ' \\u2014 ' + a + ' ' + v(S.a)"),
 ("r.halved ? r.halved + ' halved' : '', c.nextBall", "bgHolesTied(r.halved), c.nextBall"),
 ("c.scoring === 'match' && scramble.holesHalved ? scramble.holesHalved + ' halved' : ''", "c.scoring === 'match' ? bgHolesTied(scramble.holesHalved) : ''"),
 (".bg-scrr-v{font-size:22px;font-weight:800;color:var(--bg-brand)}\n", ".bg-scrr-v{font-size:22px;font-weight:800;color:var(--bg-brand)}\n.bg-scrr-u{font-size:13px;font-weight:600;color:var(--bg-text-muted);text-align:center;line-height:1.2}\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgTeamMatchTxt' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
