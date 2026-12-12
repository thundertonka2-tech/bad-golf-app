#!/usr/bin/env python3
# v2260 QA (tourney) 03: tapping a scheduled tourney on Home / Rounds before its course is picked.
#  The details card's "Course" row printed the TOURNEY'S NAME ("Course: Senior Sunday") -- the tile's title fallback
#  leaked into the row. With no course picked for that day the row now reads "Not set", like Tee time does.
#   python3 03_t2_details_course_not_set.py golf-app.html www/index.html
import sys
EDITS = [
("    id: ev.id, name: tl.name || ev.name || 'Tournament', course: r.course || '', date: d.date || '', time: tl.tee || '',",
 "    id: ev.id, name: tl.name || ev.name || 'Tournament', course: r.course || '', date: d.date || '', time: tl.tee || '',\n"
 "    _noCourse: (function () { try { const _c = ev.settings && ev.settings.dayCourses && ev.settings.dayCourses[d.dayNum]; return !(_c && _c.name) && (!r.course || r.course === (ev.name || 'Tournament')); } catch (e) { return false; } })(),   // v2260 QA: no course picked -> \"Not set\", not the tourney's name", 'flag'),
("  const course = String(t.course || (sc && sc.course) || t.name || '');",
 "  const course = t._noCourse ? '' : String(t.course || (sc && sc.course) || t.name || '');   // v2260 QA: a tourney with no course picked", 'course row'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '03_t2_details_course_not_set: %s: %s expected 1 match, got %d' % (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK 03_t2_details_course_not_set', path)
