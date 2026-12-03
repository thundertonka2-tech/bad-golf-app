# v2179 overnight QA (tourney) 04: Tournament Summary / Game Totals / TV board -- the field Birdie Bump row named ONE
# winner even when two players finished level (MC Donk and Tim Payne both +26: only "MC Donk" showed). Every player
# level at the top is named now ("MC Donk & Tim Payne"), same as Low Net / Long Putt ties. While the day is still live the
# row named whoever came first in the list (every money figure is 0 until the day is in -- the TV board showed "Heath
# Stanley" leading the bump with 1 birdie while Tim had 3): the live leader is ranked by the running figure, then birdies.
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
"        const top = (d.rows || []).slice().sort((a, b) => (b.money || 0) - (a.money || 0))[0];",
"        const _bv = x => d.complete ? (Number(x.money) || 0) : (Number(x.live) || 0);   // v2179 overnight QA: live = the running figure\n"
"        const top = (d.rows || []).slice().sort((a, b) => (_bv(b) - _bv(a)) || ((Number(b.made) || 0) - (Number(a.made) || 0)))[0];"
), (
"          top ? top.name : '',\n          (made.reduce((n, x) => n + x.made, 0) + ' birdie'",
"          (function () { try { if (top && _bv(top) > 0.005) { const _lv = (d.rows || []).filter(x => Math.abs(_bv(x) - _bv(top)) < 0.005); if (_lv.length > 1) return _lv.map(x => x.name).join(' & '); } } catch (e) {} return top ? top.name : ''; })(),   // v2179 overnight QA: a tie at the top names everyone level\n          (made.reduce((n, x) => n + x.made, 0) + ' birdie'"
)], '04_pot_birdie_tie')
