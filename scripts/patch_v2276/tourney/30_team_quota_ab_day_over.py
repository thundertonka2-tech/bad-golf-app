#!/usr/bin/env python3
# v2271 (tourney, SET B / money) 30 -- Tyler 12/12 decision 1: Team Quota A vs B settles once the day is over.
#  Before: in a team event the A-vs-B Team Quota pool waited for EVERY cart to tap Finish (or every hole of every
#  player to be in). One cart that stopped at the turn and never tapped Finish held it open forever -- and while it was
#  open the pool was not even listed on Unit totals.
#  Now (OPTION A, as decided):
#   * the pool's day is over when _t2DayFieldComplete(day, true) says so -- the ONE gate every field pool uses, fed the
#     same inputs Low Net / the Quota pool feed it (carts, Finish stamps, newest activity, posted cards);
#   * the players on a cart that never finished are judged on the holes they played: quota cut in proportion to holes
#     played -- round(full quota x holes played / holes of the round), the existing "player left" rule
#     (_bgQuotaTargetPlayed, v2015). Everyone else is judged on the full round, exactly as before;
#   * while it is still today and a cart is out, nothing pays -- and the pool now reads "still live" on Unit totals
#     ("Team games (A vs B)") instead of being absent.
#  An event where every cart finished pays exactly what it paid before: the old completion test is kept and the new
#  one is OR-ed to it, and the proration map only ever holds players of a cart that did NOT finish.
#  Scope: the field A-vs-B settle of a team / multi-day event (2 teams and 3+ teams). A one-day event's 2-man Team
#  Quota is each cart's own bet and is not touched.
#   python3 30_team_quota_ab_day_over.py golf-app.html www/index.html
import sys
EDITS = [
# 1. the proration: a player listed in cfg._dayOverShort is judged on the holes he played
("function _bgQuotaTargetPlayed(g, cfg, p) {\n  const full = quotaTargetFor(g, cfg, p);\n",
 "function _bgQuotaTargetPlayed(g, cfg, p) {\n  const full = quotaTargetFor(g, cfg, p);\n"
 "  // v2271 (Tyler 12/12 decision 1): the event day is over and his cart never finished -> his quota is cut to the holes he\n"
 "  // played (the \"player left\" proration below). Only loadTourneyMoney's field Team Quota settle ever sets this map.\n"
 "  try { const _ds = (cfg && cfg._dayOverShort && p) ? cfg._dayOverShort[p.id] : null; if (_ds && _ds.rh > 0 && _ds.n < _ds.rh) return Math.round(full * _ds.n / _ds.rh); } catch (e) {}\n",
 'proration'),
# 2. the two completion tests accept the day-over flag
("  const _done = !!(g && g.finishedAt) || (typeof allHolesScored === 'function' && allHolesScored(g));\n  const base = { points, quotas, result, holePoints, money, teamTotals, teamIds, ranked,",
 "  const _done = !!(g && g.finishedAt) || (typeof allHolesScored === 'function' && allHolesScored(g)) || !!cfg._dayOver;   // v2271 (decision 1): or the event day is over\n  const base = { points, quotas, result, holePoints, money, teamTotals, teamIds, ranked,",
 'multi-team done'),
("    const _tqDone = !!(g && g.finishedAt) || (typeof allHolesScored === 'function' && allHolesScored(g));\n    if (!_tqDone) {\n      all.forEach(p => money[p.id] = 0);",
 "    const _tqDone = !!(g && g.finishedAt) || (typeof allHolesScored === 'function' && allHolesScored(g)) || !!cfg._dayOver;   // v2271 (decision 1): or the event day is over\n    if (!_tqDone) {\n      all.forEach(p => money[p.id] = 0);",
 'two-team done'),
# 3. the field settle works out "day over" with the shared gate and lists the players of the carts that did not finish
("        // v2010 (cross audit F): an early-finished day's Team Quota uses each player's prorated quota\n",
 "        // v2271 (Tyler 12/12 decision 1): the day is over by the gate every field pool uses, but a cart never tapped Finish ->\n"
 "        // the Team Quota pool settles; the players on a cart that did not finish are judged on the holes they played.\n"
 "        try {\n"
 "          if (tGames.teamQuota && !dayRounds.every(g => g && g.finishedAt)) {\n"
 "            const _G = { rounds: 0, finished: 0 };\n"
 "            dayRounds.forEach(g => { if (!g) return; _G.rounds++; if (g.finishedAt) _G.finished++; const _t = _t2RoundTouchMs(g); if (_t > (_G.lastTouch || 0)) _G.lastTouch = _t; _t2NoteDayCards(_G, g); });\n"
 "            if (_t2DayFieldComplete(_G, true)) {\n"
 "              const _short = {};\n"
 "              dayRounds.forEach(g => {\n"
 "                if (!g || g.finishedAt) return;\n"
 "                let _rh = (Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9) ? 9 : 18; if (g._bgEarly && g._bgEarly.n > 0) _rh = g._bgEarly.n;\n"
 "                (g.players || []).forEach(p => { if (!p || !p.name) return; const c = canonOf[nm(p.name)]; if (!c || _short[c]) return; const sc = (g.scores && g.scores[p.id]) || []; let n = 0; for (let i = 0; i < 18; i++) { if (sc[i] != null) n++; } if (n < _rh) _short[c] = { n: n, rh: _rh }; });\n"
 "              });\n"
 "              tGames.teamQuota = Object.assign({}, tGames.teamQuota, { _dayOver: true, _dayOverShort: _short });\n"
 "            }\n"
 "          }\n"
 "        } catch (e) {}\n"
 "        // v2010 (cross audit F): an early-finished day's Team Quota uses each player's prorated quota\n",
 'field settle'),
# 4. "still live" on Unit totals while the day is not over
("function bgT2OpenPots(pay, rows, t) {\n",
 "/* v2271 (Tyler 12/12 decision 1): is an A-vs-B Team Quota pool still being played?  A staked 2-man pool Team Quota on a\n"
 "   cart that has not finished, in a team / multi-day event, on a day the shared gate does not call over. Display only. */\n"
 "function bgT2TeamQuotaAbLive(rows, t) {\n"
 "  try {\n"
 "    if (t && typeof t2IsOneDay === 'function' && t2IsOneDay(t)) return false;\n"
 "    const byDay = {};\n"
 "    (rows || []).forEach(row => { const g = row && row.data ? row.data : row; if (!g || !Array.isArray(g.players) || !g.players.length) return; const d = Number((g.t2 && g.t2.day) || 1); (byDay[d] || (byDay[d] = [])).push(g); });\n"
 "    return Object.keys(byDay).some(d => {\n"
 "      const rs = byDay[d];\n"
 "      const open = rs.some(g => { const c = g.games && g.games.teamQuota; if (!c || c.teamMode === '4man' || g.finishedAt || _t2IsNoShowRound(g)) return false; if (!(+(c.buyin || 0) > 0) || (c.mode || 'perpoint') !== 'pool') return false; return !(typeof allHolesScored === 'function' && allHolesScored(g)); });\n"
 "      if (!open) return false;\n"
 "      const G = { rounds: 0, finished: 0 };\n"
 "      rs.forEach(g => { G.rounds++; if (g.finishedAt) G.finished++; const _t = _t2RoundTouchMs(g); if (_t > (G.lastTouch || 0)) G.lastTouch = _t; _t2NoteDayCards(G, g); });\n"
 "      return !_t2DayFieldComplete(G, true);\n"
 "    });\n"
 "  } catch (e) { return false; }\n"
 "}\n"
 "function bgT2OpenPots(pay, rows, t) {\n",
 'live helper'),
("    if (tq && out.indexOf('Team Quota') < 0) out.push('Team Quota');",
 "    try { if (tq && !(pay && Array.isArray(pay.teamStandings) && pay.teamStandings.some(s => s && s.pending)) && !bgT2TeamQuotaAbLive(rows, t)) tq = false; } catch (e) {}   // v2271 (decision 1): once the day is over the pool has paid -- not listed as open\n"
 "    if (tq && out.indexOf('Team Quota') < 0 && out.indexOf('Team games (A vs B)') < 0) out.push('Team Quota');   // v2271: not twice",
 'no duplicate in the texted list'),
("      if (fieldTQ4 && fieldTQ4.complete === false && (fieldTQ4.perDay || []).some(d => (d.value || 0) > 0)) _pendingGameLabels.add('Team Quota (teams)');   // v2002b (matrix TOURNEY-22)\n",
 "      if (fieldTQ4 && fieldTQ4.complete === false && (fieldTQ4.perDay || []).some(d => (d.value || 0) > 0)) _pendingGameLabels.add('Team Quota (teams)');   // v2002b (matrix TOURNEY-22)\n"
 "      // v2271 (Tyler 12/12 decision 1): an A-vs-B Team Quota pool still being played reads \"still live\" on Unit totals (it was absent)\n"
 "      try { if (bgT2TeamQuotaAbLive(raw, t)) { gameTotals['Team games (A vs B)'] = gameTotals['Team games (A vs B)'] || {}; _pendingGameLabels.add('Team games (A vs B)'); } } catch (e) {}\n",
 'still live label'),
]
TAG = '30_team_quota_ab_day_over'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
