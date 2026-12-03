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
# v2182 Tyler decision Q11: the Event Leaderboard's "Awards" heading reads "Unit totals" (the same section every other
# screen calls Unit totals).
apply([
("      html += '<h3 style=\"margin:14px 0 8px;font-size:15px;font-weight:700\">Awards</h3>';   // v2133: no emoji on the tile screens",
 "      html += '<h3 style=\"margin:14px 0 8px;font-size:15px;font-weight:700\">Unit totals</h3>';   // v2133: no emoji on the tile screens   // v2182 Tyler decision Q11: was \"Awards\""),
], '02_q11_unit_totals_heading')
