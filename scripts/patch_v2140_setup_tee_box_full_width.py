#!/usr/bin/env python3
"""v2140 (Tyler 12/01): "I need the tee box to be clear it looks like it messing here" -- on the v2139
player tile the tee dropdown shared a line with HCP and its text was cut ("Blue · 6,6"). The tee gets
its own full-width line right under the names; HCP, the arrows and Remove share the line below it.
The summary line under the name wraps instead of trailing off."""
import sys
EDITS = [
("""  #setup-card-players .player-row > .hcp-row { order: 2; }
  #setup-card-players .player-row > .tee-select-box { order: 3; }
  #setup-card-players .player-row > .reorder-col { order: 4; flex-direction: row; gap: 6px; }
  #setup-card-players .player-row > .player-remove-top { order: 5; margin-left: auto; align-self: center; }""",
"""  #setup-card-players .player-row > .tee-select-box { order: 2; flex: 1 1 100% !important; margin-top: 0 !important; }
  #setup-card-players .player-row > .tee-select-box .tee-select { width: 100% !important; height: 44px; font-size: 15px !important; font-weight: 700; padding: 0 34px 0 12px !important; border-radius: 10px; text-overflow: clip; white-space: nowrap; }
  #setup-card-players .player-row > .hcp-row { order: 3; flex: 1 1 0; min-width: 96px; max-width: 160px; }
  #setup-card-players .player-row > .reorder-col { order: 4; flex-direction: row; gap: 6px; }
  #setup-card-players .player-row > .player-remove-top { order: 5; margin-left: auto; align-self: center; }""", 'order'),
("""  #setup-card-players .player-row .pr-head .pr-meta { font-size: 13px; white-space: normal; }""",
 """  #setup-card-players .player-row .pr-head .pr-meta { font-size: 13px; white-space: normal !important; overflow: visible !important; text-overflow: clip !important; }""", 'meta'),
("<!--BGVER=v2026.11.2139-->", "<!--BGVER=v2026.11.2140-->", 'bgver'),
("const BG_BUILD = 'v2026.11.2139';", "const BG_BUILD = 'v2026.11.2140';", 'build'),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{p}: {name}: {s.count(o)}"; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
