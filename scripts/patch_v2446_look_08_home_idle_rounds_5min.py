#!/usr/bin/env python3
# v2446 look 08 (Tyler 12/28) -- Home's idle "recent rounds" check runs every 5 minutes instead of every minute.
# What it is: while Home just sits open, a 60-second heartbeat re-read "the 40 newest rounds I may see" (the #1 app query by total
# server time, v2443 speed report 3.1 / Q2). Home's old Live-now list that used it is switched off; today that read only feeds the
# Friends highlights (a last-24-hours feed) and the "close rounds left open 6 h" sweep.
# Now: the heartbeat asks again only when the last answer is about 5 minutes old. Unchanged: the read when Home is opened, when the
# app comes back to the front, after a round is finished / a setting changes, and the Live now list (its own read, still every minute).
#   python3 scripts/patch_v2446_look_08_home_idle_rounds_5min.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ("""const HOME_LIVE_TTL_MS = 30000;""",
  """const BG_HOME_IDLE_MS = 300000;   /* v2446 (Tyler 12/28): an idle Home re-reads the recent rounds every 5 minutes (was every 60 s heartbeat) */
function bgHomeIdleDue() { try { return (Date.now() - (_hlRowsAt || 0)) >= BG_HOME_IDLE_MS - 30000; } catch (e) { return true; } }   /* the heartbeat ticks once a minute: due on the tick nearest 5 minutes after the last answer */
const HOME_LIVE_TTL_MS = 30000;""", 'the 5-minute rule'),
 ("""if (ap && ap.id === 'panel-home' && document.visibilityState === 'visible' && typeof renderHomeLive === 'function') bgWhenNotTouching(function () { renderHomeLive(); }, 'home-live');""",
  """if (ap && ap.id === 'panel-home' && document.visibilityState === 'visible' && typeof renderHomeLive === 'function' && (typeof bgHomeIdleDue !== 'function' || bgHomeIdleDue())) bgWhenNotTouching(function () { renderHomeLive(); }, 'home-live');   /* v2446: every 5 minutes when idle */""",
  'the heartbeat asks only when due'),
]
for path in FILES:
    src = open(path, encoding='utf-8').read(); done = 0
    for old, new, name in EDITS:
        if new in src: done += 1; continue
        assert src.count(old) == 1, '%s: expected exactly 1 in %s, found %d' % (name, path, src.count(old))
        src = src.replace(old, new)
    if done == len(EDITS): print('already applied: ' + path); continue
    open(path, 'w', encoding='utf-8').write(src); print('patched: ' + path)
sys.exit(0)
