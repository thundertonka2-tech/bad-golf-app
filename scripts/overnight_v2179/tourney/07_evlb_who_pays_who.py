# v2179 overnight QA (tourney) 07: on the Event Leaderboard the transfer cards ("Tyler gives MC Donk 102") sat under a
# heading "Unit Totals" -- right under the units tiles (headed "Awards"), so the screen had the totals under one name and
# the transfers under the totals' name. Round complete calls these cards "Who pays who"; the leaderboard does too now.
# ("Awards" itself is left for Tyler -- see QUESTIONS.md; qa_v2133 pins that heading.)
import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
apply([(
"              html += '<h3 style=\"margin:14px 0 4px\">Unit Totals</h3>';\n              html += bgSettleCardsHtml(_dSt, _dNm);",
"              html += '<h3 style=\"margin:14px 0 4px\">Who pays who</h3>';   // v2179 overnight QA: the transfers, named as on Round complete\n              html += bgSettleCardsHtml(_dSt, _dNm);"
)], '07_evlb_who_pays_who')
