#!/usr/bin/env python3
# v2260 flows 05 -- two phones keeping score on one round, live updates not getting through (weak signal: the realtime
# socket is down and the 12 s check is the only way news arrives). Every save first reads the round from the cloud and
# folds the other phone's holes into the copy it SAVES -- and records that it now "has" that version. But the folded-in
# holes were never put on THIS phone's screen. The next 12 s check then found nothing newer, so the other scorer's
# holes stayed blank here until he entered something else (or the app was restarted). A scorer looking at blank boxes
# re-enters them -- and his entry wins.
# Now: when the copy just saved holds a hole score this screen does not show, fold it into the live round the same way
# an incoming update is folded in (_mergeGameInto: the cells I touched still win) and repaint. No change to what is
# saved, to the merge rules or to any payout.
import sys
EDITS = [
 ("""async function flushDirtyGames(opts) {""",
  """/* v2260: put the other scorer's holes that a save just merged in on THIS phone's screen (see the patch note). */
function _bgShowMergedCells(code, merged) {
  try {
    const g = (typeof state !== 'undefined' && state) ? state.game : null;
    if (!g || g.code !== code || !merged || merged.__bgMergeReadOk === false) return;
    if (!merged.scores || typeof merged.scores !== 'object' || !g.scores) return;
    let differs = false;
    Object.keys(merged.scores).forEach(function (pid) {
      if (differs) return;
      const a = merged.scores[pid], b = g.scores[pid] || [];
      if (!Array.isArray(a)) return;
      for (let i = 0; i < a.length; i++) { if (a[i] != null && a[i] !== b[i]) { differs = true; break; } }
    });
    if (!differs) return;
    try { const f = document.activeElement; if (f && (f.tagName === 'INPUT' || f.tagName === 'SELECT' || f.tagName === 'TEXTAREA')) return; } catch (e) {}
    const snap = function () { try { return JSON.stringify(g.scores); } catch (e) { return ''; } };
    const before = snap();
    _mergeGameInto(g, JSON.parse(JSON.stringify(merged)));
    if (snap() === before) return;   // every difference was a cell I changed since -- mine stand
    try { if (typeof updateGpsMoneyMatch === 'function') updateGpsMoneyMatch(); } catch (e) {}
    const paint = function () {
      try {
        const ps = document.getElementById('panel-score'), pb = document.getElementById('panel-board');
        if (ps && ps.classList.contains('active') && typeof renderScoreEntry === 'function') renderScoreEntry();
        else if (pb && pb.classList.contains('active') && typeof renderBoard === 'function') renderBoard();
      } catch (e) {}
    };
    if (typeof bgWhenNotTouching === 'function') bgWhenNotTouching(paint, 'rt-paint'); else paint();
  } catch (e) {}
}
async function flushDirtyGames(opts) {""", 'helper'),
 ("""        try { if (!_bgSuperseded()) bgLsSet(key, JSON.stringify(parsed)); } catch (e) {} // cache the merged copy (v970: quota-aware)""",
  """        try { if (!_bgSuperseded()) bgLsSet(key, JSON.stringify(parsed)); } catch (e) {} // cache the merged copy (v970: quota-aware)
        try { if (!_bgSuperseded()) _bgShowMergedCells(code, parsed); } catch (e) {}   // v2260""", 'live save shows merged holes'),
 ("""      try { localStorage.setItem('game:' + code, _bgWroteLs); } catch (e) {}
      // v1804: same compare-and-set as safeSet;""",
  """      try { localStorage.setItem('game:' + code, _bgWroteLs); } catch (e) {}
      try { _bgShowMergedCells(code, parsed); } catch (e) {}   // v2260
      // v1804: same compare-and-set as safeSet;""", 'queued save shows merged holes'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + path + ')'
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
