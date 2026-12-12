#!/usr/bin/env python3
"""v2260 games QA 02 -- Per-game breakdown: the Unit restrictions adjustment is a column too.

With a max loss set (v2186 Unit restrictions) computeAllGameMoney adds a 'unitcap' row to byGame, and every
total on the Board is the capped figure. The Board's Per-game breakdown is built from a hand-written list of
game results, which has no such row -- so a capped round read "Nassau -30, Skins -50 ... Total -10" with
nothing on the Board saying where the other 70 went, and a ONE-game capped round showed no breakdown at all.
(The running-total pop-up and the hole recap read byGame and already show the row; a cart's own capped games
in a tournament already come through as a "(your group)" column.)

Fix: when the round's own cap moved units, add its row as the last column, "Unit restrictions". No payout
changes -- the column is the engine's own adjustment row.

    python3 02_breakdown_shows_unit_restrictions.py golf-app.html www/index.html
"""
import sys

EDITS = [
    ("  if (games.length > 1) {\n    // Wrap in a horizontally scrollable container so 4+ games + Total column",
     "  // v2260: Unit restrictions -- the cap's own adjustment row is the last column, so the cells add up to the Total\n"
     "  try {\n"
     "    const _ucRow = (moneyData.byGame || []).find(b => b && b.key === 'unitcap' && b.money);\n"
     "    if (_ucRow && Object.keys(_ucRow.money).some(id => Math.abs(_ucRow.money[id] || 0) >= 0.005)) games.push({ key: 'Unit restrictions', r: { money: _ucRow.money } });\n"
     "  } catch (e) {}\n"
     "  if (games.length > 1) {\n    // Wrap in a horizontally scrollable container so 4+ games + Total column",
     'renderBoard: unit cap column in the Per-game breakdown'),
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
        sys.exit('usage: 02_breakdown_shows_unit_restrictions.py <html> [<html> ...]')
    main(sys.argv[1:])
