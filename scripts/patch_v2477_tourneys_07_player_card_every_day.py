#!/usr/bin/env python3
"""v2477 tourneys 07. The tourney card of a player who does not run the event was built from one group: his first day's. On a tourney of more than one day, Day 2 on read "Scheduled" while it was being played, with no Join now; the team score,
each day's score and the day's pools were worked out from his own group alone ("Final 1 - 0" after his first match, a Long Putt winner who had been beaten). The card now has every day and the whole field's figures. He still sees only his own
group's tile and his own tee time, as before."""
R = [
 ("      const one = await _t2MyGroupInfo(t, { days: _daysFor(t) });\n      return one ? [one] : [];", "      const all = (await _t2AllGroupsInfo(t, { days: _daysFor(t), field: true })) || [];   // v2477: his group of every day, and the whole field for the scores\n      return all.some(i => i && i.isMine) ? all : [];"),
 ("    const _agRowByCode = {};\n    if (_agCodes.length) {\n      const _u = [...new Set(_agCodes)];", "    const _agRowByCode = {};\n    if (opts && opts.field && _agCodes.length) { try { const _fr = await _t2FetchFieldRounds(t); ((_fr && !_fr.error && _fr.data) || []).forEach(r => { const c = r && r.data && r.data.code; if (c) _agRowByCode[c] = { code: c, data: r.data }; }); } catch (e) {} }   // v2477: a player reads the event's rounds the way the leaderboard does\n    if (_agCodes.some(c => !_agRowByCode[c])) {\n      const _u = [...new Set(_agCodes)].filter(c => !_agRowByCode[c]);"),
 ("    const _grpFold = (info, inDay) => {\n", "    const _mineOnly = !t2CanManage(t), _shown = i => !!i && (!_mineOnly || i.isMine);   // v2477: a player sees his own group's tile; the scores count the whole field\n    const _grpFold = (info, inDay) => {\n      if (!_shown(info)) return '';\n"),
 ("const _ts = st.gs.map(i => i && i.teeTime)", "const _ts = st.gs.filter(_shown).map(i => i && i.teeTime)"),
 ("infoArr.forEach(i => { if (i && i.teeTime) { const d = Number(i.day) || 1; (_byDay[d]", "infoArr.filter(_shown).forEach(i => { if (i && i.teeTime) { const d = Number(i.day) || 1; (_byDay[d]"),
 ("    const _nGrp = infoArr.length;\n", "    const _nGrp = _mineOnly ? 0 : infoArr.length;\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'his group of every day, and the whole field for the scores' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
