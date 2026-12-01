#!/usr/bin/env python3
"""v2137 (Tyler 12/01): "can you remove the little calendar icon here?" -- the calendar emoji at the
start of the sub line on Home's upcoming round tiles (scheduled rounds, open rounds, tee-time days,
tournament days, league weeks). The tile's date block already shows the day."""
import sys
EDITS = [
("          sub: '📅 ' + dt + (t.time ? ' · ' + fmtClock12(t.time) : '') + (function () {", "          sub: dt + (t.time ? ' · ' + fmtClock12(t.time) : '') + (function () {", 'scheduled'),
("            sub: '\\uD83D\\uDCC5 ' + dt + (t.time ? ' \\u00B7 ' + fmtClock12(t.time) : '') + ' \\u00B7 OPEN", "            sub: dt + (t.time ? ' \\u00B7 ' + fmtClock12(t.time) : '') + ' \\u00B7 OPEN", 'open'),
("          sub: '📅 ' + dstr + ' · ' + sum.count + ' tee times", "          sub: dstr + ' · ' + sum.count + ' tee times", 'teetimes'),
("              sub: '📅 ' + _dLbl(_day.play_date) + (_tee ? ' · ' + _tee : '') + ' · ' + (ev.name || 'Tournament')", "              sub: _dLbl(_day.play_date) + (_tee ? ' · ' + _tee : '') + ' · ' + (ev.name || 'Tournament')", 'tourney'),
("                sub: '📅 ' + (w.date ? _dLbl(w.date) : 'Week ' + w.week_number)", "                sub: (w.date ? _dLbl(w.date) : 'Week ' + w.week_number)", 'league'),
("<!--BGVER=v2026.11.2136-->", "<!--BGVER=v2026.11.2137-->", 'bgver'),
("const BG_BUILD = 'v2026.11.2136';", "const BG_BUILD = 'v2026.11.2137';", 'build'),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{p}: {name}: {s.count(o)}"; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
