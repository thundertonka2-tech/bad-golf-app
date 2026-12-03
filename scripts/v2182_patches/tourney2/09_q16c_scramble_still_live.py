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
# v2182 Tyler decision Q16 (c): the field Scramble pool vanished from the breakdown while a group was still out (it is
# only bumped once complete and had no "pending" entry). It now shows as a column reading "still live" / "not settled".
apply([
("      if (fieldTQ4 && (fieldTQ4.perDay || []).some(d => (d.value || 0) > 0)) { gameTotals['Team Quota (teams)']",
 "      if (fieldScram && fieldScram.complete === false) { gameTotals['Scramble (field)'] = gameTotals['Scramble (field)'] || {}; _alwaysShowGameLabels.add('Scramble (field)'); _pendingGameLabels.add('Scramble (field)'); }   // v2182 Tyler decision Q16c\n"
 "      if (fieldTQ4 && (fieldTQ4.perDay || []).some(d => (d.value || 0) > 0)) { gameTotals['Team Quota (teams)']"),
], '09_q16c_scramble_still_live')
