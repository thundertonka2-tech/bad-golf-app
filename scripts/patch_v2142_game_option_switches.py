#!/usr/bin/env python3
"""v2142 (Tyler 12/01): "make these radio on/off buttons" -- the yes/no options inside a game's settings
(Pot of Gold: Carry over ties, Birdie bonus; High-Low: Birdie double; Birdie Pool: No birdie, not in).
They were game-tile style boxes that turned blue with a check badge that sat on the text. Now each is a
plain row with an on/off switch on the right. Same checkboxes underneath (ids unchanged)."""
import sys
CSS = """  /* v2142 (Tyler 12/01): game OPTION rows (the inline flex-direction:row toggles) as on/off switches */
  label.game-toggle[style*="flex-direction:row"] { justify-content: flex-start !important; text-align: left !important; padding: 12px 70px 12px 14px !important; min-height: 52px !important; border: 1px solid var(--bg-border) !important; background: var(--bg-surface) !important; grid-column: auto !important; }
  label.game-toggle[style*="flex-direction:row"]:has(input:checked) { border: 1px solid var(--bg-border) !important; background: var(--bg-surface) !important; padding: 12px 70px 12px 14px !important; }
  label.game-toggle[style*="flex-direction:row"] .name, label.game-toggle[style*="flex-direction:row"] > span { font-size: 14px !important; font-weight: 600; color: var(--bg-text); line-height: 1.35; }
  label.game-toggle[style*="flex-direction:row"] input[type=checkbox] { position: absolute !important; opacity: 0 !important; width: 1px !important; height: 1px !important; margin: 0 !important; pointer-events: none; }
  label.game-toggle[style*="flex-direction:row"] > div { flex: 1 1 auto !important; text-align: left; }
  label.game-toggle[style*="flex-direction:row"]::before { content: ""; position: absolute; right: 14px; top: 50%; width: 44px; height: 26px; margin-top: -13px; border-radius: 999px; background: var(--border-strong); transition: background .15s; }
  label.game-toggle[style*="flex-direction:row"]::after { content: "" !important; display: block !important; position: absolute; top: 50% !important; right: auto !important; left: auto; width: 22px !important; height: 22px !important; margin-top: -11px; border-radius: 50%; background: #fff !important; box-shadow: 0 1px 2px rgba(0,0,0,.25); transform: none; transition: right .15s; }
  label.game-toggle[style*="flex-direction:row"]::after { right: 34px !important; }
  label.game-toggle[style*="flex-direction:row"]:has(input:checked)::before { background: var(--bg-brand); }
  label.game-toggle[style*="flex-direction:row"]:has(input:checked)::after { right: 16px !important; }
"""
EDITS = [
("  .game-toggle .game-help-btn { position: absolute; bottom: 8px; right: 8px; width: 26px; height: 26px; }",
 "  .game-toggle .game-help-btn { position: absolute; bottom: 8px; right: 8px; width: 26px; height: 26px; }\n" + CSS.rstrip('\n'), 'css'),
("<!--BGVER=v2026.11.2141-->", "<!--BGVER=v2026.11.2142-->", 'bgver'),
("const BG_BUILD = 'v2026.11.2141';", "const BG_BUILD = 'v2026.11.2142';", 'build'),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{p}: {name}: {s.count(o)}"; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
