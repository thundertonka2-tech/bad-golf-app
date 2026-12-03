import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
# v2182 Tyler decision Q12: in an event the scorecard tiles rank by the EVENT's format -- a net event by net to par, a
# gross event by gross to par -- on every screen (Score, Board, Round complete, Event Leaderboard, Games sheet). Before:
# Score / Board / Round complete ranked by gross (v2101) and the Games sheet / Event Leaderboard by net (v2110).
# The event is gross when it plays without handicaps or its format game is set gross; otherwise net.
# The big number on the tile is still gross to par (v2101); the net to par is on the line under it.
apply([
("function bgScStandModel(g) {\n",
 "// v2182 Tyler decision Q12: true = the event ranks by net, false = by gross, null = not an event round (unchanged)\n"
 "function bgEvRankNet(g) {\n"
 "  try {\n"
 "    if (!g || !g.t2 || !g.t2.tournamentId) return null;\n"
 "    if (g.hcpRules && g.hcpRules.noHandicaps) return false;\n"
 "    const keys = (typeof _T2_FMT_GAMES !== 'undefined' && _T2_FMT_GAMES[String(g.t2.format || '').toLowerCase()]) || [];\n"
 "    for (let i = 0; i < keys.length; i++) { const c = (g.games || {})[keys[i]]; if (c && typeof c === 'object' && typeof c.net === 'boolean') return c.net; }\n"
 "    return true;\n"
 "  } catch (e) { return null; }\n"
 "}\n"
 "function bgScRankBy(g, M) {\n"
 "  try {\n"
 "    const net = bgEvRankNet(g); if (net == null || !M || !Array.isArray(M.rows)) return M;\n"
 "    if (net) return bgScStandRankNet(M);\n"
 "    const val = r => r.grossPar;\n"
 "    M.rows.sort((a, b) => ((a.thru ? 0 : 1) - (b.thru ? 0 : 1)) || (a.thru ? ((val(a) - val(b)) || (a.netPar - b.netPar)) : 0) || (a.order - b.order));\n"
 "    let prev = null, place = 0;\n"
 "    M.rows.forEach((r, i) => { if (!r.thru) { r.rank = ''; r.place = null; return; } if (prev == null || val(r) !== prev) { place = i + 1; prev = val(r); } r.place = place; });\n"
 "    M.rows.forEach(r => { if (!r.thru) return; const tied = M.rows.filter(x => x.thru && x.place === r.place).length > 1; r.rank = (tied ? 'T' : '') + r.place; });\n"
 "  } catch (e) {}\n"
 "  return M;\n"
 "}\n"
 "function bgScStandModel(g) {\n"),
("    M.rows.forEach(r => { r.big = r.thru ? bgScStandToPar(val(r)) : '—'; });\n  } catch (e) {}\n  return M;\n}",
 "    M.rows.forEach(r => { r.big = r.thru ? bgScStandToPar(val(r)) : '—'; });\n"
 "    try { if (bgEvRankNet(g) != null) bgScRankBy(g, M); } catch (e) {}   // v2182 Tyler decision Q12: an event ranks by its format\n"
 "  } catch (e) {}\n  return M;\n}"),
("    M.rows.forEach(r => { if (!r.thru) r.big = '—'; });\n    return M;",
 "    M.rows.forEach(r => { if (!r.thru) r.big = '—'; });\n"
 "    try { bgScRankBy(g, M); } catch (e) {}   // v2182 Tyler decision Q12: the whole field ranks by the event's format\n"
 "    return M;"),
("    M.rows.forEach(r => { r.big = r.thru ? bgScStandToPar(val(r)) : '—'; });\n    return M;",
 "    M.rows.forEach(r => { r.big = r.thru ? bgScStandToPar(val(r)) : '—'; });\n"
 "    try { bgScRankBy(g, M); } catch (e) {}   // v2182 Tyler decision Q12: the whole field ranks by the event's format\n"
 "    return M;"),
("if (!M) M = bgScStandModel(g); bgScStandRankNet(M); M._field = field; }",
 "if (!M) M = bgScStandModel(g); if (bgEvRankNet(g) === false) bgScRankBy(g, M); else bgScStandRankNet(M); M._field = field; }   // v2182 Tyler decision Q12: a gross event ranks by gross"),
("M = FM || bgScStandModel(g); if (!FM) bgScStandRankNet(M); }",
 "M = FM || bgScStandModel(g); if (!FM && bgEvRankNet(g) == null) bgScStandRankNet(M); }   // v2182 Tyler decision Q12: an event's own card is already ranked by its format"),
], '03_q12_rank_by_event_format')
