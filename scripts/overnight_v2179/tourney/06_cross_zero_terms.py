# v2179 overnight QA (tourney) 06: a $0 cross bet's tile read "cross bet · 0 flat" (Quota: Kevin vs Rolo) while the same
# kind of bet inside a group reads "group bet · no stakes" and the Cross bets list says "bragging rights". A 0-unit cross
# bet now reads "cross bet · no stakes" (its result line is unchanged: "Kevin won (by 1)").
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
"    const terms = (x, side) => TT('cross bet') + ' · ' + String(Number(x.value) || 0) + (x.xkind ?",
"    const terms = (x, side) => !(Number(x.value) > 0) ? (TT('cross bet') + ' · ' + TT('no stakes') + (x.xkind === 'quota' ? '' : ' · ' + (x.net === false ? TT('gross') : TT('net')))) : TT('cross bet') + ' · ' + String(Number(x.value) || 0) + (x.xkind ? /* v2179 overnight QA: a 0-unit bet says no stakes */"
), (
"terms: TT('cross bet') + ' · ' + String(inst.value || 0) + (kind === 'nassau' ? '/side' : '') + ' · '",
"terms: TT('cross bet') + ' · ' + /* v2179 overnight QA: 0 units = no stakes */ (Number(inst.value) > 0 ? String(inst.value) + (kind === 'nassau' ? '/side' : '') : TT('no stakes')) + ' · '"
)], '06_cross_zero_terms')
