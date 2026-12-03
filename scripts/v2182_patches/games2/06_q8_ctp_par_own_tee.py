#!/usr/bin/env python3
"""v2182 Tyler decision Q8 (games2): Closest to the Pin "must make par" (and Hero Tax) judges each closest player against
HIS OWN tee par -- the same rule as Par 3 Greenie (v2002), Skins, Birdie Bump, Stableford, Quota. It used the card par,
so on a hole that is a par 3 on the card but a par 4 from the forward tee a 4 counted as "worse than par".
Group CTP (calcCtp) and the event's field CTP / greenie pool (t2ComputeFieldCtp's candidate par) both change.
Usage: python3 06_q8_ctp_par_own_tee.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("""        const s = (g.scores && g.scores[w.id]) ? g.scores[w.id][Number(h) - 1] : null;
        if (s == null || s === '' || _par == null) m = 'noscore';
        else if (Number(s) > _par) m = _tax ? 'herotax' : 'nopar';""",
  """        const s = (g.scores && g.scores[w.id]) ? g.scores[w.id][Number(h) - 1] : null;
        let _wPar = _par; try { const _tp = parFor(g, w.id, Number(h) - 1); if (_tp != null && isFinite(Number(_tp))) _wPar = Number(_tp); } catch (e) {}   // v2182 Tyler decision Q8: his own tee par, like Greenie
        if (s == null || s === '' || _wPar == null) m = 'noscore';
        else if (Number(s) > _wPar) m = _tax ? 'herotax' : 'nopar';"""),
 ("""        par: (Array.isArray(g.pars) && g.pars[Number(h) - 1] != null) ? Number(g.pars[Number(h) - 1]) : null };""",
  """        par: (() => { let _cp = (Array.isArray(g.pars) && g.pars[Number(h) - 1] != null) ? Number(g.pars[Number(h) - 1]) : null; try { const _tp = parFor(g, w.id, Number(h) - 1); if (_tp != null && isFinite(Number(_tp))) _cp = Number(_tp); } catch (e2) {} return _cp; })() };   // v2182 Tyler decision Q8: the closest player's own tee par"""),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
