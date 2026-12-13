#!/usr/bin/env python3
# v2271 (tourney, SET B / money) 31 -- Tyler 12/12 decision 2: the cup / tournament prize pool settles once every day
# is over; an unfinished match counts as it stood.
#  Before: the Tournament prize pool (team cup buy-in, the team with more cup points takes it) waited for EVERY cart to
#  tap Finish and counted decided matches only, so one cart that never tapped Finish left it "pending" forever.
#  Now: when every day that was started is over by the gate every field pool uses (bgT2EventPlayOver ->
#  _t2DayFieldComplete(day, true)), the pool pays on the cup score INCLUDING each unfinished match as it stood when
#  play stopped -- the figure Cup standings already shows in brackets (points.proj). The line carries the note
#  "Unfinished matches counted as they stood".
#  While any day is still being played (today, a cart out) it stays pending, as before -- and so does an event on
#  which nobody has posted a score yet (carts launched the night before). When every cart finished (or
#  was marked a no-show) nothing changes: decided points only, same payout to the byte.
#   python3 31_cup_pool_day_over.py golf-app.html www/index.html
import sys
EDITS = [
("    let _potAllIn = allFinished;\n",
 "    let _potAllIn = allFinished;\n"
 "    // v2271 (Tyler 12/12 decision 2): not every cart finished, but every started day is over -> the pot settles, unfinished matches as they stood\n"
 "    let _potAsStood = false;\n"
 "    try { if (!_potAllIn && !validRounds.every(row => { const rg = row.data || row; return !!rg.finishedAt || _t2IsNoShowRound(rg); })) { const _po = bgT2EventPlayOver(validRounds); const _any = validRounds.some(row => { const rg = row.data || row; return (rg.players || []).some(pl => { const sc = (pl && rg.scores && rg.scores[pl.id]) || []; for (let h = 0; h < 18; h++) { if (sc[h] != null) return true; } return false; }) || !!(rg.scrambleData && Object.keys(rg.scrambleData).length); }); if (_po && _po.over && _any) { _potAllIn = true; _potAsStood = true; } } } catch (e) { _potAsStood = false; }\n",
 'day-over gate'),
("allFinished: _potAllIn,", "allFinished: _potAllIn, asItStood: _potAsStood,", 'ctx flag'),
("    const ptOf = (k) => ((st.points[k] || {}).final || 0);\n",
 "    const ptOf = (k) => { const e = st.points[k] || {}; return (ctx.asItStood ? e.proj : e.final) || 0; };   // v2271 (decision 2): day over -> an unfinished match counts as it stood\n"
 "    try { if (ctx.asItStood && typeof ctx.note === 'function') ctx.note(LABEL, 'Unfinished matches counted as they stood'); } catch (e) {}\n",
 'points as they stood'),
]
TAG = '31_cup_pool_day_over'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
