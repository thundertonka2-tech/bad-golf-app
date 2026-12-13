#!/usr/bin/env python3
# v2271 (tourney, SET B / money) 33 -- Tyler 12/12 decision 4: a cross bet with a player on a stuck cart is closed out
# as it stands once the day is over (not returned, not left open forever).
#  Before: a cross bet (Match, Nassau, Stroke play, Quota between players on different carts) waited until BOTH
#  players' carts tapped Finish. One cart that never did left the bet "pending" forever.
#  Now: once the day is over by the gate every field pool uses (_t2DayFieldComplete(day, true)), a cart that never
#  tapped Finish is treated by the cross-bet engine exactly as a finished cart, so the engine's own "both rounds are
#  finished" rules close the bet out on the holes both sides have in common:
#   * Match play: decided on the holes both played -- whoever is ahead wins, level is a push;
#   * Stroke play / Quota (one total): settled on the holes both scored (Quota: each quota cut to those holes);
#   * Nassau: a side both players completed is paid; a side that was not played out is "no bet" and Total with only
#     one nine is a push -- Tyler's standing Nassau rule (v957 / v1998), the same as when both carts tap Finish early.
#  While it is still today and a cart is out, nothing changes (still pending). A day on which nobody has posted a score
#  yet (carts launched the night before) is never treated as over. A bet between two finished carts is
#  untouched. Only the "finished" flag the cross engine reads is widened; the forgotten-blank hold still applies only
#  to carts that really tapped Finish.
#   python3 33_cross_bets_day_over.py golf-app.html www/index.html
import sys
EDITS = [
("function _t2EventPdataByDay(rows) {\n  const nmk = s => bgCrossKey(s);\n  const byDay = {};\n",
 "function _t2EventPdataByDay(rows) {\n  const nmk = s => bgCrossKey(s);\n  const byDay = {};\n"
 "  // v2271 (Tyler 12/12 decision 4): which days are over by the shared gate although a cart never tapped Finish\n"
 "  const _doOver = {};\n"
 "  try {\n"
 "    const _doG = {};\n"
 "    (rows || []).forEach(row => { const g = row && row.data ? row.data : row; if (!g || !Array.isArray(g.players) || !g.players.length) return; if (_t2IsNoShowRound(g)) return;\n"
 "      const d = Number((g.t2 && g.t2.day) || 1); const G = _doG[d] || (_doG[d] = { rounds: 0, finished: 0 }); G.rounds++; if (g.finishedAt) G.finished++; const _t = _t2RoundTouchMs(g); if (_t > (G.lastTouch || 0)) G.lastTouch = _t; _t2NoteDayCards(G, g); });\n"
 "    Object.keys(_doG).forEach(d => { _doOver[d] = _doG[d].finished < _doG[d].rounds && (_doG[d].cards || 0) > 0 && !!_t2DayFieldComplete(_doG[d], true); });   // cards > 0: a day nobody has scored on yet (carts launched the night before) is not over\n"
 "  } catch (e) {}\n",
 'days over'),
("      if (!D.seat[k]) D.seat[k] = { key: k, name: p.name, first: (typeof displayFirst === 'function' ? displayFirst(p) : p.name), rid: rid, fin: !!g.finishedAt || _ns,",
 "      if (!D.seat[k]) D.seat[k] = { key: k, name: p.name, first: (typeof displayFirst === 'function' ? displayFirst(p) : p.name), rid: rid, fin: !!g.finishedAt || _ns || !!_doOver[day],",
 'seat fin'),
("start: ((typeof bgEffectiveStartHole === 'function' ? bgEffectiveStartHole(g) : (g && g.startHole)) || 1), fin: !!g.finishedAt, day: day,",
 "start: ((typeof bgEffectiveStartHole === 'function' ? bgEffectiveStartHole(g) : (g && g.startHole)) || 1), fin: !!g.finishedAt || !!_doOver[day] /* v2271 (decision 4) */, day: day,",
 'pdata fin'),
("        D.seat[k] = Object.assign({}, D.seat[k], { rid: rid, fin: !!g.finishedAt, gid:",
 "        D.seat[k] = Object.assign({}, D.seat[k], { rid: rid, fin: !!g.finishedAt || !!_doOver[day], gid:",
 'seat fin (scored)'),
]
TAG = '33_cross_bets_day_over'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
