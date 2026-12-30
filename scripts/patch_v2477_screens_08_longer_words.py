#!/usr/bin/env python3
"""v2477 screens 08. Spanish on a phone: the setup steps' first tab read "onfiguracio" (both ends cut off) and the trip countdown ran out of its tile. A step is now as wide as its word,
and the countdown goes to a second line when it does not fit. In Japanese the "handicap basis" choice in a new round ran out of its button. English looks the same. On a 320 phone a one-word surname longer than the line (Closest to the pin) no longer runs under the units. Safe to run twice."""
R = [
 (".bg-gt-ctp-m b{font-weight:700;color:var(--bg-text);overflow-wrap:normal;word-break:normal}", ".bg-gt-ctp-m b{font-weight:700;color:var(--bg-text);overflow-wrap:break-word;word-break:normal}"),
 (".bg-btn.t2wz-sec{flex:1 1 60px;min-width:60px;max-width:120px;padding:6px 4px !important}", ".bg-btn.t2wz-sec{flex:1 1 60px;min-width:auto;max-width:120px;padding:6px 4px !important}"),
 ("  .bgtf-l{white-space:nowrap}", "  .bgtf-l{white-space:nowrap} :root:not([lang|=\"en\"])[lang] .bgtf{flex-wrap:wrap;row-gap:2px} :root:not([lang|=\"en\"])[lang] :is(.bg-sseg-basis, .bg-sseg-holes) .bg-btn.bg-sseg-b.bg-sseg-b.bg-sseg-b{white-space:normal;height:auto;min-height:44px;line-height:1.2;overflow-wrap:anywhere} :root:not([lang|=\"en\"])[lang] .bgtx-mtile.is-calc > .bgtx-mtl.bgtx-mtl{flex:0 1 auto;min-width:0} :root:not([lang|=\"en\"])[lang] .track-row .tk-lbl{white-space:normal;min-width:0;overflow-wrap:anywhere}"),
]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if all(b in s for a, b in R): print('already applied', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
