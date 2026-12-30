#!/usr/bin/env python3
# v2479: the version in both files (line 5 and BG_BUILD). Safe to run twice.
import re
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read()
    if 'BGVER=v2026.11.2479' in s and "const BG_BUILD = 'v2026.11.2479'" in s:
        print(f, 'already v2479'); continue
    for a, b in (('<!--BGVER=v2026.11.2478-->', '<!--BGVER=v2026.11.2479-->'), ("const BG_BUILD = 'v2026.11.2478'", "const BG_BUILD = 'v2026.11.2479'")):
        assert s.count(a) == 1, (f, a, s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print(f, 'v2479')
