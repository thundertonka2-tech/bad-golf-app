#!/usr/bin/env python3
"""09 — Stats "Lifetime Games" tile: a 0-unit total reads "0" in plain text, not a green "+0".

Bug: lifetimeMoney >= 0 got a '+' and the money-positive green, so a player who has only played
no-stakes / $0 rounds saw a green "+0" as if they were up. Zero (rounding to 0) is neutral now.
Usage: python3 09_lifetime_games_zero_neutral.py <repo root>
"""
import sys, os
root = sys.argv[1]
OLD = """  const moneyTxt = validMoney.length ? (lifetimeMoney >= 0 ? '+' : '−') + '' + bgWhole(Math.abs(lifetimeMoney)) : 'N/A';   // v1011
  const moneyColor = validMoney.length ? (lifetimeMoney >= 0 ? 'var(--money-pos,var(--money-pos))' : 'var(--danger)') : '';"""
NEW = """  const _bgLtZero = Math.abs(lifetimeMoney) < 0.5;   // v2179 overnight QA: a 0 total is neutral -- no green "+0"
  const moneyTxt = validMoney.length ? (_bgLtZero ? '0' : (lifetimeMoney >= 0 ? '+' : '−') + '' + bgWhole(Math.abs(lifetimeMoney))) : 'N/A';   // v1011
  const moneyColor = (validMoney.length && !_bgLtZero) ? (lifetimeMoney >= 0 ? 'var(--money-pos,var(--money-pos))' : 'var(--danger)') : '';"""
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    if NEW in src: print('already', f); continue
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print('patched', f)
