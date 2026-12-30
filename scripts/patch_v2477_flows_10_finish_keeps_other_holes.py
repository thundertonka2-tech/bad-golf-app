#!/usr/bin/env python3
"""v2477: two saves of a finished round close together (Finish, then the units being filed) while the signal lets saves out but no reads in: the first one met the other scorer's newer hole and kept it,
the second one -- taken before that -- blanked it again, because it was sent with the stamp the first had just learned. A save now goes out with the stamp from when it was taken, so the server hands the newer
round back and both are kept. What such a save brings in also shows on this phone. Safe to run twice."""
R = [
 ("async function _mergeGameForWrite(local, opts) {\n  try {\n",
  "async function _mergeGameForWrite(local, opts) {\n  try { Object.defineProperty(local, '__at0', { value: _bgGameRowAt[local.code] || 1, enumerable: false, configurable: true, writable: true }); } catch (e) {}   // v2477: which row this copy was taken from\n  try {\n"),
 ("  const _mergeReadFailed = !!(parsed && parsed.__bgMergeReadOk === false);\n  if (!expected && !_mergeReadFailed) {\n",
  "  const _mergeReadFailed = !!(parsed && parsed.__bgMergeReadOk === false);\n  try { if (expected && _mergeReadFailed && parsed.__at0) expected = new Date(parsed.__at0).toISOString(); } catch (e) {}   // v2477: another save of mine may have moved the stamp since; this copy has not seen that row\n  if (!expected && !_mergeReadFailed) {\n"),
 ("    if (res.ok) return { ok: true, data: res.data, updated_at: res.updated_at, inserted: !!res.inserted };\n",
  "    if (res.ok) return { ok: true, data: res.data, updated_at: res.updated_at, inserted: !!res.inserted, folded: attempt > 0 };\n"),
 ("    if (_bgJsonCanon(d) === _bgJsonCanon(parsed)) return;   // the triggers kept exactly what we sent\n",
  "    if (_bgJsonCanon(d) === _bgJsonCanon(parsed)) { if (res.folded) { try { if (key) bgLsSet(key, JSON.stringify(d)); } catch (e) {} _bgShowMergedCells(code, d); } return; }   // the triggers kept exactly what we sent (v2477: folded = the other phone's holes came in with it)\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "'__at0'" in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
