#!/usr/bin/env python3
"""v2477: v2459 stopped redrawing the Score screen when my own save comes back unchanged. More than the flicker went with it: the running units at the top only followed a score tap when the save came
back, and a keep / toss in 11's, a banker press, a hammer fold, a junk or Bingo Bango Bongo chip redrew their own box only, so the units and the game tiles stayed one tap behind until the next hole.
The same for another phone's score that arrives while a text box has the focus (typing a closest-to-the-pin distance): taken in, not drawn, and it stayed off the screen until somebody changed
something else. Now the phone knows which round the screen was drawn from. After a save, or when a copy comes back, the units, the game boxes and the tiles are redrawn if they are behind; the score
buttons and pictures are not touched, so nothing flickers. What came in under the keyboard is drawn as soon as the box is left. Safe to run twice."""
R = [
 ("        if (isEditing) return;\n", "        if (isEditing && _bgPaintTyping(true)) { bgPaintAfterTyping(true); return; }   // v2477\n"),
 ("        if (_was && _was === bgRoundSig(state.game)) return;   // v2459: my own save coming back, nothing on the round changed\n",
  "        if (_was && _was === bgRoundSig(state.game)) { bgPaintIfOwed(); return; }   // v2477 (v2459): my own save coming back, nothing on the round changed\n"),
 ("    if (_was && _was === bgRoundSig(state.game)) return;   // v2459\n", "    if (_was && _was === bgRoundSig(state.game)) { bgPaintIfOwed(); return; }   // v2477 (v2459)\n"),
 ("function renderScoreEntry() {\n  const g = state.game;\n  if (!g) return;\n", "function renderScoreEntry() {\n  const g = state.game;\n  if (!g) return;\n  bgPaintNote('panel-score');   // v2477\n"),
 ("typeof renderScoreTabScorecard === 'function') renderScoreTabScorecard(state.game); } catch (e) {} }, 350);", "typeof renderScoreTabScorecard === 'function') { if (_bgPaintPanel() === 'panel-score' && !_bgDrawnFar && !_bgPaintTyping() && _bgGridAgrees(state.game)) { renderRunningTotals(); _bgEntryBoxes(); bgPaintNote('panel-score', 1); } renderScoreTabScorecard(state.game); } } catch (e) {} }, 350);"),
 ("function renderBoard() {\n  const g = state.game;\n  if (!g) return;\n", "function renderBoard() {\n  const g = state.game;\n  if (!g) return;\n  bgPaintNote('panel-board');   // v2477\n"),
 ("  const ok = await safeSet('game:' + game.code, JSON.stringify(game), true, opts);\n  if (ok) {\n    try { bgBadgesLiveNudge(game); }", "  const ok = await safeSet('game:' + game.code, JSON.stringify(game), true, opts);\n  try { if (state.game && state.game.code === game.code) setTimeout(bgPaintIfOwed, 60); } catch (e) {}   // v2477\n  if (ok) {\n    try { bgBadgesLiveNudge(game); }"),
 ("      if (!isEditing) _mergeGameInto(state.game, d, { noMarks: 1 });", "      if (!isEditing) { const _b77 = bgRoundSig(state.game); _mergeGameInto(state.game, d, { noMarks: 1 }); if (_b77 !== bgRoundSig(state.game)) _bgDrawnFar = true; }"),
 ("    const before = snap();\n    _mergeGameInto(g, JSON.parse(JSON.stringify(merged)), { noMarks: 1 });   // v2362\n    if (snap() === before) return;",
  "    const before = snap(), _b77 = bgRoundSig(g);\n    _mergeGameInto(g, JSON.parse(JSON.stringify(merged)), { noMarks: 1 });   // v2362\n    if (snap() === before) { if (_b77 !== bgRoundSig(g)) { _bgDrawnFar = true; setTimeout(bgPaintIfOwed, 60); } return; }"),
 ("function bgWhenNotTouching(fn, key) {\n", """/* v2477: which round was the screen drawn from? A round can change without being drawn: a score tap, a keep / toss, a press or a chip redraws its own box only; a score arriving under the
   keyboard is not drawn at all. bgPaintNote remembers the round at each draw, bgPaintOwed says whether it is still that one (stamps nobody sees are left out). My own tap: only the units, the game
   boxes and the tiles are redrawn. Something from another phone (_bgDrawnFar): the whole screen. */
var _bgDrawn = {}, _bgDrawnFo = null, _bgDrawnFar = false, _bgDrawnGrid = '';
function _bgDrawnSig(g) { return bgRoundSig(Object.assign({}, g, { cellAt: 0, editedAt: 0, holeDoneAt: 0, groupHole: 0, finishOpen: 0, lbKey: 0 })); }
function bgPaintNote(k, part) { try { _bgDrawn[k] = _bgDrawnSig(state.game); if (part) return; _bgDrawnFar = false; if (k === 'panel-score') _bgDrawnGrid = _bgGridSig(state.game); } catch (e) {} }
function _bgPaintPanel() { return ['panel-score', 'panel-board'].find(k => { const e = document.getElementById(k); return !!(e && e.classList.contains('active')); }) || ''; }
function bgPaintOwed() { try { const k = _bgPaintPanel(); return !!k && !!state.game && _bgDrawn[k] !== undefined && _bgDrawn[k] !== _bgDrawnSig(state.game); } catch (e) { return false; } }
function _bgPaintTyping(sel) {   // a box he types in, on the screen (a tick box, or a box left behind in a closed sheet, is not typing); sel: an open list counts too
  const f = document.activeElement; if (!f || !(f.tagName === 'TEXTAREA' || (f.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|range|file|color)$/.test(f.type)) || (sel && f.tagName === 'SELECT'))) return false;
  const v = f.getClientRects(); return v.length > 0 && getComputedStyle(f).visibility !== 'hidden' && !(f.closest('.modal-overlay') && !f.closest('.modal-overlay.show') && getComputedStyle(f.closest('.modal-overlay')).opacity === '0');
}
function _bgEntryBoxes() {   // the boxes under the score buttons that say something about the scores (who won the hammer hole, a greenie still open ...)
  [renderJunkEntry, renderAnimalsEntry, renderMarksEntry, renderHotPotatoEntry, renderP3GreenieEntry, renderShambleEntry, renderCtpEntry, renderLongPuttEntry, renderLongDriveEntry, renderHammerEntry, renderBBBEntry].forEach(f => { try { f(); } catch (e) {} });
}
function _bgGridSig(g) {   // what the entry boxes of this hole show besides the scores
  const i = state.currentHole - 1, F = ['puttsData', 'fairwaysData', 'penaltiesData', 'sandData', 'mulliganData', 'fwMissData', 'girData'];
  return bgRoundSig({ i: i, l: g.leftRound, j: g.joinedRound, x: g.games, y: g.groupGames, p: (g.players || []).map(p => [p.id, p.name, p.nickname, p.hcp, p.teeLabel, String(p.avatar || '').slice(-40), F.map(f => { const v = ((g[f] || {})[p.id] || [])[i]; return v == null ? null : v; })]) });
}
function _bgGridAgrees(g) {   // are the lit score buttons, putts and names still right? A score can come from the watch, a pop-up or another phone. No = the whole screen is drawn
  try { if (_bgDrawnGrid !== _bgGridSig(g)) return false; const h = state.currentHole - 1; return (g.players || []).every(p => { const b = [...document.querySelectorAll('#score-entries .sg[data-set]')].filter(e => e.dataset.pid === String(p.id)); if (!b.length) return true; const v = ((g.scores || {})[p.id] || [])[h], on = b.find(e => e.classList.contains('is-on')); return on ? Number(on.dataset.set) === v : !b.some(e => Number(e.dataset.set) === v); }); } catch (e) { return true; }
}
function bgPaintIfOwed() {
  try { if (!bgPaintOwed()) return; if (_bgPaintTyping(_bgDrawnFar)) { bgPaintAfterTyping(); return; }
    bgWhenNotTouching(function () { if (!bgPaintOwed()) return; const k = _bgPaintPanel(); if (k !== 'panel-score') { renderBoard(); return; } if (_bgDrawnFar || !_bgGridAgrees(state.game)) { renderScoreEntry(); return; }
      try { renderGameBanners(); } catch (e) {} renderRunningTotals(); _bgEntryBoxes(); renderScoreTabScorecard(state.game); bgPaintNote(k, 1); }, 'rt-owed'); } catch (e) {}
}
function bgPaintAfterTyping(far) {   // once he leaves the box (not when he goes on to the next one)
  if (far) _bgDrawnFar = true; if (_bgDrawnFo) return;
  _bgDrawnFo = function () { setTimeout(function () { if (!_bgDrawnFo || _bgPaintTyping(true)) return; document.removeEventListener('focusout', _bgDrawnFo, true); _bgDrawnFo = null; bgPaintIfOwed(); }, 400); };
  document.addEventListener('focusout', _bgDrawnFo, true);
}
function bgWhenNotTouching(fn, key) {
"""),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgPaintOwed(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
