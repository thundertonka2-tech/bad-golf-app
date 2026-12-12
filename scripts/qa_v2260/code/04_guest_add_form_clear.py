#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2260 QA (code) 04 -- 'Add "Bob Jones" as a guest' kept the handicap and phone typed for someone else.

The player picker's search row "Add <name> as a guest" opens the add-player form and fills first/last
name. It is meant to clear the form first, but called a helper (_bgRosterAddClear) that only exists
inside a different function, so the call threw, was swallowed, and whatever handicap / phone number
was still sitting in the form from an earlier, unsaved entry went onto the new guest.
Fix: the helper is shared (window._bgRosterAddClear) and the search row clears the four boxes itself
if the helper is not there yet.
"""
import sys
PATCH = '04_guest_add_form_clear'
EDITS = [
    ("        try { _bgRosterAddClear(); } catch (e) {}\n        f.style.display = 'block';",
     "        try { if (typeof window._bgRosterAddClear === 'function') window._bgRosterAddClear(); else ['roster-add-first', 'roster-add-last', 'roster-add-hcp', 'roster-add-phone'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; }); } catch (e) {}   // v2260 QA: the helper lived in another function, so this never ran\n        f.style.display = 'block';",
     'guest row: clear the form'),
    ("  const _bgRosterAddClear = () => {",
     "  const _bgRosterAddClear = window._bgRosterAddClear = () => {",
     'share the helper'),
]

def apply(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (PATCH, name, src.count(old), path)
        src = src.replace(old, new, 1)
    open(path, 'w', encoding='utf-8').write(src)
    print('%s: %d edit(s) applied to %s' % (PATCH, len(EDITS), path))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: python3 %s golf-app.html [www/index.html ...]' % sys.argv[0])
    for p in sys.argv[1:]:
        apply(p)
