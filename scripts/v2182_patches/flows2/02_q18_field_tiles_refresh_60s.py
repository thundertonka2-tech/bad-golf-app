# v2182 Tyler decision Q18: the field tiles (Quota pool, whole-field scorecard) re-read the other groups every 60 s
# while the Score or Board screen of a live event round is open -- before, they only moved when this phone repainted.
# One interval at most; it stops the moment you leave Score / Board (switchTab) and otherwise clears itself on its
# next tick (round finished, screen closed). A tick only asks bgFieldLive for the field; the screen repaints only
# when another group's card actually changed (bgFieldLive's signature check), never on an idle tick.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 ("    const tid = String(g.t2.tournamentId), S = window._bgFL[tid] || (window._bgFL[tid] = {});\n",
  "    const tid = String(g.t2.tournamentId), S = window._bgFL[tid] || (window._bgFL[tid] = {});\n"
  "    try { _bgFieldLiveTimerEnsure(); } catch (e) {}   // v2182 Tyler decision Q18: keep the field fresh while Score / Board is open\n"),
 ("function bgFieldLiveRepaint() {\n",
  "/* v2182 Tyler decision Q18: \"auto-refresh every 60 s while Score or Board screen is open\". */\n"
  "const BG_FIELD_LIVE_TICK_MS = 60000;\n"
  "function _bgFieldLiveScreenOpen() {\n"
  "  try {\n"
  "    const g = state && state.game;\n"
  "    if (!g || !g.t2 || !g.t2.tournamentId || g.finishedAt) return false;\n"
  "    const on = id => { const el = document.getElementById(id); return !!(el && el.classList.contains('active')); };\n"
  "    return on('panel-score') || on('panel-board');\n"
  "  } catch (e) { return false; }\n"
  "}\n"
  "function _bgFieldLiveTimerStop() { try { if (window._bgFLTimer) clearInterval(window._bgFLTimer); } catch (e) {} window._bgFLTimer = null; }\n"
  "function _bgFieldLiveTimerEnsure() {\n"
  "  try {\n"
  "    if (window._bgFLTimer || !_bgFieldLiveScreenOpen()) return;\n"
  "    window._bgFLTimer = setInterval(function () {\n"
  "      try {\n"
  "        if (!_bgFieldLiveScreenOpen()) { _bgFieldLiveTimerStop(); return; }\n"
  "        if (document.hidden) return;   // phone locked / app in the background: nothing to show\n"
  "        bgWhenNotTouching(function () { try { if (_bgFieldLiveScreenOpen()) bgFieldLive(state.game); } catch (e) {} }, 'field-live');\n"
  "      } catch (e) {}\n"
  "    }, BG_FIELD_LIVE_TICK_MS);\n"
  "  } catch (e) {}\n"
  "}\n"
  "function bgFieldLiveRepaint() {\n"),
 ("window.switchTab = function(name, opts) {\n  try { t2NotifReconcile(); } catch (e) {}",
  "window.switchTab = function(name, opts) {\n  try { t2NotifReconcile(); } catch (e) {}\n"
  "  try { if (name !== 'score' && name !== 'board' && typeof _bgFieldLiveTimerStop === 'function') _bgFieldLiveTimerStop(); } catch (e) {}   // v2182 Tyler decision Q18: leaving Score / Board stops the field refresh"),
]
run(E)
