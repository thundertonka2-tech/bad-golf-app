#!/usr/bin/env python3
"""v2455 (Tyler 12/29: "my phone says my handicap is 6.8 but my PC says its 7.2 these should always match"). Two rounds at the same course on the same day with the same gross were taken for one
round by the three places that merge the stats backup into the player's own list (they compared course|day|gross|holes): one of the two dropped out of the handicap on that device. Rounds with
their own round codes are now matched by the code; the course/day/score match stays for hand-entered rounds (no code, or manual-...), which is what it was made for. Safe to run twice."""
HELP = r'''/* v2455: which entry of `list` is the round `s`? Its own round code when both have one; the course / day / score match (`ck`) only when one of the two was typed in by hand. */
function bgRoundFinder(list, ck) {
  const code = s => { const c = String((s && s.gameCode) || ''); return /^[A-Z]+\d+$/.test(c) ? c : ''; }, byCode = new Map(), byKey = new Map();
  const add = (s, i) => { if (!s) return; const c = code(s), k = ck(s); if (c && !byCode.has(c)) byCode.set(c, i); if (k) { if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push([i, c]); } };
  (list || []).forEach(add);
  return { add: add, find: s => { const c = code(s); if (c && byCode.has(c)) return byCode.get(c); const m = (byKey.get(ck(s)) || []).find(x => !(c && x[1])); return m ? m[0] : -1; } };
}
'''
EDITS = [
 ("window._myStatsBackupRounds = window._myStatsBackupRounds || null;\nasync function topUp", HELP + "window._myStatsBackupRounds = window._myStatsBackupRounds || null;\nasync function topUp", 'helper'),
 ("    const have = new Set(mine.scoreHistory.map(contentKey));\n", "    const have = bgRoundFinder(mine.scoreHistory, contentKey);\n", 'top-up 1'),
 ("      if (!have.has(k)) { mine.scoreHistory.push(s); have.add(k); return; }\n", "      const _i = have.find(s);   // v2455\n      if (_i < 0) { mine.scoreHistory.push(s); have.add(s, mine.scoreHistory.length - 1); return; }\n", 'top-up 2'),
 ("      const _i = mine.scoreHistory.findIndex(x => contentKey(x) === k);\n", "", 'top-up 3'),
 ("    const have = new Set(p.scoreHistory.map(contentKey));\n", "    const have = bgRoundFinder(p.scoreHistory, contentKey);\n", 'heal 1'),
 ("      if (!have.has(k)) { p.scoreHistory.push(s); have.add(k); added++; return; }\n      const _i = p.scoreHistory.findIndex(x => contentKey(x) === k);\n", "      const _i = have.find(s);   // v2455\n      if (_i < 0) { p.scoreHistory.push(s); have.add(s, p.scoreHistory.length - 1); added++; return; }\n", 'heal 2'),
 ("    const byContent = new Map();\n    const consider = s => { if (!s) return; if (_del.has(statsRoundKey(s))) return; const k = contentKey(s); if (!k) return; if (!byContent.has(k)) byContent.set(k, s); };\n", "    const finalRounds = [], _seen = bgRoundFinder([], contentKey);   // v2455\n    const consider = s => { if (!s) return; if (_del.has(statsRoundKey(s))) return; if (!contentKey(s) || _seen.find(s) >= 0) return; finalRounds.push(s); _seen.add(s, finalRounds.length - 1); };\n", 'restore 1'),
 ("    const finalRounds = Array.from(byContent.values());\n", "", 'restore 2'),
 ("<!--BGVER=v2026.11.2454-->", "<!--BGVER=v2026.11.2455-->", 'v1'), ("const BG_BUILD = 'v2026.11.2454';", "const BG_BUILD = 'v2026.11.2455';", 'v2')]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgRoundFinder(' in s: print('already applied:', f); continue
    for o, n, w in EDITS: assert s.count(o) == 1, (f, w, s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
