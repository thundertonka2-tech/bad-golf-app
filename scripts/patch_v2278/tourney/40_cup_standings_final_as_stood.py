#!/usr/bin/env python3
# v2278 (tourney) 40 -- Tyler 12/12 18:57: once the cup pool has paid "as it stood" (the day is over and a match never
# finished, v2271 decision 2), Cup standings shows that standing as the final cup score.
#  Before: Cup standings kept printing decided points with the standing in brackets ("1 (1.5)") and "Numbers in ( )
#  include matches still on the course" -- although the prize pool had already been paid on the bracketed figure.
#  Now: under exactly the condition the pool uses (not every cart finished, every started day over by
#  bgT2EventPlayOver, and somebody has posted a score) the tiles show the as-it-stood points as the score, the teams
#  are ranked on it, the heading line ("X leads" / "Tied at the top") reads it, the unfinished match lines lose their
#  "(live)" tag, and the note reads "Unfinished matches counted as they stood". While a day is still being played,
#  and when every cart finished, nothing changes. Display only: t2ComputeStandings' final / proj numbers are untouched
#  (it only adds an asStood flag and orders the ranked list by the standing), so no payout moves.
#   python3 40_cup_standings_final_as_stood.py golf-app.html www/index.html
import sys
EDITS = [
("    })).sort((x, y) => (y.final - x.final) || (y.proj - x.proj));\n  } catch (e) { res.ranked = []; }\n  return res;\n}",
 "    })).sort((x, y) => (y.final - x.final) || (y.proj - x.proj));\n  } catch (e) { res.ranked = []; }\n"
 "  // v2278 (Tyler 12/12): the day is over but a cart never finished -> the cup pool paid on the standing (v2271), so the\n"
 "  // screens show the standing as the score. Same condition as the pool: every started day over, a score posted.\n"
 "  try {\n"
 "    const _rs = Object.keys(_t2RoundByCode).map(c => _t2RoundByCode[c]).filter(g => g && Array.isArray(g.players) && g.players.length);\n"
 "    const _allIn = _rs.every(g => !!g.finishedAt || _t2IsNoShowRound(g));\n"
 "    const _any = _rs.some(g => (g.players || []).some(pl => { const sc = (pl && g.scores && g.scores[pl.id]) || []; for (let h = 0; h < 18; h++) { if (sc[h] != null) return true; } return false; }) || !!(g.scrambleData && Object.keys(g.scrambleData).length));\n"
 "    if (_rs.length && !_allIn && _any) { const _po = bgT2EventPlayOver(_rs.map(g => ({ data: g }))); if (_po && _po.over) { res.asStood = true; res.ranked = (res.ranked || []).slice().sort((x, y) => (y.proj - x.proj) || (y.final - x.final)); } }\n"
 "  } catch (e) {}\n"
 "  return res;\n}",
 'flag'),
("function _t2CupDayTableHtml(t, standings, days, opts) {\n  try {\n    if (!t || !standings || !standings.anyRounds) return '';\n",
 "function _t2CupDayTableHtml(t, standings, days, opts) {\n  try {\n    if (!t || !standings || !standings.anyRounds) return '';\n"
 "    // v2278 (Tyler 12/12): the cup pool paid as it stood -> draw the standing as the score (a copy; the caller's numbers are untouched)\n"
 "    if (standings.asStood) { const _p = {}; Object.keys(standings.points || {}).forEach(k => { const e = standings.points[k] || {}; _p[k] = Object.assign({}, e, { final: e.proj || 0 }); });\n"
 "      standings = Object.assign({}, standings, { points: _p, anyLive: false, _asStood: true, lines: (standings.lines || []).map(l => (l && !l.final) ? Object.assign({}, l, { final: true }) : l) }); }\n",
 'table reads the standing'),
("    if (standings.anyLive) h += '<div class=\"small-text\" style=\"color:var(--text-muted);margin-top:2px\">Numbers in ( ) include matches still on the course.</div>';",
 "    if (standings.anyLive) h += '<div class=\"small-text\" style=\"color:var(--text-muted);margin-top:2px\">Numbers in ( ) include matches still on the course.</div>';\n"
 "    if (standings._asStood) h += '<div class=\"small-text bg-cup-asstood\" style=\"color:var(--text-muted);margin-top:2px\">Unfinished matches counted as they stood</div>';   // v2278",
 'note'),
("    const _tie = _cs.ranked && _cs.ranked.length > 1 && _cs.ranked[1].final === _lead.final;\n",
 "    const _csSc = x => (x ? (_cs.asStood ? x.proj : x.final) : 0) || 0;   // v2278: the standing is the score once the pool paid on it\n"
 "    const _tie = _cs.ranked && _cs.ranked.length > 1 && _csSc(_cs.ranked[1]) === _csSc(_lead);\n",
 'heading tie'),
("(_lead && _lead.final > 0 ? (_tie ? 'Tied at the top' : t2esc(_lead.name) + ' leads') : 'No points decided yet')",
 "(_lead && _csSc(_lead) > 0 ? (_tie ? 'Tied at the top' : t2esc(_lead.name) + ' leads') : 'No points decided yet')",
 'heading lead'),
]
TAG = '40_cup_standings_final_as_stood'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
