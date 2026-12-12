#!/usr/bin/env python3
"""v2260 games QA 01 -- the score screen must survive a Banker hole that has no banker.

getBankerForHole returns null by design when a hole's recorded banker pick matches nobody still in the game
(v1507 "refuse, do not guess": the pick names a player who then left / is not on this phone's card) and when
the Banker game is down to fewer than 3 players (a player removed mid-round). The banner's header already
prints an em dash for that, but the banker's own press row read banker.name and threw. renderScoreEntry
calls renderGameBanners BEFORE it rebuilds the score rows, so the throw left the PREVIOUS hole's score rows
(and its numbers) on screen for the new hole, and dropped every other game's banner and the running totals.

Fix: (1) no banker = no banker press row (the em-dash header + "Change pick" stay); (2) the banner call in
renderScoreEntry is wrapped so a banner fault can never again stop the score rows from painting.

    python3 01_score_screen_survives_missing_banker.py golf-app.html www/index.html
"""
import sys

EDITS = [
    ("            <strong>${escapeHtml(banker.name)}</strong> <span class=\"bg-bk-tag\">Banker</span>",
     "            <strong>${banker ? escapeHtml(banker.name) : '\\u2014'}</strong> <span class=\"bg-bk-tag\">Banker</span>",
     'banker row: null-safe name'),
    ("        playerBetsCtr.appendChild(bankerRow);\n",
     "        if (banker) playerBetsCtr.appendChild(bankerRow);   // v2260: no banker on this hole (unresolved pick / under 3 players) = no banker press row\n",
     'banker row: only with a banker'),
    ("  // Render game-specific banners (Banker, Wolf)\n  renderGameBanners();\n",
     "  // Render game-specific banners (Banker, Wolf)\n"
     "  // v2260: a banner fault must never stop the score rows below from painting (they showed the previous hole's)\n"
     "  try { renderGameBanners(); } catch (e) { try { console.warn('[BadGolf] renderGameBanners', e); } catch (e2) {} }\n",
     'renderScoreEntry: banners cannot block the score rows'),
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
        sys.exit('usage: 01_score_screen_survives_missing_banker.py <html> [<html> ...]')
    main(sys.argv[1:])
