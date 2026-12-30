#!/usr/bin/env python3
"""v2477 tourneys 09. A plus handicap read as "HCP -2" in the tourney's Add player list and in a scheduled round's details; now "+2" like everywhere else."""
R = [
 ("(HCP ' + h + '", "(HCP ' + _bgTxHcpTxt(h) + '"),
 ("var hcp = (p.hcp!=null && p.hcp!=='') ? esc(String(p.hcp)) : '\u2014';", "var hcp = (p.hcp!=null && p.hcp!=='') ? esc(_bgTxHcpTxt(p.hcp) || String(p.hcp)) : '\u2014';   // v2477"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "(HCP ' + _bgTxHcpTxt(h) + '" in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
