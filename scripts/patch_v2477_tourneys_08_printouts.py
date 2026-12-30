#!/usr/bin/env python3
"""v2477 tourneys 08. Printouts: a plus handicap printed as (-2) (now +2); "off the lowest handicap" was measured from each group's own low man on the paper scorecard, and from the whole field's in the round (v2253), so the printed strokes were wrong;
"Team A / Team B" could print on a tourney without two teams."""
R = [
 ("team: m.team || p.team || null, tee: _tl", "team: t2NoSides(t) ? null : (m.team || p.team || null), tee: _tl"),
 ("    { const _bo = bgApplyHcpBasis(ms.map(p => p.raw), rules.basis, pct, !!rules.noHandicaps); ms.forEach((p, i) => { p.play = _bo[i].hcp; }); }", "    { const _bo = bgApplyHcpBasis(ms.map(p => p.raw), rules.basis, pct, !!rules.noHandicaps, _low); ms.forEach((p, i) => { p.play = _bo[i].hcp; }); }"),
 ("  const grp = groups.map(g => {\n    const ms = (members[g.id] || [])", "  let _low = null;   // v2477: the whole field's low man, as t2LaunchDayRounds (v2253)\n  try { if (rules.basis === 'lowest' && !rules.noHandicaps && !t2IsBracket(t)) { const _c = []; groups.forEach(g => (members[g.id] || []).forEach(m => { const p = pById[m.tournament_player_id]; if (p) _c.push(Number(_t2CourseHcpAtLaunch(parseFloat(p.handicap) || 0, teeMap[m.tournament_player_id] || '', bgHcpTees(rules, (sc && sc.tees) || []), pars, p.display_name))); })); const _f = _c.filter(isFinite); if (_f.length) _low = { ch: Math.min.apply(null, _f), n: _f.length }; } } catch (e) { _low = null; }\n  const grp = groups.map(g => {\n    const ms = (members[g.id] || [])"),
 ("p.name + '  (' + p.raw + ')'", "p.name + '  (' + _bgTxHcpTxt(p.raw) + ')'"),
 ("p.name + '  (' + p.play + ')'", "p.name + '  (' + _bgTxHcpTxt(p.play) + ')'"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "v2477: the whole field's low man" in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
