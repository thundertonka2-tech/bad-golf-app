#!/usr/bin/env python3
"""v2454 (Tyler 12/29): "can you make these look and feel the same, the regular scoring one is good the quota one just needs to follow the same formatting. Do this for all the new game tabs".
The hole-by-hole table under every game tab takes the Scores card's look (CSS in v2454_game_card_look.css), gains its HCP row, stroke dots and strokes under OUT / IN. Figures are untouched.
Run after patch_v2454_01. Safe to run twice."""
import os
H = os.path.dirname(os.path.abspath(__file__)); CSS = open(os.path.join(H, 'v2454_game_card_look.css'), encoding='utf-8').read(); A, B = "  .bg-gc-cap { margin: 10px 4px 8px;", "  .t2-grp-tt { display: flex;"
EDITS = [
 ("const N = bgScStandModel(g).nines, cols = bgScStandColors(g) || {};\n  const av = p =>", "const SM = bgScStandModel(g), N = SM.nines, HO = {}, cols = bgScStandColors(g) || {}; let dots = false; (SM.rows || []).forEach(r => { HO[r.id] = r.holes || []; });\n  const av = p =>", 'strokes'),
 ("  N.forEach(n => { const f = n.from; let par = 0; h += '<div class=\"bg-gc-card\"", "  h += '<div class=\"bg-gc-cards\">';\n  N.forEach(n => { const f = n.from; let par = 0; h += '<div class=\"bg-gc-card\"", 'one card'),
 ("h += '<span class=\"bg-gc-pr\">' + (par || '') + '</span>';\n", "h += '<span class=\"bg-gc-pr\">' + (par || '') + '</span>'; if (g.sis) { h += '<span class=\"bg-gc-hc l\">HCP</span>'; for (let i = f; i < f + 9; i++) h += '<span class=\"bg-gc-hc\">' + (g.sis[i] == null ? '' : E(String(g.sis[i]))) + '</span>'; h += '<span class=\"bg-gc-hc\"></span>'; }\n", 'HCP row'),
 ("e = r.nine(f, f + 9); h += '<span class=\"bg-gc-n l\">'", "e = r.nine(f, f + 9), ho = HO[r.p.id] || []; let gs = 0, any = false; h += '<span class=\"bg-gc-n l\">'", 'line'),
 ("const c = r.c[i], s = sc[i]; h += c ? '<span class=\"bg-gc-c ' + c.cls + (c.t.length > 3 ? ' xs' : c.t.length > 2 ? ' sm' : '') + '\"><span>'", "const c = r.c[i], s = sc[i], st = Number(ho[i] && ho[i].st) || 0, at = st > 0 ? ' data-st=\"' + (st > 1 ? '\\u2022\\u2022' : '\\u2022') + '\"' : ''; if (at) dots = true; if (s != null) { gs += Number(s) || 0; any = true; } h += c ? '<span class=\"bg-gc-c ' + c.cls + (c.t.length > 3 ? ' xs' : c.t.length > 2 ? ' sm' : /^[+\\u2212]\\d$/.test(c.t) ? ' two' : '') + '\"' + at + '><span>'", 'cell'),
 (": '<span class=\"bg-gc-c z\">' + (s != null ?", ": '<span class=\"bg-gc-c z\"' + at + '>' + (s != null ?", 'blank cell'),
 ("+ '</small>' : '\\u00b7') + '</span>'; }", "+ '</small>' : '\\u2013') + '</span>'; }", 'no score yet: a dash, as on Scores'),
 ("E(String(e[0])) + '</b>'; };\n    if (V.teams)", "E(String(e[0])) + (any ? '<small>' + gs + '</small>' : '') + '</b>'; };\n    if (V.teams)", 'strokes under OUT'),
 ("    h += '</div></div>'; });\n  if (V.note) h += '<p class=\"bg-gc-cap\">'", "    h += '</div></div>'; });\n  h += '</div>'; if (V.note) h += '<p class=\"bg-gc-cap\">'", 'close'),
 ("'\"></i>' + E(k[1]) + '</span>').join('') + '</div>';\n}\nfunction bgGcWrap", "'\"></i>' + E(k[1]) + '</span>').join('') + (dots ? '<span><span class=\"bg-ss-dot\" aria-hidden=\"true\">\\u2022</span>' + E(T('gets a stroke on that hole')) + '</span>' : '') + '</div>';\n}\nfunction bgGcWrap", 'key'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if CSS in s and all(n in s for _, n, _ in EDITS): print('already applied:', f); continue
    assert s.count(A) == 1 and s.count(B) == 1; s = s[:s.index(A)] + CSS + s[s.index(B):]
    for o, n, w in EDITS:
        assert s.count(o) == 1, (f, w, s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
