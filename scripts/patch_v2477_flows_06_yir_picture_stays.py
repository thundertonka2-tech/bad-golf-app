#!/usr/bin/env python3
"""v2477: the Year in Review button on Home and Stats redrew its moving picture whenever a number beside it changed, so the picture jumped back to its first frame. Only the words are redrawn
now; the picture stays. Safe to run twice."""
R = [("      if (el._yirH !== h2) { el._yirH = h2; el.innerHTML = h2; }", "      if (el._yirH !== h2) { el._yirH = h2; const t = document.createElement('div'); t.innerHTML = h2; const o = el.querySelector('.bg-yir-tt'), nw = t.querySelector('.bg-yir-tt'); if (o && nw && el.querySelector('.bg-yir-pic img')) o.replaceWith(nw); else el.innerHTML = h2; }")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "o.replaceWith(nw); else el.innerHTML = h2;" in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
