#!/usr/bin/env python3
"""v2263 look -- shared assert-and-replace helper (must travel with the patchers in this folder)."""
import sys
def run(edits, paths=None):
    paths = sys.argv[1:] if paths is None else paths
    assert paths, 'usage: <patcher>.py golf-app.html www/index.html'
    for p in paths:
        src = open(p, encoding='utf-8').read()
        for old, new, name in edits:
            assert src.count(old) == 1, '%s (%s): %d matches' % (name, p, src.count(old))
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
        print('patched', p, '(%d edits)' % len(edits))
