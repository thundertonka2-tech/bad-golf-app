#!/usr/bin/env python3
"""v2448 03 (Tyler 12/28: "Yes, wait for a pause") -- scoring inside a tourney: the event's pots, standings and whole-field scorecard on the
LEADERBOARD screen (not on screen while you score) are redrawn once, about 2 seconds after the last tap on the Score screen, instead of after
every tap. The score, your own card, the game tiles on the Score screen, saving and syncing are untouched. Opening the leaderboard draws it at once.
Run from the repo root; both html files; safe to run twice."""
EDITS = [
 ("let _t2BoardPotsToken = 0;\n",
  "/* v2448 (Tyler 12/28): the event half of the leaderboard screen waits for a pause in scoring. A tap anywhere on the Score screen of a tourney round\n"
  "   starts the wait; renderBoard asks bgEventPaintHold(g) before it redraws the event half. Never held while the leaderboard itself is on screen. */\n"
  "const BG_EV_PAINT_WAIT = 2000;\n"
  "var _bgEvPaint = { tapAt: 0, t: null, code: '' };\n"
  "try { document.addEventListener('click', function (e) { try { if (e.target && e.target.closest && e.target.closest('#panel-score') && state.game && state.game.t2 && state.game.t2.tournamentId) _bgEvPaint.tapAt = Date.now(); } catch (x) {} }, true); } catch (e) {}\n"
  "function _bgBoardOnScreen() { try { const p = document.getElementById('panel-board'); return !!(p && p.classList.contains('active')); } catch (e) { return true; } }\n"
  "function bgEventPaintNow() { try { clearTimeout(_bgEvPaint.t); _bgEvPaint.t = null; _bgEvPaint.tapAt = 0; const g = state.game; if (!g || !(g.t2 && g.t2.tournamentId) || String(g.code || '') !== _bgEvPaint.code) return; renderT2PayoutFilterBar(g); _t2PaintEventPotsOnBoard(g); } catch (e) {} }\n"
  "function _bgEvPaintTick() { _bgEvPaint.t = null; const left = _bgEvPaint.tapAt + BG_EV_PAINT_WAIT - Date.now(); if (left > 20) { _bgEvPaint.t = setTimeout(_bgEvPaintTick, left); return; } bgEventPaintNow(); }\n"
  "function bgEventPaintHold(g) {\n"
  "  try {\n"
  "    if (!g || !(g.t2 && g.t2.tournamentId) || _bgBoardOnScreen()) return false;\n"
  "    const left = _bgEvPaint.tapAt + BG_EV_PAINT_WAIT - Date.now(); if (!(left > 0 && left <= BG_EV_PAINT_WAIT)) return false;\n"
  "    _bgEvPaint.code = String(g.code || ''); if (!_bgEvPaint.t) _bgEvPaint.t = setTimeout(_bgEvPaintTick, left); return true;\n"
  "  } catch (e) { return false; }\n"
  "}\n"
  "let _t2BoardPotsToken = 0;\n", 'the wait'),
 ("  if (scope !== 'group') {\n    _t2RepaintMoneyBoardForScope(g, scope);\n    _t2RepaintPuttsGirForScope(g, scope);\n    _t2RepaintScorecardForScope(g, scope);",
  "  if (scope !== 'group' && !bgEventPaintHold(g)) {   // v2448: after a pause in scoring\n    _t2RepaintMoneyBoardForScope(g, scope);\n    _t2RepaintPuttsGirForScope(g, scope);\n    _t2RepaintScorecardForScope(g, scope);", 'standings, card'),
 ("  // v1123: event prize pools + other groups' games, inline (async — see the painter).\n  try { _t2PaintEventPotsOnBoard(g); } catch (e) {}\n",
  "  // v1123: event prize pools + other groups' games, inline (async — see the painter).\n  try { if (!bgEventPaintHold(g)) _t2PaintEventPotsOnBoard(g); } catch (e) {}   // v2448: after a pause in scoring\n", 'pots'),
 ("  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));\n",
  "  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));\n  try { if (name === 'board' && _bgEvPaint.t) setTimeout(bgEventPaintNow, 0); } catch (e) {}   // v2448: the leaderboard is opened while its event half waits: draw it now\n", 'opening the leaderboard'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read(); done = 0
    for old, new, name in EDITS:
        if new in s: done += 1; continue
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    if done == len(EDITS): print('already applied:', f); continue
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
