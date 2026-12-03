#!/usr/bin/env python3
"""v2179 overnight QA (games) -- patch 03.
Tyler's rule: "$0 bets still show their result". A Pot of Gold set to 0 (base 0) decides every hole -- the engine records the
low score on each hole with value 0 -- but the Board/tile read "0 prize pools won / No holes decided yet."
Fix (display only): when no hole carried any value, the Pot of Gold card lists holes won per player ("Larry 6 · Gregory 4 ...")
and says who won (or leads) on holes.
Usage: python3 03_zero_dollar_pot_of_gold_holes_won.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("    if (rows.length === 0) div.innerHTML += `<div class=\"sub\">No holes decided yet.</div>`;\n",
  """    // v2179 overnight QA: a $0 Pot of Gold still shows its result -- holes won per player (the engine keeps the low score with value 0)
    let _pgZero = false;
    try {
      if (rows.length === 0) {
        const _zw = potofgold.results.filter(r => r && r.hole != null && !r.tied && !r.carryPayout && !(r.value > 0) && r.winner && r.winner !== 'No value');
        if (_zw.length) {
          const _cnt = {}; _zw.forEach(r => { _cnt[r.winner] = (_cnt[r.winner] || 0) + 1; });
          const _ls = Object.keys(_cnt).sort((a, b) => _cnt[b] - _cnt[a] || a.localeCompare(b));
          const _fin = !!g.finishedAt || (typeof allHolesScored === 'function' && allHolesScored(g));
          const _top = _ls.filter(n => _cnt[n] === _cnt[_ls[0]]);
          const _lead = _top.length > 1 ? (_fin ? 'Tied' : 'All square') : (_ls[0] + (_fin ? ' won' : ' leads') + (_ls.length > 1 ? ' (by ' + (_cnt[_ls[0]] - _cnt[_ls[1]]) + ')' : ''));
          div.querySelector('.head .val').textContent = _lead;
          div.innerHTML += `<div class="sub">Holes won (no stakes): ${_ls.map(n => escapeHtml(n) + ' ' + _cnt[n]).join(' \\u00b7 ')}</div>`;
          _pgZero = true;
        }
      }
    } catch (e) {}
    if (rows.length === 0 && !_pgZero) div.innerHTML += `<div class="sub">No holes decided yet.</div>`;
"""),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
