#!/usr/bin/env python3
"""v2477 screens 09. Color-blind setting: the team quota progress bars (v2457) and the figures on the game tabs (v2454) stayed green next to orange, on screens where colour is the only sign
of ahead or behind. With the setting on they are now the same blue / orange as everywhere else; with it off nothing changes. Safe to run twice."""
A = "  body.bg-cb .bg-evps-r i.is-up{color:#0072b2}"
B = "  body.bg-cb :is(.bg-gc, .bg-tqpr){--score-good:#0072b2;--score-bad:#d55e00}:root[data-theme=\"dark\"] body.bg-cb :is(.bg-gc, .bg-tqpr){--score-good:#56b4e9;--score-bad:#ffa040}   /* v2477 */\n" + A
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if B in s: print('already applied', f); continue
    assert s.count(A) == 1, (f, s.count(A)); open(f, 'w', encoding='utf-8').write(s.replace(A, B)); print('patched', f)
