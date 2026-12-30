#!/usr/bin/env python3
"""v2477 games 03: "Count toward my handicap" off (v1717) is a choice on MY copy of a round; the newest choice must win when two copies meet. mergeRosters did that; the three
paths between the roster and player_stats (top-up on every read, the heal at start, the upload) and the duplicate clean-up took the copy with the stronger units figure whole,
switch and all -- so a round switched off could count again (or the other way round) and the handicap read differently on two devices."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBS = [
 ("      if (_i >= 0 && _bgStatsRank(s) > _bgStatsRank(mine.scoreHistory[_i])) mine.scoreHistory[_i] = s;\n",
  "      const _was = mine.scoreHistory[_i]; mine.scoreHistory[_i] = bgHcpReconcile(_bgStatsRank(s) > _bgStatsRank(_was) ? s : _was, _was, s);   // v2477: the newest handicap on/off choice wins, as in mergeRosters\n"),
 ("      if (_i >= 0 && _bgStatsRank(s) > _bgStatsRank(p.scoreHistory[_i])) { p.scoreHistory[_i] = s; upgraded++; }\n",
  "      const _was = p.scoreHistory[_i], _now = bgHcpReconcile(_bgStatsRank(s) > _bgStatsRank(_was) ? s : _was, _was, s); if (_now !== _was) { p.scoreHistory[_i] = _now; upgraded++; }   // v2477\n"),
 ("          if (_psRank(s) > _psRank(stats[i])) stats[i] = s;\n",
  "          stats[i] = bgHcpReconcile(_psRank(s) > _psRank(stats[i]) ? s : stats[i], stats[i], s);   // v2477\n"),
 ("    if (!ex || rank(s) > rank(ex)) byCode.set(s.gameCode, s);\n", "    byCode.set(s.gameCode, ex ? bgHcpReconcile(rank(s) > rank(ex) ? s : ex, ex, s) : s);   // v2477\n"),
]
def main():
    out = {}
    for f in ('golf-app.html', 'www/index.html'):
        p = os.path.join(ROOT, f); s = open(p, encoding='utf-8', newline='').read()
        if all(b in s for a, b in SUBS): print(f, 'already applied'); continue
        for a, b in SUBS:
            assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
        out[p] = s
    for p, s in out.items(): open(p, 'w', encoding='utf-8', newline='').write(s); print(p, 'patched')
main()
