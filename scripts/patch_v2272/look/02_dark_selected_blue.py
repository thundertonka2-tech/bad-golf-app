#!/usr/bin/env python3
"""v2263 look 02 -- approved #22 (Tyler 12/12): in dark mode every SELECTED fill that carries white text (chips,
segments, the TEMP badge, my chat bubble, ticks, the selected score ...) uses the darker approved blue #2f6fb0
(white on it = 5.2:1) instead of the mid blue #3f8fd6 (3.4:1).

How: ONE new colour variable (--bg-brand-fill; dark = #2f6fb0) and ONE dark-mode rule. The rule lists the app's
shared "white text on the brand blue" rules (taken from the style sheet, not hand-picked screens) plus anything
painted inline with background:var(--accent) / var(--bg-brand) / var(--info), and re-points the brand colour
variables at the fill blue ON THOSE ELEMENTS ONLY. Blue TEXT elsewhere keeps the lighter #3f8fd6 it needs on a
dark card (4.8:1), which is why the root value of --accent / --bg-brand is not changed.
Also: blue words sitting on the blue tint (date boxes, the Captain tag, "How it works") use the lighter on-tint
blue the chips already use (--bgb-chip-on-fg), 4.4:1 -> 6.9:1; the white pills on the live-round card sit on a
darker inset instead of a white wash (3.7:1 -> 7.2:1); a red inline pill uses the strong red (4.0 -> 6.6:1).
Light mode is untouched except the LIVE pill wash (.18 -> .12, 4.4 -> 4.9:1).
SHARED: adds --bg-brand-fill; in dark, locally re-defines --accent / --bg-brand / --info on the listed selected
elements. No existing rule is edited.
   python3 02_dark_selected_blue.py golf-app.html www/index.html"""
from _common import run
ANCHOR = "html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }"
D = ':root[data-theme="dark"] '
HAS = ['.game-toggle:has(input:checked) .gt-ic', '.junk-item:has(input[type=checkbox]:checked) .ji-ic']   # own rule: a browser without :has() drops a whole selector list
TINT = ['.bg-rt-date', '.bg-tw-date', '.bg-wolf-tag', '.bg-rules > summary']
FILLS = [
 # selected chips / segments / tabs
 '.bg-rt-chip.is-on', '.bg-sortchip.active', '.bg-ss-tab.is-on', '.ctp-mode-btn.on', '.t2qs-chip.is-on', '.bg-qx-p.on', '.bg-fh-act.is-on',
 '.times-view button.on', '.times-filter button.on', '.times-share.on', '.times-vis-opt.on', '.mn-holeb.on',
 '#t2ap-scope .bg-btn.primary', '#roster-filter-friends.primary', '#roster-filter-all.primary',
 # selected answers on the score / game screens
 '.score-grid .sg.is-on', '.wolf-sel', '.wolf-pick-grid button.sel', '.bg-si-num.bg-si-on', '.bg-si-dc.bg-si-dchg', '.bg-si-badge',
 # badges, counts, ticks, bubbles
 '.hcp-temp-badge', '.t2ap-count', '.bg-cm--me .bg-cm-bub', '.bg-cm-new', '.t-status.open', '.bg-av', '.bg-av-ck', '.bg-xb-pl.on .bg-xb-pl-ck',
 '.game-toggle.on .gt-ic', '.game-toggle::after',
 '.t2-step-btn.is-current .t2-step-num', '.t2-wiz-dot.cur', '.bg-tw.is-today .bg-tw-date', '.ghp-row.is-current .ghp-num', '.crew-avatar', '.bg-me-av',
 # blue action fills with white words
 '.bg-stbtn.plus', '.times-act', '.times-add-btn', '.times-save', '.times-add-time', '.gps-panel .primary-act', '#gps-setup-expand', '.gps-banner', '#gps-plays-panel .pl-close',
 # anything painted inline
 '[style*="background:var(--accent)"]', '[style*="background: var(--accent)"]', '[style*="background:var(--bg-brand)"]', '[style*="background: var(--bg-brand)"]', '[style*="background:var(--info)"]',
]
ADD = ("/* v2263 look #22: dark mode -- one darker blue under white text (see qa_v2263_ui_consistency.js) */\n"
 ":root { --bg-brand-fill: var(--bg-brand); }\n"
 ':root[data-theme="dark"] { --bg-brand-fill: #2f6fb0; }\n'
 + ', '.join(D + s for s in TINT) + " { --bg-brand: var(--bgb-chip-on-fg); }\n"
 + ',\n'.join(D + s for s in FILLS) + "\n{ --accent: var(--bg-brand-fill); --bg-brand: var(--bg-brand-fill); --info: var(--bg-brand-fill); }\n"
 + ', '.join(D + s for s in HAS) + " { --accent: var(--bg-brand-fill); --bg-brand: var(--bg-brand-fill); --info: var(--bg-brand-fill); }\n"
 + D + '[style*="background:var(--bg-danger"][style*="color:#fff"] { --bg-danger: var(--bg-danger-strong); }\n'
 + ".bg-rl-pill { background: rgba(255,255,255,.12); }\n"
 + D + ".bg-rl-pill, " + D + ".bg-rl-p { background: rgba(0,0,0,.2); }\n")
run([(ANCHOR, ADD + ANCHOR, 'modal-lock anchor')])
