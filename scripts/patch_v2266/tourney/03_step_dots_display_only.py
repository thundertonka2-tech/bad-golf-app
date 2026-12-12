#!/usr/bin/env python3
# v2263 (tourney) 03 -- Tyler decision 13: the tournament setup step dots are display-only on phones.
#  Before: sixteen 28px dots, each a button (with an invisible 44px tap area that overlapped its neighbours' on a
#  phone), so a thumb aiming at Back / Next or at a dot could jump the wizard to another step.
#  Now: on a phone (touch screen, under 600px wide) the dots only SHOW progress -- taps pass through them and the
#  invisible tap area is gone. Back / Next move between steps exactly as before. On a desktop (mouse) the dots stay
#  clickable, as they are today. CSS only; the dots' look does not change.
#   python3 03_step_dots_display_only.py golf-app.html www/index.html
import sys
EDITS = [
("  .t2-wiz-dots .t2-wiz-dsep { align-self: center; font-size: 10px; font-weight: 700; color: var(--bg-text-muted); margin: 0 1px 0 6px; }\n",
 "  .t2-wiz-dots .t2-wiz-dsep { align-self: center; font-size: 10px; font-weight: 700; color: var(--bg-text-muted); margin: 0 1px 0 6px; }\n"
 "  /* v2263 (Tyler decision 13): on phones the step dots show progress only -- Back / Next move between steps. Desktop keeps them clickable. */\n"
 "  @media (pointer: coarse) and (max-width: 599px) {\n"
 "    html .t2-wiz-dots .bg-btn.t2-wiz-dot, html[data-btnsys=\"on\"] .t2-wiz-dots .bg-btn.t2-wiz-dot { pointer-events: none; cursor: default; }\n"
 "    html .t2-wiz-dots .bg-btn.t2-wiz-dot::after, html[data-btnsys=\"on\"] .t2-wiz-dots .bg-btn.t2-wiz-dot::after { display: none; pointer-events: none; }\n"
 "  }\n",
 'dots display-only on phones'),
]
TAG = '03_step_dots_display_only'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
