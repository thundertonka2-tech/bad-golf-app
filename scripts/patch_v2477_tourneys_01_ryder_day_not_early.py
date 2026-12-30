#!/usr/bin/env python3
"""v2477 tourneys 01. A finished Ryder Cup day (6 holes best ball, 6 scramble, 6 alternate shot) was taken for a day that ended early: only the best-ball holes have a score per player, so the page said
"Scored on holes 1-6 (ended early)" and the day's Closest to the Pin, Skins and Long pools threw away holes 7-18. A hole with a team score now counts as played. End the day early works on a team-ball day too.
The pools that need a score of one's own (Low Net, GIRs, Putts, Skins, Birdie Bump, Nassau, Quota, Stableford) keep counting such a day on its own-ball holes, exactly as before."""
R = [
 ("function bgT2DayCommonHoles(rows, day) {", "function bgTeamHoleIn(g, h) {   // v2477: a hole played with one ball a side -- true / false = its team scores are in / not in; null = everyone plays his own ball there\n  try {\n    const c = g && g.games; if (!c) return null;\n    if (c.scramble) { const hd = (g.scrambleData || {})[h]; return !!(hd && hd.teamA != null && (hd.teamB != null || c.scramble.teamMode === '4man')); }\n    if (c.ryderCup) { const f = getHoleFormat(c.ryderCup, h, roundHoles(g) || 18, g); if (f === 'scramble' || f === 'altshot') { const hd = (g.ryderCupData || {})[h]; return !!(hd && hd.teamA != null && hd.teamB != null); } }\n  } catch (e) {}\n  return null;\n}\nfunction bgT2DayCommonHoles(rows, day, own) {   // own = for the pools that need a score of one's own: a one-ball hole does not count"),
 ("        const hit = g.players.some(p => {\n          if (!p || !p.id) return false;\n          try { if (typeof bgLeftAfter", "        const hit = (!own && bgTeamHoleIn(g, i + 1) === true) || g.players.some(p => {   // v2477\n          if (!p || !p.id) return false;\n          try { if (typeof bgLeftAfter"),
 ("        return eh.map(Number).filter(h => h >= 1 && h <= 18).sort((x, y) => x - y);", "        const _eh = eh.map(Number).filter(h => h >= 1 && h <= 18).sort((x, y) => x - y), _oh = own ? _eh.filter(h => rs.every(x => !(x.games && x.games.ryderCup) || bgTeamHoleIn(x, h) === null)) : _eh;\n        return _oh.length ? _oh : _eh;"),
 ("function bgT2EarlyTrimRows(rows) {", "function bgT2EarlyTrimRows(rows, own) {"),
 ("Object.keys(days).forEach(d => { const c = bgT2DayCommonHoles(rows, d); if (c) { cm[d] = c; any = true; } });", "Object.keys(days).forEach(d => { const c = bgT2DayCommonHoles(rows, d, own); if (c) { cm[d] = c; any = true; } });"),
 ("function t2ComputeFieldSkins(rows, cfg) {\n  rows = bgT2EarlyTrimRows(rows);", "function t2ComputeFieldSkins(rows, cfg) {\n  rows = bgT2EarlyTrimRows(rows, true);"),
 ("function t2ComputeFieldSidePots(rows, cfg) {\n  rows = bgT2EarlyTrimRows(rows);", "function t2ComputeFieldSidePots(rows, cfg) {\n  rows = bgT2EarlyTrimRows(rows, true);"),
 ("function _t2ComputeFieldPointsPool(rows, t, fieldPlayers, kind) {\n  rows = bgT2EarlyTrimRows(rows);", "function _t2ComputeFieldPointsPool(rows, t, fieldPlayers, kind) {\n  rows = bgT2EarlyTrimRows(rows, true);"),
 ("function t2ComputeFieldBirdiePool(rows) { return _bgFlightGeneric(rows,", "function t2ComputeFieldBirdiePool(rows) { return _bgFlightGeneric(bgT2EarlyTrimRows(rows, true),"),
 ("function t2ComputeFieldNassau(rows, cfg) { return _bgFlightGeneric(rows,", "function t2ComputeFieldNassau(rows, cfg) { return _bgFlightGeneric(bgT2EarlyTrimRows(rows, true),"),
 ("        const act = g.players.filter(p => p && p.id && !_left(g, p.id));\n        if (!act.length) return;", "        const _tb = bgTeamHoleIn(g, h + 1); if (_tb !== null) { if (!_tb) ok = false; return; }   // v2477: a team-ball hole has a team score only\n        const act = g.players.filter(p => p && p.id && !_left(g, p.id));\n        if (!act.length) return;"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgTeamHoleIn(' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
