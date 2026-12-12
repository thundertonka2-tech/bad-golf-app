#!/usr/bin/env python3
"""v2260 UI consistency 04 -- the little arrow on the blue "Enter a Past Round" buttons (Rounds tab, Stats tab) was
painted in the muted grey text colour ON the blue button: 1.0:1 in light mode (invisible), 1.8:1 in dark. It now
takes the button's own label colour (white on blue), like every other arrow in a button.
   python3 04_past_round_button_arrow_visible.py golf-app.html www/index.html"""
import sys
S = '<span style="position:absolute;right:16px;top:50%;transform:translateY(-50%);color:var(--text-muted)" aria-hidden="true">'
N = '<span style="position:absolute;right:16px;top:50%;transform:translateY(-50%);color:inherit;opacity:.9" aria-hidden="true">'
EDITS = [
 ('<span>⛳ Enter a Past Round</span>' + S, '<span>⛳ Enter a Past Round</span>' + N, 'rounds tab button arrow'),
 ('<span>Enter a Past Round</span>' + S, '<span>Enter a Past Round</span>' + N, 'stats tab button arrow'),
]
for p in sys.argv[1:]:
    src = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + p + '): ' + str(src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', p, len(EDITS), 'edits')
