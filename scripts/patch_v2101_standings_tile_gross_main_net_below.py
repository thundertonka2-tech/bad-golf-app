#!/usr/bin/env python3
# v2026.11.2101 -- Tyler, 11/29: Steve's tile read -2 "and it seemed like that was off. I think he was even at the
# time." It was his NET to par (the tile switched to net whenever anyone on the card got strokes, with no label).
# "Main number should always be gross with net below it."
#   - the big number is gross to par through the holes played, always;
#   - the line under it leads with net to par ("Net -3 . 64 gross") when the card has strokes;
#   - the place (1, T2 ...) follows the big number, so it ranks by gross too;
#   - net (and the HCP figure, the stroke dots and the per-hole net on the tile) use the handicap % of the game
#     being played -- 85% at Sr Sunday -- instead of always the full handicap.
import io
OLD_V, NEW_V = 'v2026.11.2100', 'v2026.11.2101'
def patch(path):
    src = io.open(path, encoding='utf-8', newline='').read()
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    def rep(name, old, new):
        nonlocal src
        c = src.count(old); assert c == 1, (path, name, c)
        src = src.replace(old, new)
    rep('rank', "    // Rank: net to par when anyone gets strokes, gross otherwise; a player with no score sits at the bottom in card order.\n    const val = r => (M.net ? r.netPar : r.grossPar);",
        "    // v2101 (Tyler): the big number is ALWAYS gross to par, and the place follows it. (Was net to par whenever anyone got strokes.)\n    // A player with no score sits at the bottom in card order.\n    const val = r => r.grossPar;")
    rep('sub', "const strokeSub = !r.thru ? T('No scores yet') : (r.gross + ' ' + T('gross') + (M.net && r.net !== r.gross ? ' · ' + r.net + ' ' + T('net') : ''));",
        "const strokeSub = !r.thru ? T('No scores yet') : ((M.net && r.hcp != null ? T('Net') + ' ' + bgScStandToPar(r.netPar) + ' · ' : '') + r.gross + ' ' + T('gross'));   // v2101: net to par under the gross number")
    # ---- net on the tile uses the handicap % of the game being played (Tyler: "Percentage of the game being played") ----
    rep('pct-fn', "function bgScStandModel(g) {\n",
        "// v2101: the handicap % the tile's net is worked at. A tournament round: its main game's own %. Any other round:\n"
        "// the % the net games on the card share; when they do not share one (or none sets one), the round's own handicaps.\n"
        "function bgScStandGamePct(g) {\n"
        "  try {\n"
        "    if (!g || (g.hcpRules && g.hcpRules.noHandicaps)) return null;\n"
        "    const pctOf = c => (c && typeof c === 'object' && c.net !== false && c.hcpPct != null && c.hcpPct !== '' && isFinite(Number(c.hcpPct)) && Number(c.hcpPct) >= 0) ? Number(c.hcpPct) : null;\n"
        "    const games = Object.assign({}, (g.groupGames && typeof g.groupGames === 'object') ? g.groupGames : {}, (g.games && typeof g.games === 'object') ? g.games : {});\n"
        "    const main = g.t2 && g.t2.format ? pctOf(games[g.t2.format]) : null;\n"
        "    if (main != null) return main;\n"
        "    const set = new Set();\n"
        "    Object.keys(games).forEach(k => { const c = games[k]; const list = (c && Array.isArray(c.instances) && c.instances.length) ? c.instances : [c]; list.forEach(x => { const v = pctOf(x); if (v != null) set.add(v); }); });\n"
        "    return set.size === 1 ? Array.from(set)[0] : null;\n"
        "  } catch (e) { return null; }\n"
        "}\n"
        "function bgScStandModel(g) {\n")
    rep('pct-use0', "    (g.players || []).forEach((p, order) => {\n      if (!p) return;\n      const arr = (g.scores && g.scores[p.id]) || [];\n      const gross = p.playsGross === true || noH || !g.sis;\n      const hcp = gross ? null : Math.round(Number((typeof effectiveHcp === 'function') ? effectiveHcp(p, g.hcpRules) : (p.hcp || 0)) || 0);",
        "    const _gp = bgScStandGamePct(g); M.gamePct = _gp;\n"
        "    const _tileHcp = p => { try { return (_gp != null) ? bgHcpPct(bgFullCourseHcp(p, g.hcpRules), _gp) : effectiveHcp(p, g.hcpRules); } catch (e) { return Number(p.hcp) || 0; } };\n"
        "    (g.players || []).forEach((p, order) => {\n      if (!p) return;\n      const arr = (g.scores && g.scores[p.id]) || [];\n      const gross = p.playsGross === true || noH || !g.sis;\n      const _ph = gross ? 0 : _tileHcp(p);\n      const hcp = gross ? null : Math.round(Number(_ph) || 0);")
    rep('pct-txt', "hcpTxt: noH ? '' : (p.playsGross === true ? 'Gross' : 'HCP ' + (hcp == null ? 0 : hcp)), thru: 0,", "hcpTxt: noH ? '' : (p.playsGross === true ? 'Gross' : 'HCP ' + (hcp == null ? 0 : hcp) + ((_gp != null && _gp !== 100 && !gross) ? ' (' + _gp + '%)' : '')), thru: 0,")
    rep('pct-st', "try { st = (!gross && si != null) ? (strokesOnHole(effectiveHcp(p, g.hcpRules), si, par, g.hcpRules) || 0) : 0; } catch (e) { st = 0; }\n        const s = arr[i];", "try { st = (!gross && si != null) ? (strokesOnHole(_ph, si, par, g.hcpRules) || 0) : 0; } catch (e) { st = 0; }\n        const s = arr[i];")
    rep('pct-ns', "ns = netHoleScore(s, effectiveHcp(p, g.hcpRules), si, par, g.hcpRules); } catch (e) { ns = s; }\n        R.holes[i] = {", "ns = netHoleScore(s, _ph, si, par, g.hcpRules); } catch (e) { ns = s; }\n        R.holes[i] = {")

    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print('patched', path)
for p in ('golf-app.html', 'www/index.html'):
    patch(p)
