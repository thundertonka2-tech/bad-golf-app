#!/usr/bin/env python3
# v2271 (tourney, SET B) 33b -- TEST updates, not an app change. Patches four cross-bet suites (pass their paths):
#   qa/qa_v1998_cross.js  qa/qa_v2046_crossbets_full.js  qa/qa_v2046_lateadd_crossbets_fieldquota.js
#   qa/qa_v2098_cross_stroke_quota_one_game.js
#  These suites model a cart that is STILL PLAYING with a card last touched in August 2026 (or never stamped). With
#  Tyler's 12/12 decision 4 (patch 33) a cart whose last activity was on an earlier day is a cart that never finished,
#  and its cross bets are closed out as they stand -- so a "still playing" fixture has to carry a stamp from today, as a
#  real live cart does. Only those stamps change; every expected value in the suites is untouched.
#   python3 33b_update_cross_suites_live_stamps.py qa/qa_v1998_cross.js qa/qa_v2046_crossbets_full.js qa/qa_v2046_lateadd_crossbets_fieldquota.js qa/qa_v2098_cross_stroke_quota_one_game.js
import sys, os
LIVE = "  if (!g.finishedAt) g.updatedAt = Date.now();   // v2271 (Tyler 12/12 decision 4): a cart still playing was touched today\n"
EDITS = {
 'qa_v1998_cross.js': [
  ("  g.players.forEach((p, i) => { p.hcp = specs[i].hcp; p.rawHcp = specs[i].hcp; p.baseHcp = specs[i].hcp; });\n  return g;\n}",
   "  g.players.forEach((p, i) => { p.hcp = specs[i].hcp; p.rawHcp = specs[i].hcp; p.baseHcp = specs[i].hcp; });\n" + LIVE + "  return g;\n}", 'grp'),
  ("  b.finishedAt = null;\n", "  b.finishedAt = null; b.updatedAt = Date.now();   // v2271: still playing = touched today\n", 'case b'),
  ("const a3 = JSON.parse(JSON.stringify(a)); a3.finishedAt = null;", "const a3 = JSON.parse(JSON.stringify(a)); a3.finishedAt = null; a3.updatedAt = Date.now();", 'case a3'),
 ],
 'qa_v2046_crossbets_full.js': [
  ("createdAt: 1786800000000 + ci, updatedAt: 1786800000000, finishedAt: spec.state === 'live' ? null : (1786820000000 + ci),",
   "createdAt: 1786800000000 + ci, updatedAt: (spec.state === 'live' ? Date.now() : 1786800000000) /* v2271 (Tyler 12/12 decision 4): a cart still playing was touched today */, finishedAt: spec.state === 'live' ? null : (1786820000000 + ci),", 'live stamp'),
 ],
 'qa_v2046_lateadd_crossbets_fieldquota.js': [
  ("  g.t2.group = (opts && opts.group) || 1;\n  return g;\n}", "  g.t2.group = (opts && opts.group) || 1;\n" + LIVE + "  return g;\n}", 'grp'),
 ],
 'qa_v2098_cross_stroke_quota_one_game.js': [
  ("  try { delete b.finishedAt; b.finished = false; } catch (e) {}\n", "  try { delete b.finishedAt; b.finished = false; b.updatedAt = Date.now(); /* v2271 (Tyler 12/12 decision 4): still playing = touched today */ } catch (e) {}\n", 'live cart'),
 ],
}
TAG = '33b_update_cross_suites_live_stamps'
for path in sys.argv[1:]:
    b = os.path.basename(path); assert b in EDITS, '%s: no edits for %s' % (TAG, b)
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS[b]:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
