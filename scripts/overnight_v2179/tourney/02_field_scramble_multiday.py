# v2179 overnight QA (tourney) 02: the field Scramble pool never paid on a multi-day event whose other day(s) were not
# scramble days. Every finished non-scramble card made an empty day (0 teams, 0 rounds) that counted as "not complete",
# so t2ComputeFieldScramble().complete stayed false and t2ComputeCombinedPayouts (which waits on .complete) never booked
# the pool. A card with no scramble scores that is not a scramble round now stays out of the scramble days.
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
"      const day = Number((g.t2 && g.t2.day) || 1);\n      const D = byDay[day] || (byDay[day] = { teams: [], rounds: 0, finished: 0 });\n      // v2002 (matrix TOURNEY-12)",
"      const day = Number((g.t2 && g.t2.day) || 1);\n"
"      // v2179 overnight QA: a card that is not a scramble round (another day's stroke / quota card) is not a scramble team\n"
"      if (!holes) { try { const _isScr = !!(g.games && g.games.scramble) || !!(g.t2 && Array.isArray(g.t2.dayGameKeys) && g.t2.dayGameKeys.indexOf('scramble') >= 0) || !!(g.t2 && /scramble/i.test(String(g.t2.format || ''))); if (!_isScr) return; } catch (e) {} }\n"
"      const D = byDay[day] || (byDay[day] = { teams: [], rounds: 0, finished: 0 });\n      // v2002 (matrix TOURNEY-12)"
)], '02_field_scramble_multiday')
