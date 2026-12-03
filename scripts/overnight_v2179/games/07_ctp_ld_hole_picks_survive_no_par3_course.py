#!/usr/bin/env python3
"""v2179 overnight QA (games) -- patch 07.
refreshParHoleChips() hides CTP hole chips that are not par 3 (Long Drive: not par 4/5) and un-ticks them. When the course has
NO hole of that par it falls back to showing every chip -- but it had already stripped every tick on the way, so on such a card
(a blank/untitled course of all par 4s, a par-3-less nine) any CTP pick was silently wiped by the next par-grid input, and the
round then refused to save ("Closest to the Pin: tap at least one qualifying hole") or reopened without its holes.
Fix: decide whether the filter applies BEFORE touching any tick; the fallback keeps the picks.
Usage: python3 07_ctp_ld_hole_picks_survive_no_par3_course.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("""      let anyShown = false;
      row.querySelectorAll('.junk-chip[data-hole]').forEach(chip => {   // v1833: never the "Any hole" chip
        const h = parseInt(chip.dataset.hole, 10);
        const ok = !known || (typeof wantPar === 'function' ? wantPar(pars[h - 1]) : (pars[h - 1] === wantPar));
        chip.style.display = ok ? '' : 'none';
        if (!ok) chip.classList.remove('active');
        if (ok) anyShown = true;
      });
      if (known && !anyShown) row.querySelectorAll('.junk-chip[data-hole]').forEach(chip => { chip.style.display = ''; });""",
  """      let anyShown = false;
      const _fit = h => !known || (typeof wantPar === 'function' ? wantPar(pars[h - 1]) : (pars[h - 1] === wantPar));
      // v2179 overnight QA: no hole of that par -> every chip shows and the picks stay (they used to be stripped first)
      const _anyFit = Array.from(row.querySelectorAll('.junk-chip[data-hole]')).some(chip => _fit(parseInt(chip.dataset.hole, 10)));
      row.querySelectorAll('.junk-chip[data-hole]').forEach(chip => {   // v1833: never the "Any hole" chip
        const h = parseInt(chip.dataset.hole, 10);
        const ok = !_anyFit || _fit(h);
        chip.style.display = ok ? '' : 'none';
        if (!ok) chip.classList.remove('active');
        if (ok) anyShown = true;
      });
      if (known && !anyShown) row.querySelectorAll('.junk-chip[data-hole]').forEach(chip => { chip.style.display = ''; });"""),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
