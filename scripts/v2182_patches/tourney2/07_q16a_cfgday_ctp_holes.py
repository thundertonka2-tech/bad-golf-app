import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
# v2182 Tyler decision Q16 (a): Configure Day reopened on a day with no course kept only the CTP holes that happened to
# be par 3s on the placeholder card (STANDARD_PARS) -- a saved [4, 8, 12, 17] came back as [12] and the next Save
# wrote that. With no course loaded the pars are unknown: every hole chip shows and the saved picks stay.
apply([
("    let pars = STANDARD_PARS.slice(), sis = DEFAULT_SI.slice(), tees = [], courseName = (dc && dc.name) ? dc.name : '';\n    if (dc && dc.id) {\n      try { const sc = await getCourseScorecard(dc.id); if (sc && sc.pars && sc.sis) { pars = sc.pars.slice(); sis = sc.sis.slice(); tees = (sc.tees || []).slice(); } } catch (e) {}\n    }\n",
 "    let pars = STANDARD_PARS.slice(), sis = DEFAULT_SI.slice(), tees = [], courseName = (dc && dc.name) ? dc.name : '';\n    let _q16Card = false;   // v2182 Tyler decision Q16a: did a real card load?\n    if (dc && dc.id) {\n      try { const sc = await getCourseScorecard(dc.id); if (sc && sc.pars && sc.sis) { pars = sc.pars.slice(); sis = sc.sis.slice(); tees = (sc.tees || []).slice(); _q16Card = true; } } catch (e) {}\n    }\n"
 "    try { window._bgCfgParsUnknown = !_q16Card; } catch (e) {}   // v2182 Tyler decision Q16a: placeholder pars -- don't filter the CTP / Long Drive holes by them\n"),
("    const known = pars.some(p => p >= 3 && p <= 6);\n",
 "    const known = pars.some(p => p >= 3 && p <= 6) && !(window._bgCfgParsUnknown && pars.join(',') === STANDARD_PARS.join(','));   // v2182 Tyler decision Q16a: the placeholder card is not a course\n"),
], '07_q16a_cfgday_ctp_holes')
