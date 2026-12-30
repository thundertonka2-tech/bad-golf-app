#!/usr/bin/env python3
"""v2477 screens 06. Trip sheets (and every other full-screen sheet of that kind): the keyboard covered the Amount, Note and flight-number boxes and the sheet had nothing left to scroll,
because only the other kind of pop-up was shortened while the keyboard is up. The sheet now ends above the keyboard, so the app's own "bring the field into view" works.
The same sheets can no longer be dragged sideways (a long tourney name in the trip form did that at 320), and the sponsor's hole buttons fit a 320 phone. Safe to run twice."""
R = [
 ("    .bdg-ov.bg-mfull > .bdg-sheet > .bdg-grab{display:none}", "    .bdg-ov.bg-mfull > .bdg-sheet > .bdg-grab{display:none}\n    .bdg-ov.bg-mfull > .bdg-sheet{overflow-x:hidden !important}\n    body.kb-open .bdg-ov.bg-mfull > .bdg-sheet{height:var(--vvh,100dvh) !important;max-height:var(--vvh,100dvh) !important;align-self:flex-start}   /* v2477 */"),
 ("Sponsored holes <span style=\"font-weight:400;color:var(--text-muted)\">(optional)</span></div><div style=\"display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px\">", "Sponsored holes <span style=\"font-weight:400;color:var(--text-muted)\">(optional)</span></div><div style=\"display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px\">"),
]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if all(b in s for a, b in R): print('already applied', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
