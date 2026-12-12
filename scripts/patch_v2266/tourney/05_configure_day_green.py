#!/usr/bin/env python3
# v2263 (tourney) 05 -- Tyler decision 24: Configure Day's "Tournament games" accent is the tournament green.
#  Before: the "Tournament Games" banner, the top stripe on the games card, its title and the Single games / Team
#  games / Junk / Extras rows were red -- the colour the rest of the app keeps for leagues and for deleting things.
#  Now: the same green the tournament tiles use (--bg-success). A cart's own "Group Games" stays blue, so the two are
#  still easy to tell apart (the reason the accent exists, v829). On the dark theme the green text is the app's brighter
#  dark-mode green, so it reads better than the old red did (the red rows were 3.8:1; the green ones are 7:1 or better). Colour only.
#   python3 05_configure_day_green.py golf-app.html www/index.html
import sys
EDITS = [
("  body.t2-day-config:not(.t2-group-config) .t2-bets-heading { background: rgba(192,57,43,0.12); color: var(--bg-danger); border: 1px solid rgba(192,57,43,0.35); }",
 "  body.t2-day-config:not(.t2-group-config) .t2-bets-heading { background: var(--bg-success-tint); color: var(--bg-success); border: 1px solid var(--bg-success); }   /* v2263 (Tyler decision 24): tournament green, was red */",
 'banner'),
("  body.t2-day-config:not(.t2-group-config) #setup-card-bets { border-top: 3px solid var(--bg-danger); }",
 "  body.t2-day-config:not(.t2-group-config) #setup-card-bets { border-top: 3px solid var(--bg-success); }", 'card stripe'),
("  body.t2-day-config:not(.t2-group-config) #setup-card-bets > h2 { color: var(--bg-danger); }",
 "  body.t2-day-config:not(.t2-group-config) #setup-card-bets > h2 { color: var(--bg-success); }\n"
 "  /* v2263: on the dark theme the green TEXT is the app's brighter dark-mode green (v1798) so it stays readable; stripes and outlines keep --bg-success */\n"
 "  :root[data-theme=\"dark\"] body.t2-day-config:not(.t2-group-config) .t2-bets-heading, :root[data-theme=\"dark\"] body.t2-day-config:not(.t2-group-config) #setup-card-bets > h2, :root[data-theme=\"dark\"] body.t2-day-config:not(.t2-group-config) #setup-card-bets details.gg-group > summary { color: #4ade80; }", 'card title'),
("  body.t2-day-config:not(.t2-group-config) #setup-card-bets details.gg-group > summary { color: var(--bg-danger); border-color: var(--bg-danger); }",
 "  body.t2-day-config:not(.t2-group-config) #setup-card-bets details.gg-group > summary { color: var(--bg-success); border-color: var(--bg-success); }", 'game group rows'),
]
TAG = '05_configure_day_green'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
