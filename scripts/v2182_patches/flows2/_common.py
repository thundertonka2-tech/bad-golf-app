# shared helper for the flows2 patchers (v2182): edits BOTH html files, every anchor must occur exactly once.
import os, sys
def run(edits, extra=None):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for f in ['golf-app.html', 'www/index.html']:
        p = os.path.join(root, f)
        s = open(p, encoding='utf-8').read()
        for old, new in edits:
            n = s.count(old)
            assert n == 1, (f, n, old[:120])
            s = s.replace(old, new)
        open(p, 'w', encoding='utf-8').write(s)
    if extra: extra(root)
    print('ok ' + os.path.basename(sys.argv[0]))
