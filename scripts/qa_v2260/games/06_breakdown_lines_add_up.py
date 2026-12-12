#!/usr/bin/env python3
"""v2260 games QA 06 -- casual round: the Per-game breakdown's lines add up to the player's Unit totals figure.

Each cell was rounded to a whole unit on its own (a 2.5 split printed "+2", Vegas 1.375 printed "+1"), while the
Total is the settled whole-unit figure -- so a row could read +2 +2 under a Total of +5. Same fault the tournament
breakdown had (tourney patch 01). The whole units are now handed out along the row by largest remainder: a figure
that is already whole never moves, a fractional one only goes to its own floor or ceiling, and if a row cannot be
reconciled it is printed the old way. DISPLAY ONLY -- nothing is written back; the engine rows, Unit totals and
who-pays-who are untouched. Self-contained (does not need the tourney patch's helper); apply after games patch 02.

    python3 06_breakdown_lines_add_up.py golf-app.html www/index.html
"""
import sys

EM = '—'
EDITS = [
    ("    sorted.forEach(p => {\n      breakdownHtml += `<tr style=\"border-top:1px solid var(--border)\">",
     "    sorted.forEach(p => {\n"
     "      // v2260: this row's cells as whole units that add up to the Total (largest remainder; display only)\n"
     "      let _rowW = null;\n"
     "      try {\n"
     "        const _v = games.map(x => (x.r.pool && x.r.pool.pending) ? 0 : (Number(x.r.money[p.id]) || 0)), _w = _v.map(x => bgWhole(x));\n"
     "        const _frac = x => Math.abs(x - Math.round(x)) > 0.005;\n"
     "        let _res = Math.round((Number(_settledNet[p.id]) || 0) - _w.reduce((a, x) => a + x, 0)), _guard = _v.length * 2 + 4;\n"
     "        while (_res !== 0 && _guard-- > 0) {\n"
     "          let _pick = -1, _best = -Infinity;\n"
     "          _v.forEach((x, i) => { if (!_frac(x)) return; const d = _res > 0 ? (_w[i] < Math.ceil(x) ? x - _w[i] : null) : (_w[i] > Math.floor(x) ? _w[i] - x : null); if (d != null && d > _best) { _best = d; _pick = i; } });\n"
     "          if (_pick < 0) break;\n"
     "          if (_res > 0) { _w[_pick] += 1; _res -= 1; } else { _w[_pick] -= 1; _res += 1; }\n"
     "        }\n"
     "        if (_res === 0) _rowW = _w;\n"
     "      } catch (e) { _rowW = null; }\n"
     "      breakdownHtml += `<tr style=\"border-top:1px solid var(--border)\">",
     'renderBoard breakdown: whole units per row'),
    ("      games.forEach(x => {\n        const v = x.r.money[p.id] || 0;\n        const cls = v > 0.005 ? 'pos' : (v < -0.005 ? 'neg' : 'zero');\n",
     "      games.forEach((x, _gi) => {\n        const v = x.r.money[p.id] || 0;\n        const cls = v > 0.005 ? 'pos' : (v < -0.005 ? 'neg' : 'zero');\n",
     'renderBoard breakdown: column index'),
    ("        let _cell = (Math.abs(v) < 0.005 ? '" + EM + "' : signed(v));\n",
     "        let _cell = (Math.abs(v) < 0.005 ? '" + EM + "' : signed((_rowW && typeof _rowW[_gi] === 'number') ? _rowW[_gi] : v));   // v2260: adds up to the Total\n",
     'renderBoard breakdown: cell'),
]


def main(paths):
    for p in paths:
        src = open(p, encoding='utf-8').read()
        for old, new, name in EDITS:
            assert src.count(old) == 1, name + ' (' + str(src.count(old)) + ' matches in ' + p + ')'
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
        print('patched', p, '(' + str(len(EDITS)) + ' edits)')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: 06_breakdown_lines_add_up.py <html> [<html> ...]')
    main(sys.argv[1:])
