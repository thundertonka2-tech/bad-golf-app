#!/usr/bin/env python3
"""v2474. Tyler 12/29, a Board tile under Other groups' games: "Animals (your group) - Group 1 ... 7 ... Max 0 pts": "does this look right to you?" The 7 was right; the words were not. Another group's game never says "(your group)"; the round's Board lists the other groups of the SAME day (it listed every day's, so your own group from another day came up as "other"); lists that cover the whole tourney say the day; Animals details say what each player won or lost and who ended up holding which animal. Units are untouched. Safe to run twice."""
R = [
 ("function bgPotRowsForRound(g) {\n", "// v2474: a group's game as somebody else's list names it: no \"(your group)\", and the day too when the list covers more than one\nfunction _bgPotGrpNm(pot, rg, multi) { const x = (rg && rg.t2) || {}; return String(pot || '').replace(/\\s*\\(your group\\)\\s*$/i, '') + ' \\u2014 ' + (multi ? 'Day ' + (x.day || 1) + ' \\u00b7 ' : '') + 'Group ' + (x.group || '?'); }\nfunction bgPotRowsForRound(g) {\n"),
 ("pr.pot = String(pr.pot).replace(/\\s*\\(your group\\)\\s*$/i, '') + ' — Group ' + ((_rg.t2 && _rg.t2.group) || '?');", "pr.pot = _bgPotGrpNm(pr.pot, _rg, (Number(t.num_days) || 1) > 1);"),
 ("        if (!rg || rg.code === g.code) return;   // this cart's games already lead the screen\n", "        if (!rg || rg.code === g.code) return;   // this cart's games already lead the screen\n        if ((Number((rg.t2 || {}).day) || 1) !== (Number((g.t2 || {}).day) || 1)) return;   // v2474: the groups out the same day\n"),
 ("            pr.pot = pr.pot + ' — Group ' + ((rg.t2 && rg.t2.group) || '?');\n            other.push(pr);", "            pr.pot = _bgPotGrpNm(pr.pot, rg, false);\n            other.push(pr);"),
 ("bgPotRowsForRound(rg).forEach(pr => { pr.pot = pr.pot + ' — Group ' + ((rg.t2 && rg.t2.group) || '?'); potRows.push(pr); });", "bgPotRowsForRound(rg).forEach(pr => { pr.pot = _bgPotGrpNm(pr.pot, rg, (Number(t.num_days) || 1) > 1); potRows.push(pr); });"),
 ("forEach(pr => { pr.pot = pr.pot + ' \\u2014 Group ' + ((rg.t2 && rg.t2.group) || '?'); rows.push(pr); });", "forEach(pr => { pr.pot = _bgPotGrpNm(pr.pot, rg, false); rows.push(pr); });"),
 ("_bgPotTableHtml(bgPotRowsForRound(_bgEvpPrivRound(g)), head)", "_bgPotTableHtml((bgPotRowsForRound(_bgEvpPrivRound(g)) || []).map(pr => { pr.pot = String(pr.pot).replace(/\\s*\\(your group\\)\\s*$/i, ''); return pr; }), head)"),
 ("          detail = topPts(R.animals.points, 'pts');\n          try {   // v1772: who holds what\n", "          detail = getParticipants(g, (_grpK ? g.groupGames : g.games).animals || {}).map(p => [first(p.id), Number(gm.money[p.id]) || 0]).sort((a, b) => b[1] - a[1]).map(x => x[0] + ' ' + (x[1] > 0 ? '+' : x[1] < 0 ? '\\u2212' : '') + _bgPotMoneyFmt(x[1])).join(' \\u00b7 ');   // v2474: \"Max 0 pts\" said nothing about the 7 he won\n          try {   // v1772: who holds what\n"),
 ("map(k => (_AN[k] ? _AN[k].emoji : '') + ' ' + _h[k].ids.map(id => { const p = (g.players || []).find(x => x.id === id); return p ? String(p.name || '').split(/\\s+/)[0] : '?'; }).join('&'));\n            if (_hs.length) detail = [detail, _hs.join(' · ')]", "map(k => bgT(_AN[k] ? _AN[k].name : k) + ': ' + _h[k].ids.map(id => first(id) || '?').join(' & '));\n            if (_hs.length) detail = [detail, bgT('Held at the end') + ' \\u2014 ' + _hs.join(' · ')]"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function _bgPotGrpNm' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    assert s.count('v2026.11.2473') == 2; s = s.replace('v2026.11.2473', 'v2026.11.2474')
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
