#!/usr/bin/env python3
# v2260 flows 02 -- the Board's Nassau result line ("F=Kevin (+6) · B=... · O=...") put the winner's name on the page as
# raw HTML. A name with < > in it (typed by anyone who joins the round) became live markup on every phone showing the
# Board and its game tile. The three segment texts are plain text; escape them like the names beside them.
import sys
EDITS = [
 ("""F: ${m.front || '— (in progress)'}""", """F: ${escapeHtml(String(m.front || '— (in progress)'))}""", 'group F'),
 ("""B: ${m.back || '— (in progress)'}""", """B: ${escapeHtml(String(m.back || '— (in progress)'))}""", 'group B'),
 ("""O: ${m.overall || '— (in progress)'}""", """O: ${escapeHtml(String(m.overall || '— (in progress)'))}""", 'group O'),
 ("""F=${m.front || '—'} · B=${m.back || '—'} · O=${m.overall || '—'}""", """F=${escapeHtml(String(m.front || '—'))} · B=${escapeHtml(String(m.back || '—'))} · O=${escapeHtml(String(m.overall || '—'))}""", 'head to head'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + path + ')'
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
