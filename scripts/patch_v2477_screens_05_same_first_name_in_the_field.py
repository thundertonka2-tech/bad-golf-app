#!/usr/bin/env python3
"""v2477 screens 05. Two players with the same first name in DIFFERENT groups both read "Chris" on the whole-field score tiles (Score screen, leaderboard, event page) and on the
match tiles. In one group the app already writes "Chris A." and "Chris U."; now it does the same across the tourney. Names only: ids, order and scores are untouched. Safe to run twice."""
R = [
 ("function _bgCupNames(ps, all) {", """// v2477: the same first name in two groups gets the app's own initial, as it already does inside one group. Copies without an id: two rounds may use the same seat ids.
function bgFieldFirstNames(M) { try { const L = M.rows.filter(r => r && r.p), C = L.map(r => Object.assign({}, r.p, { id: undefined })); L.forEach((r, i) => { const n = displayFirst(C[i], C); if (n && n !== r.name && _bgFirstRaw(C[i]) !== 'Private' && r.name === _bgFirstRaw(C[i])) r.name = n; }); } catch (e) {} return M; }
function _bgCupAll(t, g) { const own = (g && g.players) || []; try { const id = String((t && t.id) || (g && g.t2 && g.t2.tournamentId) || ''), D = _bgEvp && String(_bgEvp.tid) === id && _bgEvp.data, L = (window._bgT2PlayersCache || {})[id] || (D && D.players) || [], k = s => normalizeNameSegment(String(s || '')), have = new Set(own.map(p => k(p && p.name))); return own.concat(L.filter(x => x && x.display_name && !have.has(k(x.display_name)) && !/^private\\b/i.test(x.display_name)).map(x => ({ name: x.display_name }))); } catch (e) { return own; } }
function _bgCupNames(ps, all) {"""),
 ("B = _bgCupPlayers(g, m.ib), all = (g && g.players) || [];", "B = _bgCupPlayers(g, m.ib), all = _bgCupAll(t, g);"),
 ("(ri + 1) * 100) + (r.order || 0); M.rows.push(r); }); });\n    const val = r => r.grossPar;", "(ri + 1) * 100) + (r.order || 0); M.rows.push(r); }); }); bgFieldFirstNames(M);\n    const val = r => r.grossPar;"),
 ("if (m.net) M.net = true; (m.rows || []).forEach(r => { r.id = String(rg.code || ri) + ':' + r.id; r.order = ri * 100 + (r.order || 0); M.rows.push(r); }); });\n", "if (m.net) M.net = true; (m.rows || []).forEach(r => { r.id = String(rg.code || ri) + ':' + r.id; r.order = ri * 100 + (r.order || 0); M.rows.push(r); }); }); bgFieldFirstNames(M);\n"),
 ("bgScStandModel(rg); (m.rows || []).forEach(r => { r.id = String(rg.code || ri) + ':' + r.id; r.order = ri * 100 + (r.order || 0); M.rows.push(r); }); });\n", "bgScStandModel(rg); (m.rows || []).forEach(r => { r.id = String(rg.code || ri) + ':' + r.id; r.order = ri * 100 + (r.order || 0); M.rows.push(r); }); }); bgFieldFirstNames(M);\n"),
]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if all(b in s for a, b in R): print('already applied', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
