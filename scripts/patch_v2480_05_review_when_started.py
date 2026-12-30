#!/usr/bin/env python3
"""v2480: a tourney that has started opens on Review (v2479); there the "finish the steps" line and the warning marks of setup make no sense any more. The mark itself is a plain "!" now, not an emoji. Safe to run twice."""
import os
E = [("      sb += '<div class=\"bg-rv-saved' + (_wfEventReady ? '' : ' is-warn')", "      if (!_t2Played || _wfEventReady) sb += '<div class=\"bg-rv-saved' + (_wfEventReady ? '' : ' is-warn')"),
     ("(_ok ? '\\u2713' : '\\u26a0\\ufe0f') + '</span></div>';", "(_ok ? '\\u2713' : _t2Played ? '\\u2013' : '!') + '</span></div>';")]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read()
    if E[0][1] in s: print(f, 'already'); continue
    for a, b in E: assert s.count(a) == 1, (f, a, s.count(a)); s = s.replace(a, b)
    open(f + '.tmp', 'w', encoding='utf-8', newline='').write(s); os.replace(f + '.tmp', f); print(f, 'ok')
