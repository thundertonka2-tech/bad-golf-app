#!/usr/bin/env python3
# v2263 (tourney) 02 -- Tyler decision 2: texted standings stop saying "PROVISIONAL -- 2 of 3 groups have finished"
# once the day is over.
#  Before: on an event where one cart stopped early and never tapped Finish, the texted standings (and the title line of
#  the shared results picture) still opened with "PROVISIONAL -- 2 of 3 groups have finished. These numbers can still
#  change." days later -- although every pool had already been paid (v2262) and nothing was left to play.
#  Now: when the day is over the text says what is true: "The day is over -- 1 of 3 groups never finished." (on an event
#  of several days: "Play is over -- ...", once every day that was started is over). If a pool is
#  genuinely still open (for example a cross bet that could not be completed) it is named: "Not settled yet: ...", and
#  the list keeps the heading "STANDINGS (PROVISIONAL)". When nothing is open the heading reads "FINAL STANDINGS".
#  While the day is still being played nothing changes ("PROVISIONAL -- 2 of 3 groups have finished ...").
#  "The day is over" is the SAME check the pools use (_t2DayFieldComplete, as in qa_v2260/tourney2/05): every cart
#  finished, or every posted card is full, or the newest activity on that day's carts was on an earlier calendar day.
#  Wording only: no payout, total or who-pays-who line changes.
#   python3 02_texted_standings_day_over.py golf-app.html www/index.html
import sys
EDITS = [
# 1. one helper: is the event's play over, and how many groups never finished
("async function buildCombinedSettleUpText(t, combinedPay, opts) {",
 "/* v2263 (Tyler decision 2): is the event's play over although a cart never tapped Finish?  The SAME day gate the field\n"
 "   pools use (_t2DayFieldComplete with the inputs Low Net / the Quota pool feed it). Every day with a launched round must\n"
 "   be over. never = groups that did not finish (a marked no-show is not waited for and not counted). Words only. */\n"
 "function bgT2EventPlayOver(rows) {\n"
 "  try {\n"
 "    const byDay = {}; let never = 0, total = 0;\n"
 "    (rows || []).forEach(row => {\n"
 "      const g = row && row.data ? row.data : row;\n"
 "      if (!g || !Array.isArray(g.players) || !g.players.length) return;\n"
 "      let ns = false; try { ns = _t2IsNoShowRound(g); } catch (e) { ns = false; }\n"
 "      total++;\n"
 "      if (ns) return;\n"
 "      if (!g.finishedAt) never++;\n"
 "      const day = Number((g.t2 && g.t2.day) || 1);\n"
 "      const d = byDay[day] || (byDay[day] = { rounds: 0, finished: 0 });\n"
 "      d.rounds++; if (g.finishedAt) d.finished++;\n"
 "      const _t = _t2RoundTouchMs(g); if (_t > (d.lastTouch || 0)) d.lastTouch = _t;\n"
 "      _t2NoteDayCards(d, g);\n"
 "    });\n"
 "    const days = Object.keys(byDay);\n"
 "    return { over: days.length > 0 && days.every(k => _t2DayFieldComplete(byDay[k], true)), never: never, total: total };\n"
 "  } catch (e) { return { over: false, never: 0, total: 0 }; }\n"
 "}\n"
 "/* What is genuinely still open on a day that is over: the pools the payout marks pending, plus an A-vs-B Team Quota\n"
 "   pool that has not paid (it waits for every cart and carries no pending mark of its own). */\n"
 "function bgT2OpenPots(pay, rows, t) {\n"
 "  try {\n"
 "    const out = (pay && Array.isArray(pay.pendingPots)) ? pay.pendingPots.slice() : [];\n"
 "    let tq = !!(pay && Array.isArray(pay.teamStandings) && pay.teamStandings.some(s => s && s.pending));\n"
 "    try {\n"
 "      if (!tq && !(t && typeof t2IsOneDay === 'function' && t2IsOneDay(t))) tq = (rows || []).some(row => {\n"
 "        const g = row && row.data ? row.data : row; const c = g && g.games && g.games.teamQuota;\n"
 "        if (!c || c.teamMode === '4man' || g.finishedAt || _t2IsNoShowRound(g)) return false;\n"
 "        if (!(+(c.buyin || 0) > 0) || (c.mode || 'perpoint') !== 'pool') return false;   // a per-point game pays as it goes\n"
 "        return !(typeof allHolesScored === 'function' && allHolesScored(g));\n"
 "      });\n"
 "    } catch (e) {}\n"
 "    if (tq && out.indexOf('Team Quota') < 0) out.push('Team Quota');\n"
 "    return out;\n"
 "  } catch (e) { return []; }\n"
 "}\n"
 "async function buildCombinedSettleUpText(t, combinedPay, opts) {",
 'helpers'),
# 2. the opening line
("  if (!combinedPay.allFinished) {\n    lines.push('⚠️ PROVISIONAL — ' + (combinedPay.roundsFinished || 0) + ' of ' + (combinedPay.roundsTotal || 0)\n      + ' groups have finished. These numbers can still change.');\n    lines.push('');\n  }",
 "  // v2263 (Tyler decision 2): once the day is over, say that -- not \"provisional\"\n"
 "  let _dayOver = null, _openPots = [];\n"
 "  if (!combinedPay.allFinished) {\n"
 "    let _rr2 = null; try { _rr2 = await loadTourneyRawRounds(t); _dayOver = bgT2EventPlayOver(_rr2); } catch (e) { _dayOver = null; }\n"
 "    if (_dayOver && _dayOver.over && _dayOver.never > 0) _openPots = bgT2OpenPots(combinedPay, _rr2, t); else _dayOver = null;\n"
 "  }\n"
 "  if (!combinedPay.allFinished && _dayOver) {\n"
 "    lines.push('⚠️ ' + ((Number(t && t.num_days) || 1) > 1 ? 'Play is over' : 'The day is over') + ' — ' + _dayOver.never + ' of ' + _dayOver.total + (_dayOver.total === 1 ? ' group' : ' groups') + ' never finished.'\n"
 "      + (_openPots.length ? ' Not settled yet: ' + _openPots.join(', ') + '.' : ''));\n"
 "    lines.push('');\n"
 "  } else\n"
 "  if (!combinedPay.allFinished) {\n    lines.push('⚠️ PROVISIONAL — ' + (combinedPay.roundsFinished || 0) + ' of ' + (combinedPay.roundsTotal || 0)\n      + ' groups have finished. These numbers can still change.');\n    lines.push('');\n  }",
 'opening line'),
# 3. the heading over the who-pays-who list
("  lines.push((combinedPay && combinedPay.allFinished === false) ? 'STANDINGS (PROVISIONAL)' : 'FINAL STANDINGS', '');",
 "  lines.push((combinedPay && combinedPay.allFinished === false && !(_dayOver && !_openPots.length)) ? 'STANDINGS (PROVISIONAL)' : 'FINAL STANDINGS', '');   // v2263 (Tyler decision 2): day over and nothing open -> final",
 'list heading'),
# 4. the shared results picture's title line
("        + ((pay && pay.allFinished === false) ? ' · PROVISIONAL, ' + (pay.roundsFinished || 0) + ' of ' + (pay.roundsTotal || 0) + ' finished' : '');",
 "        + ((pay && pay.allFinished === false) ? (function () { let o = null; try { o = bgT2EventPlayOver(raw); } catch (e) { o = null; }   /* v2263 (Tyler decision 2) */\n"
 "            return (o && o.over && o.never > 0) ? (' · day over, ' + o.never + ' of ' + o.total + ' never finished') : (' · PROVISIONAL, ' + (pay.roundsFinished || 0) + ' of ' + (pay.roundsTotal || 0) + ' finished'); })() : '');",
 'picture subtitle'),
]
TAG = '02_texted_standings_day_over'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
