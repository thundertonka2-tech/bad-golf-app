#!/usr/bin/env python3
"""v2182 Tyler decision Q5 (games2): Banker's first round pre-fills the default value with 1, so ticking Banker just works.
The remembered last value still wins (and a remembered 0 now counts -- "0 allowed"); a saved round's own value still
wins over both (applySavedConfig). A box the player clears still asks for a number (0 plays for nothing).
Usage: python3 04_q5_banker_default_one.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("    if (_db && !_db.value) { var _v = localStorage.getItem('golf:banker-default-bet'); if (_v && parseFloat(_v) > 0) _db.value = _v; }\n",
  "    // v2182 Tyler decision Q5: the remembered value (0 included) wins; with nothing remembered the box starts at 1\n"
  "    if (_db && !_db.value) { var _v = localStorage.getItem('golf:banker-default-bet'); _db.value = (_v != null && _v !== '' && isFinite(parseFloat(_v)) && parseFloat(_v) >= 0) ? String(parseFloat(_v)) : '1'; }\n"),
 ("      if (_db > 0) localStorage.setItem('golf:banker-default-bet', String(_db));\n",
  "      if (_db > 0 || ($('banker-default-bet') && String($('banker-default-bet').value).trim() !== '' && _db === 0)) localStorage.setItem('golf:banker-default-bet', String(_db));   // v2182 Tyler decision Q5: a typed 0 is remembered too\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
