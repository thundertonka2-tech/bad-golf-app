#!/usr/bin/env python3
"""v2146 (Tyler 12/01): "Lets remove the fist bump and just have the comment here." -- the Friends card
highlight tiles (v2124) lose the Fist bump button (and, same build, "remove the icon from the share feedback button too"); Comment fills the row. The bump wiring is null-guarded
(hydrateReactions / the onclick look for .hl-bump and skip when it is not there), so nothing else changes."""
import sys
EDITS = [
(">✍️ Share feedback</button>", ">Share feedback</button>", "feedback icon"),
('              \'<button class="bg-btn hl-bump bg-fh-act" type="button" title="Fist bump" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10h3zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7"></path></svg>Fist bump<span class="cnt"></span></button>\' +\n', "", "bump button"),
("  .bg-fh-acts{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:8px;", "  .bg-fh-acts{display:grid;grid-template-columns:minmax(0, 1fr);gap:8px;", "one column"),
("<!--BGVER=v2026.11.2145-->", "<!--BGVER=v2026.11.2146-->", "bgver"),
("const BG_BUILD = 'v2026.11.2145';", "const BG_BUILD = 'v2026.11.2146';", "build"),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{p}: {name}: {s.count(o)}"; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
