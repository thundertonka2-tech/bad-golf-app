#!/usr/bin/env python3
"""v2477 games 02: the game tabs on the scorecards (v2453).
 a. a round loaded again (another phone saved, app reopened) rounded a half unit by the rule before v2446 on a game's tab: +12 where the settle says +13. The tab now passes the round.
 b. a tourney group whose only games are its own had no game tabs and no Units tab at all.
 c. a group's own Match in a tourney had no Match tab.
 d. a second Quota game on the card (Kevin v Roland beside Tyler v Kevin): Roland was missing from the Quota tab."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBS = [
 ("    const W = bgNetsWhole(totBy, g.players), ring = {}, b0 = _bgUnitsBaseKey(uk || '');", "    const W = bgNetsWhole(totBy, g.players, g), ring = {}, b0 = _bgUnitsBaseKey(uk || '');   // v2477: the round's own half-unit rule, also on a copy that was just loaded"),
 ("    if (!g.games || !Object.keys(g.games).length) return null;\n    if (typeof computeAllGameMoney !== 'function' || typeof _bgScoresThrough !== 'function') return null;",
  "    if (!g.games || !(Object.keys(g.games).length || (!g._noGroupGames && g.groupGames && Object.keys(g.groupGames).length))) return null;   // v2477: + a tourney group that only plays its own games\n    if (typeof computeAllGameMoney !== 'function' || typeof _bgScoresThrough !== 'function') return null;"),
 ("    const M = bgMatchCardModel(g); if (M && M.kind !== 'scramble') add('match',",
  "    let M = bgMatchCardModel(g); const gg = (!g._noGroupGames && g.groupGames) || {};\n    if ((gg.match || gg.teamMatch) && !g.games.match && (!M || M.kind === 'match')) { const G = Object.assign({}, g.games); ['match', 'teamMatch'].forEach(k => { if (gg[k] && !G[k]) G[k] = gg[k]; }); M = bgMatchCardModel(Object.assign({}, g, { games: G })) || M; }   // v2477: the group's own match\n    if (M && M.kind !== 'scramble') add('match',"),
 ("    const Q = bgQuotaCardModel(g); if (Q) add('quota', Q.label, 'quota', Q);",
  "    let Q = bgQuotaCardModel(g); if (!Q || !(Q.teams || []).length) bgQuotaExtras(g).concat(gg.quotaMore ? bgQuotaExtras(Object.assign({}, g, { games: gg })) : []).forEach(x => { if (Q && x.players.every(p => Q.rows[p.id])) return; const e = _bgQuotaCardModelBase(x.view); if (!e) return; Q = Q ? Object.assign({}, Q, { rows: Object.assign({}, e.rows, Q.rows) }) : e; });   // v2477: everybody in a second Quota game too\n    if (Q) add('quota', Q.label, 'quota', Q);"),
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
