#!/usr/bin/env python3
"""v2260 games QA 04 -- Games help: Pot of Gold with Carry ties OFF voids a tied hole (it does not split it).

The engine (calcPotOfGold, v823, Tyler: "carry OFF -> a tied hole is VOID ... it does NOT split among those
tied") pays nobody on a tied hole when carry is off. The Games help said the opposite: "Off, a tie just splits
that hole's prize pool among the players who tied." Hand check, 4 players, hole worth 8, two tie for low,
carry off: app pays 0 / 0 / 0 / 0; the help text promised +2 / +2 / -2 / -2.

Fix: the help says what the app does. Text only -- no payout change. The sentence's first half is untouched
so its translations still match; the new second half needs adding to i18n (es/ko/ja/zh).

    python3 04_pot_of_gold_help_tie_is_void.py golf-app.html www/index.html
"""
import sys

EDITS = [
    ("Off, a tie just <em>splits</em> that hole's prize pool among the players who tied.",
     "Off, a tie just <em>voids</em> that hole's prize pool: nobody wins it and nothing rolls forward.",
     'help: Pot of Gold tie with carry off'),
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
        sys.exit('usage: 04_pot_of_gold_help_tie_is_void.py <html> [<html> ...]')
    main(sys.argv[1:])
