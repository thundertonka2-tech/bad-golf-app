#!/usr/bin/env python3
"""v2478, part 1 (Tyler 12/30, questions 14 and 15). New rounds only: a round settled before v2478 keeps its units (bgRuleOld).
14. The odd unit on a split that does not divide: his rule is "the larger balance takes it". Sums like 3.33 are not exact in a computer, so two equal remainders could compare as different and the rounding picked the player. Remainders are compared in whole hundredths now.
15. A player who joined after the start, in a group's own per-point Stableford or Nassau, is treated like one who left: Stableford counts only the holes he played and he can't win; in Nassau he pays the sides he missed the start of and can't win them. Safe to run twice."""
R = [
 ("  2446: 1798490700000 /* v2446 went out", "  2478: 1798639200000 /* v2478: 12/30/2026 8 AM CT */,\n  2446: 1798490700000 /* v2446 went out"),
 # --- 14
 ("function bgSettleNets(money, players, ref) {\n  const _halfUp = bgHalfUp(ref, money, players);   // v2446\n",
  """// v2478 (Tyler 12/30): are remainders compared in whole hundredths? Same lookup as bgHalfUp; rounds settled before v2478, and sets nobody marked, keep the old comparison.
function bgOddByBalance(ref, money, players) {
  try {
    let r = ref;
    if (r == null && _bgSettleRefs) { if (money && typeof money === 'object') r = _bgSettleRefs.get(money); if (r == null && players && typeof players === 'object') r = _bgSettleRefs.get(players); }
    if (r == null) return false;
    if (r === true || r === false) return r;
    if (typeof r === 'object' && typeof r.bgHalfUp === 'boolean') return r.bgOddBal === true;   // an event
    return !bgRuleOld(r, 2478);
  } catch (e) { return false; }
}
try { window.bgOddByBalance = bgOddByBalance; } catch (e) {}
function bgSettleNets(money, players, ref) {
  const _halfUp = bgHalfUp(ref, money, players);   // v2446
  const _whole = bgOddByBalance(ref, money, players);   // v2478
"""),
 ("    const sig = (_hu ? 'U|' : '') + pl.map(", "    const _ob = bgOddByBalance(ref, netsMap, players);   // v2478\n    const sig = (_hu ? 'U|' : '') + (_ob ? 'B|' : '') + pl.map("),
 ("{ try { sn = bgSettleNets(netsMap, pl, _hu); }", "{ try { sn = bgSettleNets(netsMap, pl, { bgHalfUp: _hu, bgOddBal: _ob }); }"),
 ("  rows.forEach(x => { x.dollars = Math.round(x.cents); x.gain = x.dollars - x.cents; });",
  "  rows.forEach(x => { x.dollars = Math.round(x.cents); x.gain = x.dollars - x.cents; if (_whole) x.gain = Math.round(x.gain * 100) / 100; });"),
 ("    pick.dollars -= 1; pick.gain -= 1; resid -= 1;", "    pick.dollars -= 1; pick.gain -= 1; if (_whole) pick.gain = Math.round(pick.gain * 100) / 100; resid -= 1;"),
 ("    pick.dollars += 1; pick.gain += 1; resid += 1;", "    pick.dollars += 1; pick.gain += 1; if (_whole) pick.gain = Math.round(pick.gain * 100) / 100; resid += 1;"),
 ("_fin.every(rg => bgRuleOld(rg, 2446))) };", "_fin.every(rg => bgRuleOld(rg, 2446))), bgOddBal: !(allFinished && _fin.length > 0 && _fin.every(rg => bgRuleOld(rg, 2478))) };   // v2478"),
 # --- 15
 ("try { window.bgJoinedAt = bgJoinedAt; } catch (e) {}",
  "// v2478 (Tyler 12/30): did he join after the first hole, on a round settled with the rule that treats him like a player who left?\nfunction bgJoinedLate(g, pid) { try { return bgMissedBeforeJoin(g, pid) > 0 && !bgRuleOld(g, 2478); } catch (e) { return false; } }\nfunction bgAnyShort(g) { try { return bgHasLeavers(g) || (bgHasJoiners(g) && !bgRuleOld(g, 2478)); } catch (e) { return false; } }\ntry { window.bgJoinedAt = bgJoinedAt; window.bgJoinedLate = bgJoinedLate; } catch (e) {}"),
 ("    const _left = id => { try { return (typeof bgLeftAfter === 'function') && bgLeftAfter(g, id) != null; } catch (e) { return false; } };\n    let _rkP",
  "    const _left = id => { try { return bgLeftAfter(g, id) != null || bgJoinedLate(g, id); } catch (e) { return false; } };   // v2478: or joined late\n    let _rkP"),
 ("function _bgLeftEarlyIn(g, pid, from, to) {\n  try {\n    if (bgLeftAfter(g, pid) == null) return false;",
  "function _bgLeftEarlyIn(g, pid, from, to) {\n  try {\n    if (bgLeftAfter(g, pid) == null && !bgJoinedLate(g, pid)) return false;   // v2478: a late joiner too"),
 ("function _bgNassauForfeit(g, aId, bId, from, to) {\n  try {\n    if (!bgHasLeavers(g)) return null;", "function _bgNassauForfeit(g, aId, bId, from, to) {\n  try {\n    if (!bgAnyShort(g)) return null;"),
 ("status: 'left early \\u2014 forfeit', open: false, forfeit: true };", "status: (bgLeftAfter(g, leaver) == null ? 'joined late' : 'left early') + ' \\u2014 forfeit', open: false, forfeit: true };"),
 ("      if (_lvF && (!r || r.open)) r = _lvF;", "      if (_lvF && (!r || r.open || bgLeftAfter(g, _lvF.loserId) == null)) r = _lvF;   // v2478: a late joiner can't win a side he missed the start of, even one he closed out"),
 ("      if (r && !r.open) {\n        const _u2 = 1 + _carry2,", "      if (r && !r.open && !_lvF && r.winnerId && bgJoinedLate(g, r.winnerId) && _bgLeftEarlyIn(g, r.winnerId, from, to) && !_bgLeftEarlyIn(g, r.loserId, from, to)) r = { winnerId: null, loserId: null, status: g.finishedAt ? 'unfinished' : 'in progress', open: true };   // v2478\n      if (r && !r.open) {\n        const _u2 = 1 + _carry2,"),
 ("function _bgNassauGroupLeaverSide(g, ids, from, to, useNet) {\n  try {\n    if (!bgHasLeavers(g)) return null;", "function _bgNassauGroupLeaverSide(g, ids, from, to, useNet) {\n  try {\n    if (!bgAnyShort(g)) return null;"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'function bgOddByBalance' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
