#!/usr/bin/env python3
"""v2480: Best Ball Pool on a day that ended early spread each player's handicap strokes over the holes that counted instead of the whole card (12 holes: a 14 got a stroke on every hole and two on two of them). Safe to run twice."""
A = "    if (g._bgEarly && g._bgEarly.n > 0) nH = g._bgEarly.n;\n    const D = byDay[day] || (byDay[day] = { day: day,"
B = "    const _card = nH;   // v2480: strokes fall by the card's stroke indexes, 9 or 18, also when the day ended early\n" + A
C = "const v = (useNet && g.sis) ? netHoleScore(Number(s), hcp, siFor(g, p.id, h), par, g.hcpRules || null, nH) : Number(s);\n        try { T.balls[h].push(v); }"
D = C.replace("|| null, nH)", "|| null, _card)")
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read(); nl = '\r\n' if '\r\n' in s[:4000] else '\n'; z = lambda x: x.replace('\n', nl)
    if z(B) in s: print(f, 'already'); continue
    for a, b in ((A, B), (C, D)): assert s.count(z(a)) == 1, (f, a[:60], s.count(z(a))); s = s.replace(z(a), z(b))
    open(f, 'w', encoding='utf-8', newline='').write(s); print(f, 'ok')
