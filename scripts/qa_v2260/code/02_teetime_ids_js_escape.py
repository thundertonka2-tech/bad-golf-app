#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2260 QA (code) 02 -- a tee time's id / course id could run script on another player's phone.

Tee times and scheduled rounds live in one shared list every signed-in account can add to. The Tee
times screen wrote each item's id into its tap handler with the HTML escaper (_timesEsc), which turns
an apostrophe into &#39; -- the browser turns that straight back into an apostrophe before it runs the
handler, so an id such as  x');doSomething();('  ran as code the moment the row was tapped (verified:
qa_v2260_code_teetime_id_injection.js). Same hole on the course-preview button (courseId) and on the
badge sheet's "The round" button (round code through escAttr, which leaves apostrophes alone).

Fix: those values now go through lgJs() -- the app's existing "text inside a quoted JS string inside
an attribute" escaper (the one v2179 put on the tee-time player names). Ordinary ids (tt-1765...-ab12,
uuids, course slugs, 6-letter round codes) come out byte-for-byte the same, so nothing changes for
real data.
"""
import sys
PATCH = '02_teetime_ids_js_escape'
EDITS = [
    ("var tid=_timesEsc(t.id);",
     "var tid=lgJs(t.id);   /* v2260 QA: tid only ever goes inside onclick=\"fn('...')\" -- needs the JS-string escaper, not the HTML one */",
     'detail sheet: tid'),
    ("timesVerifyPlayer(\\''+lgJs(tid)+'\\'",
     "timesVerifyPlayer(\\''+tid+'\\'",
     'detail sheet: Verify button (tid is already lgJs)'),
    ("-ev\" onclick=\"timesOpenDetail(\\''+_timesEsc(t.id)+'\\'",
     "-ev\" onclick=\"timesOpenDetail(\\''+lgJs(t.id)+'\\'",
     'week list: event row'),
    ("Propagation();timesOpenDetail(\\''+_timesEsc(t.id)+'\\'",
     "Propagation();timesOpenDetail(\\''+lgJs(t.id)+'\\'",
     'month grid: event chip'),
    ("\n        return '<button class=\"bg-btn bg-btn--chip times-row\" onclick=\"timesOpenDetail(\\''+_timesEsc(t.id)+'\\'",
     "\n        return '<button class=\"bg-btn bg-btn--chip times-row\" onclick=\"timesOpenDetail(\\''+lgJs(t.id)+'\\'",
     'day list: row (8-space indent)'),
    ("\n    return '<button class=\"bg-btn bg-btn--chip times-row\" onclick=\"timesOpenDetail(\\''+_timesEsc(t.id)+'\\'",
     "\n    return '<button class=\"bg-btn bg-btn--chip times-row\" onclick=\"timesOpenDetail(\\''+lgJs(t.id)+'\\'",
     'day list: row (4-space indent)'),
    ("previewCourseGps(\\''+_timesEsc(_pvc)+'\\'",
     "previewCourseGps(\\''+lgJs(_pvc)+'\\'",
     'detail sheet: preview course'),
    ("timesShareTee(\\''+_timesEsc(id)+'\\'",
     "timesShareTee(\\''+lgJs(id)+'\\'",
     'share sheet'),
    ("timesSaveThenSetup(\\''+_timesEsc(editId||'')+'\\'",
     "timesSaveThenSetup(\\''+lgJs(editId||'')+'\\'",
     'add/edit sheet: save & set up'),
    ("timesSave(\\''+_timesEsc(editId||'')+'\\'",
     "timesSave(\\''+lgJs(editId||'')+'\\'",
     'add/edit sheet: save'),
    ("bgBadgeOpenRound(\\'' + escAttr(r.code) + '\\')",
     "bgBadgeOpenRound(\\'' + lgJs(r.code) + '\\')",
     'badge sheet: The round'),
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
