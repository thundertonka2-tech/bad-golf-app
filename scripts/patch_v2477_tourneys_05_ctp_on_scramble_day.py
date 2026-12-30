#!/usr/bin/env python3
"""v2477 tourneys 05. Closest to the Pin and the Long Putt Pool on a Scramble or Alternate Shot day: the shots were logged and nobody was paid, because only a player with a score of his own was counted as playing. A player whose team has a score that day is in the pool."""
R = [
 ("function _t2FieldLongPuttAll(", "function bgPlayedTeamBall(g, p) {   // v2477: his side has a score on a one-ball hole (scramble / alternate shot)\n  try {\n    const c = g && g.games && (g.games.scramble || g.games.ryderCup), D = c && (g.games.scramble ? g.scrambleData : g.ryderCupData); if (!D || !p) return false;\n    const k = c.teamMode === '4man' ? 'teamA' : (c.teamB || []).indexOf(p.id) >= 0 ? 'teamB' : (c.teamA || []).indexOf(p.id) >= 0 ? 'teamA' : ''; return !!k && Object.keys(D).some(h => D[h] && D[h][k] != null);\n  } catch (e) { return false; }\n}\nfunction _t2FieldLongPuttAll(", 1),
 ("      if (!_any) return;\n", "      if (!_any && !bgPlayedTeamBall(g, p)) return;   // v2477\n", 2),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgPlayedTeamBall(' in s: print('already applied:', f); continue
    for a, b, n in R: assert s.count(a) == n, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
