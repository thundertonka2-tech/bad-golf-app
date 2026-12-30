#!/usr/bin/env python3
"""v2477 screens 02. "Fix the card" (pencil beside Par / SI on the Score screen): the note box sat behind the keyboard with nothing to scroll, the sheet
did not use the whole phone like every other pop-up, and it kept the old boxed X. Nothing about pars, hole handicaps or saving changes. Safe to run twice."""
R = [
 ("  .bg-si-ft .bg-btn { flex: 1; min-height: 48px; }", "  .bg-si-ft .bg-btn { flex: 1; min-height: 48px; }\n  @media (max-width: 640px) { .bg-si-ov { box-sizing: border-box; background: var(--bg-surface); } .bg-si-sheet { box-sizing: border-box; height: 100%; max-height: none; border-radius: 0; box-shadow: none; padding-top: calc(16px + env(safe-area-inset-top, 0px)); } }   /* v2477 */"),
 ("  document.body.appendChild(ov);\n  const close = () => { try { ov.remove(); } catch (e) {} };\n  const sum = (a, x, y) =>",
  "  document.body.appendChild(ov);\n  // v2477: the keyboard covers part of the sheet: end the sheet above it and bring the note into view\n  const _vv = window.visualViewport, _kbFit = () => { try { if (!ov.isConnected) { _vv.removeEventListener('resize', _kbFit); return; } const kb = Math.max(0, window.innerHeight - _vv.height - (_vv.offsetTop || 0)), up = kb > 90 && !(_vv.scale > 1.05); ov.style.paddingBottom = up ? kb + 'px' : ''; const a = document.activeElement; if (up && a && ov.contains(a)) a.scrollIntoView({ block: 'center' }); } catch (e) {} };\n  if (_vv && _vv.addEventListener) _vv.addEventListener('resize', _kbFit);\n  const close = () => { try { ov.remove(); } catch (e) {} };\n  const sum = (a, x, y) =>"),
 ("class=\"bg-btn bg-btn--ghost bg-btn--sm bg-si-x\"", "class=\"bg-btn bg-btn--ghost bg-btn--icon bg-si-x\""),
]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if all(b in s for a, b in R): print('already applied', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
