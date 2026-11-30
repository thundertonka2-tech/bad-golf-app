#!/usr/bin/env python3
# v2117 (Tyler 11/30 09:43, Games sheet screenshot): "We don't need this standing whole field section anymore. Its all
# on the score card tiles above."
# v2110 hid "Standings - whole field" only when the tiles were the multi-cart field. A one-group event (and the group
# tab) still showed it under the tiles. Now it is hidden whenever the scorecard is in tiles; Standard brings it back.
import sys
OLD_V, NEW_V = 'v2026.11.2116', 'v2026.11.2117'
def patch(path):
    src = open(path, encoding='utf-8').read()
    old = "    body.classList.toggle('bg-rb-tiles', on && !!(M && M._field));\n"
    assert src.count(old) == 1, (path, 'toggle', src.count(old))
    src = src.replace(old, "    body.classList.toggle('bg-rb-tiles', on);   // v2117: the tiles are the standings, one group or many\n")
    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)
for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
