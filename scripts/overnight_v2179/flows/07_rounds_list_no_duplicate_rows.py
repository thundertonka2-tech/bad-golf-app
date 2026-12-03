#!/usr/bin/env python3
"""07 — the Rounds list never draws the same rounds twice when two refreshes overlap.

Bug: loadRounds() empties #rounds-list, then awaits three reads (last game, tournament codes,
league codes), then appends its groups. Two overlapping calls — the tab switch plus the
bgDiscoverMyLiveRounds re-run, a realtime refresh, a finish/delete — both empty the list first
and BOTH append afterwards: every round shows twice ("Regular Rounds" header x2; three calls
gave x3). Reproduced with Promise.all([loadRounds(), loadRounds()]) -> 2 groups x 2.
Fix: each call takes a generation number per target list; after the last await an older call
stops (the newest one paints), and the painting call empties the list again first.
Also: when the list goes EMPTY (last round deleted), the old rows stayed in the hidden list, so the
header still read "1 round" over "No saved rounds yet". The empty path now clears the lists and
repaints the count (and an older overlapping call cannot blank a newer, non-empty paint).
Usage: python3 07_rounds_list_no_duplicate_rows.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("""async function loadRounds() {
  const T = _roundsTarget || { empty:'rounds-empty-card',""",
  """async function loadRounds() {
  const _bgRgT = (_roundsTarget && _roundsTarget.list) || 'rounds-list';   // v2179 overnight QA: generation per target list (see below)
  const _bgRgMine = (function () { try { window._bgRoundsGen = window._bgRoundsGen || {}; return (window._bgRoundsGen[_bgRgT] = (window._bgRoundsGen[_bgRgT] || 0) + 1); } catch (e) { return 0; } })();
  const T = _roundsTarget || { empty:'rounds-empty-card',"""),
 ("""    _lcodes = await leagueRoundCodes(_need);
  } catch (e) {}
  const _grps = {};""",
  """    _lcodes = await leagueRoundCodes(_need);
  } catch (e) {}
  // v2179 overnight QA: two overlapping loadRounds() both emptied the list before their awaits and both appended
  // after them -- every round drew twice. Only the newest call paints; it empties the list again first.
  try { if (_bgRgMine && window._bgRoundsGen && window._bgRoundsGen[_bgRgT] !== _bgRgMine) return; list.innerHTML = ''; } catch (e) {}
  const _grps = {};"""),
  ("""  if (recent.length === 0 && pastRounds.length === 0) {
    emptyCard.style.display = 'block';
    listCard.style.display = 'none';""",
   """  if (recent.length === 0 && pastRounds.length === 0) {
    // v2179 overnight QA: an older overlapping call must not blank a newer paint; and drop the old rows so the
    // "N rounds" count does not keep counting a round that was just deleted
    try { if (_bgRgMine && window._bgRoundsGen && window._bgRoundsGen[_bgRgT] !== _bgRgMine) return; } catch (e) {}
    try { const _l0 = $(T.list); if (_l0) _l0.innerHTML = ''; if (T.list === 'rounds-list') { ['rounds-tourney-list', 'rounds-league-list'].forEach(id => { const h = document.getElementById(id); if (h) h.innerHTML = ''; }); if (typeof bgRoundsFilterPaint === 'function') bgRoundsFilterPaint(null); } } catch (e) {}
    emptyCard.style.display = 'block';
    listCard.style.display = 'none';"""),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        if new in src: continue
        assert src.count(old) == 1, (f, old[:60], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print('patched', f)
