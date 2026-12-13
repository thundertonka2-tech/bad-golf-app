#!/usr/bin/env python3
"""v2263 look 03 -- "remaining faint text" from the UI inventory (Tyler 12/12: fix everything found).
Every pair below measured under 4.5:1 (icons / large text under 3:1); each now clears it, light and dark.
  - the tiny "i" on the tab bar: 2.4:1 light / 3.3:1 dark -> 5.3:1. Same size, same place; only the ink.
  - Tee times, past days: the whole day tile was faded to 60% (month 2.5:1, "No tee times" 2.7:1). Past days are now
    a flat grey tile with muted ink instead of a see-through one.
  - player bubbles: two of the twelve bubble colours were a hair under (green 4.41, orange 4.49) -> 4.9:1.
  - birdie green in light mode (--score-good 4.41 -> 4.89:1), Hole-by-Hole red cells (3.3 -> 5.7:1),
    "Scheduled" pill (4.2 -> 5.7:1), setup player-row arrow (2.5 -> 6.5:1), badge "x2" pips (3.4 -> 5.3:1),
    badge progress "4 / 10" (3.3 -> 7.6:1 dark), "Friends" / "Pending" in Add a friend (3.0 -> 4.8:1+),
    the empty-score dash on the score card (3.3 -> 5.3:1; a colour only -- nothing about scoring changes),
    GPS par-3 Front / Mid / Back header in dark (3.4 -> 5.4:1), un-ticked player bubbles in Edit round
    (1.9 -> 9:1: pale blue with dark initials instead of a half-faded blue).
CSS in one new block + the two bubble colours in the two palette lists. No wording.
SHARED: overrides the light value of --score-good (#1f8a3b -> #1c8237).
   python3 03_readable_faint_text.py golf-app.html www/index.html"""
from _common import run
ANCHOR = "html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }"
ADD = """/* v2263 look: remaining faint text (see qa_v2263_ui_consistency.js, section F) */
:root { --score-good: #1c8237; }
:root[data-theme="dark"] { --score-good: #2f9e4f; }
.bottom-nav .bnav-info { opacity: 1; color: var(--bg-text-subtle); }
#panel-times .bg-tw.is-past { opacity: 1; background: var(--bg-surface-alt); box-shadow: none; }
#panel-times .bg-tw.is-past .times-row { opacity: 1; }
#panel-times .bg-tw.is-past .bg-tw-date { background: var(--bg-surface-sunk); color: var(--bg-text-muted); }
#panel-times .bg-tw.is-past .bg-tw-dnum, #panel-times .bg-tw.is-past .bg-tw-wdn { color: var(--bg-text-muted); }
#setup-card-players .player-row .pr-head .pr-chev { color: var(--bg-text-muted); }
.bg-pill-sched { color: var(--bg-text-muted); }
.bg-hbh-c.is-r b { color: #9f1239; }
:root[data-theme="dark"] .bg-hbh-c.is-r b { color: var(--st-rt); }
.bdg-pip { background-image: linear-gradient(rgba(0,0,0,.28), rgba(0,0,0,.28)) !important; }
.bgb-al-pr { color: var(--bg-text-muted) !important; }
.af-static { opacity: 1 !important; }
#score-entries .score-entry.bgfl .score-stepper .val.empty { opacity: 1; color: var(--bg-text-subtle); }
:root[data-theme="dark"] .gps-hole-card .fmb-top.par3:not(.target-moved) { background: #1f7a38; }
.participant-chip.bg-avtoggle .bg-av.off { background: var(--bg-brand-tint) !important; color: var(--bg-brand-dark) !important; opacity: 1; box-shadow: inset 0 0 0 1.5px var(--bg-border-strong); }
.participant-chip.bg-avtoggle .bg-av.off .bg-av-img { opacity: .4; }
#btn-switch-kit > span[aria-hidden="true"], #btn-rounds-past > span[aria-hidden="true"] { opacity: 1 !important; }
"""
run([
 (ANCHOR, ADD + ANCHOR, 'modal-lock anchor'),
 ("const pal = ['#b5602b', '#0f7d86', '#7a4fb5', '#1f8a3b', '#a1391f',", "const pal = ['#ad5b28', '#0f7d86', '#7a4fb5', '#1c8237', '#a1391f',", 'bubble palette (score tiles)'),
 ("var pal = ['var(--accent)', '#0c447c', '#1f8a3b', '#7a4fb5', '#b5602b', '#a1391f',", "var pal = ['var(--accent)', '#0c447c', '#1c8237', '#7a4fb5', '#ad5b28', '#a1391f',", 'bubble palette (friends)'),
])
