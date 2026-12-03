#!/usr/bin/env python3
"""v2179 overnight QA (code review): course-library strings painted raw with innerHTML.
  * nine pickers (setup + tournament Configure Day): nineSet[k].name
  * reversible-routing and multi-course facility pickers: r.name
  * admin "Restore rounds" list: o.course (course names out of EVERY player's stats rows -- an admin-only page, so a
    hostile course name typed into a custom round would run with admin rights)
These are library / round strings rather than profile names, so lower risk than 02, but the fix is a plain escapeHtml.
Usage: python3 05_xss_course_library_names.py <repo-root>"""
import sys, os
ROOT = sys.argv[1]
C = '   // v2179 overnight QA: escape library / round strings'
EDITS = [
    ("const opts = keys.map(k => `<option value=\"${k}\">${nineSet[k].name}</option>`).join('');",
     "const opts = keys.map(k => `<option value=\"${escapeHtml(k)}\">${escapeHtml(nineSet[k].name)}</option>`).join('');" + C),
    ("const opts = keys.map(k => '<option value=\"' + k + '\">' + (nineSet[k].name || k) + '</option>').join('');",
     "const opts = keys.map(k => '<option value=\"' + escapeHtml(k) + '\">' + escapeHtml(nineSet[k].name || k) + '</option>').join('');" + C),
    ("data-routing=\"' + k + '\" style=\"width:100%;text-align:left\">' + r.name +",
     "data-routing=\"' + k + '\" style=\"width:100%;text-align:left\">' + escapeHtml(r.name) /* v2179 overnight QA: escape */ +"),
    ("data-fac=\"' + k + '\" style=\"width:100%;text-align:left\">' + r.name +",
     "data-fac=\"' + k + '\" style=\"width:100%;text-align:left\">' + escapeHtml(r.name) /* v2179 overnight QA: escape */ +"),
    ("'<div style=\"font-weight:600\">' + (o.course) + tag + '</div>' +",
     "'<div style=\"font-weight:600\">' + escapeHtml(o.course) /* v2179 overnight QA: escape (admin page) */ + tag + '</div>' +"),
]
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, rel)
    src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (rel, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', rel)
