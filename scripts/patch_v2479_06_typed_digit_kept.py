#!/usr/bin/env python3
"""v2479: a tap in a number box selects what is in it a moment later. On a slow phone the first digit was already typed by then, got selected, and the next digit replaced it
   (handicap 12 saved as 2). Now it only selects when nothing has been typed since the tap. Safe to run twice."""
import os
A = """    setTimeout(() => {
      try {
        if (typeof t.select === 'function') t.select();
        if (typeof t.setSelectionRange === 'function' && t.value != null) {"""
B = """    const _was = t.value;
    setTimeout(() => {
      try {
        if (t.value !== _was || document.activeElement !== t) return;   // v2479: he has started typing: selecting now would make his next digit replace the first (12 became 2)
        if (typeof t.select === 'function') t.select();
        if (typeof t.setSelectionRange === 'function' && t.value != null) {"""
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read(); nl = '\r\n' if '\r\n' in s[:4000] else '\n'
    a, b = A.replace('\n', nl), B.replace('\n', nl)
    if b in s: print(f, 'already'); continue
    assert s.count(a) == 1, (f, s.count(a)); s = s.replace(a, b)
    open(f + '.tmp', 'w', encoding='utf-8', newline='').write(s); os.replace(f + '.tmp', f); print(f, 'ok')
