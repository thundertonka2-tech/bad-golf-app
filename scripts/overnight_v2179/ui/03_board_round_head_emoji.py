#!/usr/bin/env python3
# v2179 overnight QA (ui) -- 03: the Board's round header line ("🏆 Bad Golf Wednesday 12/2 · Buffalo Creek · Group 1")
# loses its trophy -- the line is the screen's title and Tyler wants no emoji on titles.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 03_....py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
OLD = "      if (g.t2 && g.t2.name) bits.unshift('🏆 ' + g.t2.name);"
NEW = "      if (g.t2 && g.t2.name) bits.unshift(g.t2.name);   // v2179 overnight QA: no emoji on the Board's title line"
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print(f, 'ok')
