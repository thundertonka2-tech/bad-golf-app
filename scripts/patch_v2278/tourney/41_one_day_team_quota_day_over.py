#!/usr/bin/env python3
# v2278 (tourney, money) 41 -- Tyler 12/12 18:57: a one-day event's own-cart Team Quota pool follows decision 1 too.
#  Before: in a one-day (everyone-for-themselves) event a cart's own 2-man Team Quota pool -- set in "Your group's
#  games" -- paid on the event's Unit totals only once THAT cart tapped Finish (or had every hole in). A cart that
#  stopped early and never tapped Finish left its bet unpaid forever.
#  Now: once the day is over by the gate every pool uses (_t2DayFieldComplete(day, true), and somebody has posted a
#  score), the event settle pays that cart's pool with its players judged on the holes they played: quota x holes
#  played / holes of the round, rounded -- the same proration as v2271 decision 1 (cfg._dayOver / _dayOverShort, read by
#  calcTeamQuota and _bgQuotaTargetPlayed). A player on that cart with a full card keeps his full quota. While it is
#  still today nothing changes. A finished cart is untouched (the flags are only ever set on a cart with no Finish
#  stamp), so fully finished events pay exactly what they paid before.
#  Scope: loadTourneyMoney's per-cart settle (the event's Unit totals, texted standings, who-pays-who) in a one-day
#  event; 2-man pool mode only. Team / multi-day events use the field settle of patch 30 and are not touched here.
#   python3 41_one_day_team_quota_day_over.py golf-app.html www/index.html
import sys
EDITS = [
("    const _gameResCache = new Map();\n",
 "    // v2278 (Tyler 12/12): one-day event, the day is over, this cart never tapped Finish -> its own Team Quota pool settles,\n"
 "    // players judged on the holes they played (v2271 decision 1's proration). `rd` is the clone / group view being settled.\n"
 "    const _odOver = {};\n"
 "    const _odDayOver = (g) => { const d = Number((g.t2 && g.t2.day) || 1); if (d in _odOver) return _odOver[d]; let r = false;\n"
 "      try { const G = { rounds: 0, finished: 0 }; rounds.forEach(x => { if (Number((x.t2 && x.t2.day) || 1) !== d) return; G.rounds++; if (x.finishedAt) G.finished++; const _t = _t2RoundTouchMs(x); if (_t > (G.lastTouch || 0)) G.lastTouch = _t; _t2NoteDayCards(G, x); });\n"
 "        r = (G.cards || 0) > 0 && !!_t2DayFieldComplete(G, true); } catch (e) { r = false; }\n"
 "      return (_odOver[d] = r); };\n"
 "    const _odTeamQuota = (g, rd) => { try {\n"
 "      const c = rd && rd.games && rd.games.teamQuota;\n"
 "      if (!c || c.teamMode === '4man' || (c.mode || 'perpoint') !== 'pool' || g.finishedAt || !t2IsOneDay(t) || !_odDayOver(g)) return;\n"
 "      let _rh = (Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9) ? 9 : 18; if (g._bgEarly && g._bgEarly.n > 0) _rh = g._bgEarly.n;\n"
 "      const _short = {}; (rd.players || []).forEach(p => { if (!p) return; const sc = (rd.scores && rd.scores[p.id]) || []; let n = 0; for (let i = 0; i < 18; i++) { if (sc[i] != null) n++; } if (n < _rh) _short[p.id] = { n: n, rh: _rh }; });\n"
 "      c._dayOver = true; c._dayOverShort = _short;\n"
 "    } catch (e) {} };\n"
 "    const _gameResCache = new Map();\n",
 'helper'),
("        if (own) { const v = bgGroupGamesView(c); r = v ? computeAllGameMoney(v) : null; }\n        else { c.groupGames = null; c._noGroupGames = true; r = computeAllGameMoney(c); }\n",
 "        if (own) { const v = bgGroupGamesView(c); if (v) _odTeamQuota(g, v); /* v2278 */ r = v ? computeAllGameMoney(v) : null; }\n        else { c.groupGames = null; c._noGroupGames = true; _odTeamQuota(g, c); /* v2278 */ r = computeAllGameMoney(c); }\n",
 'apply'),
]
TAG = '41_one_day_team_quota_day_over'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
