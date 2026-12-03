# v2186: where the cap applies. A casual round: its whole total (all its games are its own). A tournament cart: its
# OWN games only (the group-games view, flagged _grpView), so field pools and cross bets are never capped and the event
# total (which settles each cart's own games on that same view) caps the same way the cart's board does.
import sys
root = sys.argv[1]
EDITS = [
 ("""    if (g && !g._noGroupGames) {
      const _cap = bgUnitCapOf(g);""",
  """    if (g && (g._grpView || (!g._noGroupGames && !(g.t2 && typeof g.t2 === 'object')))) {
      const _cap = bgUnitCapOf(g);""", 'scope'),
 ("""    sub.games = g.groupGames; sub._noGroupGames = true;
    // v2002 (matrix TOURNEY-4)""", """    sub.games = g.groupGames; sub._noGroupGames = true; sub._grpView = true;   // v2186: Unit restrictions cap this view
    // v2002 (matrix TOURNEY-4)""", 'view flag'),
 ("""      if (!sub) { sub = {}; for (const k in g) { if (k === 'games' || k === 'groupGames') continue; sub[k] = g[k]; } sub.games = g.groupGames; sub._noGroupGames = true; }""",
  """      if (!sub) { sub = {}; for (const k in g) { if (k === 'games' || k === 'groupGames') continue; sub[k] = g[k]; } sub.games = g.groupGames; sub._noGroupGames = true; sub._grpView = true; }""", 'fallback flag'),
]
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        n = s.count(old); assert n == 1, (f, name, n); s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
