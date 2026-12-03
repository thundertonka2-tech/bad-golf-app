#!/usr/bin/env python3
"""03 — "Start as an unranked round?" only blames missing stroke indexes when they ARE missing.

Bug: a course with par + stroke index but no rated tee (common offline / new course) got
"...net games (like Quota) will score as GROSS because there are no stroke indexes" — false:
the stroke index is there and net games give strokes. The clause now appears only when
'the stroke index' is in the missing list; otherwise the message says strokes still apply.
Usage: python3 03_unranked_warning_wording.py <repo root>
"""
import sys, os
root = sys.argv[1]
OLD = """      var ok1 = await uiConfirm('This round is missing ' + w.unranked.join(', ') + '. You can still play it, but it will NOT count toward anyone’s handicap, and net games (like Quota) will score as GROSS because there are no stroke indexes to give strokes.',"""
NEW = """      // v2179 overnight QA: only say net games go gross when the stroke index is what is missing
      var _noSi = w.unranked.indexOf('the stroke index') >= 0;
      var ok1 = await uiConfirm('This round is missing ' + w.unranked.join(', ') + '. You can still play it, but it will NOT count toward anyone’s handicap' + (_noSi ? ', and net games (like Quota) will score as GROSS because there are no stroke indexes to give strokes.' : '. Handicap strokes still apply in the games.'),"""
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    if NEW in src: print('already', f); continue
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print('patched', f)
