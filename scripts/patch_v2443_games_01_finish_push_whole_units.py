#!/usr/bin/env python3
"""v2443 overnight QA (games) -- patch 01: the "round finished" notification prints the settled whole-unit figure.

bgFinishSummaryLines (the lines the finish push carries to every player: "1. Larry 76 . +12") rounded each player's
units on its own with bgWhole (.50 goes down), so a 12.5 / -12.5 round read "+12 / -12" in the notification while the Board,
the Finish sheet and the texted results said "+13 / -13" (bgSettleNets, the v1998 "one whole-unit total everywhere" rule).
It could also print "+0". Now it goes through bgNetsWhole like every other total; an event cart (not zero-sum on its own)
keeps the per-player rounding, exactly as bgNetsWhole already does everywhere else.
Usage: python3 scripts/patch_v2443_games_01_finish_push_whole_units.py   (from the repo root)
"""
import sys
EDITS = [
 ("const m = (typeof money[p.id] === 'number') ? money[p.id] : null;\n      lines.push({ name: nm, gross: tot, money: m });",
  "const m = (typeof money[p.id] === 'number') ? money[p.id] : null;\n      lines.push({ name: nm, gross: tot, money: m, whole: (function () { try { const w = bgNetsWhole(money, g.players); return (w && typeof w[p.id] === 'number' && isFinite(w[p.id])) ? w[p.id] : null; } catch (e) { return null; } })() });   // v2443: the settled whole-unit figure, the same one the Board prints",
  "whole figure per line"),
 ("if (x.money != null && Math.round(x.money) !== 0) s += ' \u00b7 ' + (x.money > 0 ? '+' : '-') + ((typeof bgWhole === 'function') ? bgWhole(Math.abs(x.money)) : Math.round(Math.abs(x.money)));",
  "const _fw = (x.whole != null) ? x.whole : ((x.money != null) ? ((typeof bgWhole === 'function') ? bgWhole(x.money) : Math.round(x.money)) : 0);   // v2443\n      if (_fw) s += ' \u00b7 ' + (_fw > 0 ? '+' : '-') + Math.abs(_fw);",
  "print the whole figure"),
]
MARK = "// v2443: the settled whole-unit figure, the same one the Board prints"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
