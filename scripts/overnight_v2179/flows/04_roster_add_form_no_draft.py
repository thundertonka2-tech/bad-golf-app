#!/usr/bin/env python3
"""04 — the "Add a player (guest / non-user)" form stops resurrecting the LAST guest's name.

Bug (real, reproduced 3 of 6 runs; deterministic for a human tap): the app-wide form-draft
autosave (v883 'golf:draft:<id>', restored on focusin into any EMPTY box) remembers what was
typed in #roster-add-first / #roster-add-last. Save clears the boxes with el.value = '' (no
input event), so the draft survives. Next "Add a player": tap First -> "Kevin" comes back; tap
Last -> "Wells" comes back and the new typing lands after it -> the guest is saved as
"Greg WellsJackson", then "Zed WellsJacksonDrop" — into the roster AND the round's players.
(v1684 cleared the form for exactly Tyler's "keeping the text from the previous user"
complaint; the draft restore undid it.) Fix: opt the four boxes out with data-no-draft, the
same opt-out t2c-name / spon-name use.
Usage: python3 04_roster_add_form_no_draft.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ('<input type="text" id="roster-add-first" maxlength="32" placeholder="Robert">', '<input type="text" id="roster-add-first" maxlength="32" placeholder="Robert" data-no-draft>'),
 ('<input type="text" id="roster-add-last" maxlength="32" placeholder="Martin">', '<input type="text" id="roster-add-last" maxlength="32" placeholder="Martin" data-no-draft>'),
 ('<input type="text" id="roster-add-hcp" placeholder="0">', '<input type="text" id="roster-add-hcp" placeholder="0" data-no-draft>'),
 ('<input type="tel" id="roster-add-phone" inputmode="tel" placeholder="(555) 123-4567">', '<input type="tel" id="roster-add-phone" inputmode="tel" placeholder="(555) 123-4567" data-no-draft>'),
 # comment marker next to the form (HTML comment, outside any script)
 ('<div id="roster-add-form" style="display:none;', '<!-- v2179 overnight QA: data-no-draft on these boxes - the form-draft restore put the previous guest\'s name back ("Greg WellsJackson") -->\n    <div id="roster-add-form" style="display:none;'),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        if new in src: continue
        assert src.count(old) == 1, (f, old[:50], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print('patched', f)
