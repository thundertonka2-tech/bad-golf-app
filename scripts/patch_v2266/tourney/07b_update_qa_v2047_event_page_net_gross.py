#!/usr/bin/env python3
# v2263 (tourney) 07b -- TEST update, not an app change. Patches qa/qa_v2047_event_page_net_gross.js (pass that path).
#  That suite reads the public event page's Leaderboard TABLE (To par / Net / Gross columns). With Tyler decision 29
#  (patch 07) the tab opens in tiles and the table is the Standard view, so the suite now picks Standard first -- the
#  table checks themselves are unchanged -- and one new check pins that the default view is the tiles.
#   python3 07b_update_qa_v2047_event_page_net_gross.py qa/qa_v2047_event_page_net_gross.js
import sys
EDITS = [
("(async () => {\n  await w.__fn('_bgEvpRender')(false);\n  const rows = [...el.querySelectorAll('.evp-row.lb')];",
 "(async () => {\n"
 "  // v2263 (Tyler decision 29): the tab opens in tiles; the table these checks read is the Standard view\n"
 "  await w.__fn('_bgEvpRender')(false);\n"
 "  ok('default view is tiles (three player tiles, no table) with a Standard switch', el.querySelectorAll('.evp-lbt .bg-fs-row').length === 3 && !el.querySelector('.evp-row.lb') && !!el.querySelector('#evp-lb-view'));\n"
 "  try { w.sessionStorage.setItem('bg_evp_lb_view', 'standard'); } catch (e) {}\n"
 "  await w.__fn('_bgEvpRender')(false);\n  const rows = [...el.querySelectorAll('.evp-row.lb')];",
 'pick Standard before reading the table'),
]
TAG = '07b_update_qa_v2047_event_page_net_gross'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
