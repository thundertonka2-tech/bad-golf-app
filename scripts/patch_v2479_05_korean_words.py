#!/usr/bin/env python3
# v2479: short Korean words on buttons no longer break in the middle on a small phone. Safe to run twice.
A = '''  html[lang="ja"] .bottom-nav .bnav-logo-text .circle, html[lang="ko"] .bottom-nav .bnav-logo-text .circle { font-size: 12px; letter-spacing: 0; }'''
N = '''  html[lang="ko"] button, html[lang="ko"] .bgtx-hdl small, html[lang="ko"] .bgrd-lv span { word-break: keep-all; }   /* v2479: Korean breaks at spaces, not inside a word */\n'''
import os
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read()
    if N.strip() in s: print(f, 'already'); continue
    nl = '\r\n' if '\r\n' in s[:2000] else '\n'
    assert s.count(A) == 1, (f, s.count(A))
    s = s.replace(A, N.replace('\n', nl) + A)
    open(f + '.tmp', 'w', encoding='utf-8', newline='').write(s); os.replace(f + '.tmp', f); print(f, 'ok')
