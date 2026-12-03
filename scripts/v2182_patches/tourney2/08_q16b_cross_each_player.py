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
# v2182 Tyler decision Q16 (b): a 3+ player cross Quota / Stroke play tile read "cross bet · 5 flat"; every loser pays the
# winner 5, so it now reads "cross bet · 5 from each player". Two-player bets keep "flat".
apply([
(": ' ' + TT('flat')) : (side ? '/side' : ''))",
 ": ((Array.isArray(x.keys) && x.keys.length > 2) ? ' ' + TT('from each player') : ' ' + TT('flat'))) /* v2182 Tyler decision Q16b */ : (side ? '/side' : ''))"),
], '08_q16b_cross_each_player')
