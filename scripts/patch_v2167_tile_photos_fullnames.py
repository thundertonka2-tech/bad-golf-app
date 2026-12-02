import sys
def patch(path):
    s = open(path, encoding='utf-8').read()
    E = []
    E.append(("function bgRtOthersFromLine(line, skip) {", """/* v2167 (Tyler: completed tournament rounds "not pulling the profile pic"): score lines carry FIRST names
   ("Steve 73"), photos are found by full name. Resolve a line name against the round's own player list
   ("Tyler OConnor, Steve Smith, ..."): an exact match, else the one player whose first name it is. */
function bgRtResolveFull(nm, players) {
  try {
    const n = String(nm || '').trim(); if (!n || !players) return n;
    const list = (Array.isArray(players) ? players.map(p => (p && typeof p === 'object') ? (p.name || '') : p) : String(players).split(',')).map(x => String(x || '').trim()).filter(Boolean);
    const lo = n.toLowerCase();
    const ex = list.find(x => x.toLowerCase() === lo); if (ex) return ex;
    const hit = list.filter(x => x.toLowerCase().split(/\\s+/)[0] === lo || x.toLowerCase().indexOf(lo + ' ') === 0);
    return hit.length === 1 ? hit[0] : n;
  } catch (e) { return String(nm || ''); }
}
function bgRtOthersFromLine(line, skip, players) {""", 'resolver'))
    E.append(("""  return rest.map((x, i) => ({ name: (firsts.filter(f => f === firsts[i]).length > 1) ? x.name : firsts[i], full: x.name, gross: x.gross }));
}""", """  return rest.map((x, i) => ({ name: (firsts.filter(f => f === firsts[i]).length > 1) ? x.name : firsts[i], full: bgRtResolveFull(x.name, players), gross: x.gross }));
}""", 'full'))
    E.append(("""  try { avs = others.slice(0, 4).map(x => bgAvCircleHtml({ name: x.full || x.name }, 'bg-rt-av', 'bg-rt-av-photo')).join(''); } catch (e) { avs = ''; }""",
              """  try { avs = others.slice(0, 4).map(x => bgAvCircleHtml({ name: bgRtResolveFull(x.full || x.name, o.players) }, 'bg-rt-av', 'bg-rt-av-photo')).join(''); } catch (e) { avs = ''; }   // v2167: o.players resolves first names (team lines too)""", 'tile'))
    E.append(("""bgRtOthersFromLine(rec.scoreLine, player && player.name) : null;""", """bgRtOthersFromLine(rec.scoreLine, player && player.name, rec.players) : null;""", 'friend'))
    E.append(("""        const _oth = unfinished ? null : bgRtOthersFromLine(r.scoreLine);
        _htmlR = bgRoundTileHtml({ when: r.createdAt || r.updatedAt, course: String(r.course == null ? '' : r.course), courseId: r.courseId || '', type: _tyR,""",
              """        const _oth = unfinished ? null : bgRtOthersFromLine(r.scoreLine, null, r.players);
        _htmlR = bgRoundTileHtml({ when: r.createdAt || r.updatedAt, course: String(r.course == null ? '' : r.course), courseId: r.courseId || '', type: _tyR, players: r.players,""", 'recent'))
    E.append(("""      const _oth = (!_sim && _rec && _rec.scoreLine) ? bgRtOthersFromLine(_rec.scoreLine) : null;""",
              """      const _oth = (!_sim && _rec && _rec.scoreLine) ? bgRtOthersFromLine(_rec.scoreLine, null, _rec.players) : null;""", 'past'))
    E.append(("""        gross: (!_sim && s.gross != null) ? s.gross : null, others: _oth, subHtml: _subP, tapCls: 'past-row-tap' }));""",
              """        gross: (!_sim && s.gross != null) ? s.gross : null, others: _oth, subHtml: _subP, tapCls: 'past-row-tap', players: _rec && _rec.players }));""", 'past2'))
    E.append(("""        gross: (!_simF && s.gross != null) ? s.gross : null, others: _othF, subHtml: _subF }));""",
              """        gross: (!_simF && s.gross != null) ? s.gross : null, others: _othF, subHtml: _subF, players: rec && rec.players }));""", 'friend2'))
    for o, n, nm in E:
        c = s.count(o); assert c == 1, (path, nm, c); s = s.replace(o, n)
    s = s.replace('<!--BGVER=v2026.11.2166-->', '<!--BGVER=v2026.11.2167-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2166';", "const BG_BUILD = 'v2026.11.2167';", 1)
    assert 'BGVER=v2026.11.2167' in s and "BG_BUILD = 'v2026.11.2167'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
