#!/usr/bin/env python3
"""v2182 Tyler 12/03 (extras #2): a spectator (watching a LIVE round he is not in) can reach only the GPS screen and
   the scorecards (the Games board: score tiles, game tiles, scorecard, leaderboard). Every "Score" door does nothing:
     - bottom-nav centre Play/Round circle  (was: "Continue your round?" prompt, or a fresh setup form that dropped
       the round being watched)                      -> inert, drawn dimmed with aria-disabled
     - switchTab('score') from any caller (top Score tab, Continue scoring, stale handlers)
                                                     -> ignored (was: drop the round + open a new-round form)
     - bnavGo('score'), GPS Score pill (also by keyboard), hole score cells, Edit scorecard -> nothing
     - a game bubble on the GPS map (Quota, 11's, Nassau, Long putt ...) used to land on the Score screen's game tile
       via switchTab('score') = the same drop-the-round path; for a spectator it opens the Games board instead (the
       tiles live there too) and Back returns to the map (_gpsReturn).
   A spectator = view-only + a round that is not finished / reopened + not the scorer's own phone briefly flipped
   read-only by Finish (_bgFinishOpenApplied). Finished-round viewing keeps its old behaviour.
Usage: python3 02_spectator_score_inert.py <repo root>"""
import sys, os
root = sys.argv[1]
HELPER = """window.openSpectateGps = openSpectateGps;
// v2182 Tyler 12/03: "spectate mode can only reach the GPS screen and the scorecards -- the Score button does nothing".
// True while this phone is WATCHING a live round it is not playing (Home > Spectate, Live now, crew alert, admin).
function bgIsSpectating() {
  try {
    const g = state && state.game;
    if (!g || !g.code || !state.viewOnlyMode) return false;
    if (g.finishedAt || g.reopenedAt) return false;                                       // viewing a played round: not spectating
    if (typeof _bgFinishOpenApplied !== 'undefined' && _bgFinishOpenApplied) return false; // the scorer's Finish briefly locks his own group
    return true;
  } catch (e) { return false; }
}
try { window.bgIsSpectating = bgIsSpectating; } catch (e) {}
"""
EDITS = [
 # helper
 ("window.openSpectateGps = openSpectateGps;\n", HELPER),
 # repaint the nav when a spectate session starts (dims the Play circle)
 ("  state.viewOnlyMode = true;             // spectators never edit\n  try { enableGameTabs(true); } catch (e) {}\n  try { subscribeToGame(code); } catch (e) {}\n  // Default to whoever's already sharing a live dot, else the first player.",
  "  state.viewOnlyMode = true;             // spectators never edit\n  try { enableGameTabs(true); } catch (e) {}\n  try { renderBottomNav(); } catch (e) {}   // v2182 Tyler 12/03: the Play circle is inert (dimmed) while spectating\n  try { subscribeToGame(code); } catch (e) {}\n  // Default to whoever's already sharing a live dot, else the first player."),
 # switchTab gate
 ("  try { if (name === 'league' && !bgCanSeeLeague()) name = 'home'; } catch (e) {}   // v1488\n",
  "  try { if (name === 'league' && !bgCanSeeLeague()) name = 'home'; } catch (e) {}   // v1488\n"
  "  // v2182 Tyler 12/03: a spectator never reaches score entry -- Score does nothing (it used to drop the watched round\n"
  "  // and open a new-round form). The GPS map and the Games board (scorecards) stay reachable.\n"
  "  try { if (name === 'score' && typeof bgIsSpectating === 'function' && bgIsSpectating()) return; } catch (e) {}\n"),
 # bnavGo
 ("  if (tab === 'score' && state.game && state.game.code) { try { openScoreEditCard(); } catch (e) {} return; }\n  try { switchTab(tab); } catch (e) {}\n}",
  "  try { if (tab === 'score' && typeof bgIsSpectating === 'function' && bgIsSpectating()) return; } catch (e) {}   // v2182 Tyler 12/03: spectators: Score does nothing\n"
  "  if (tab === 'score' && state.game && state.game.code) { try { openScoreEditCard(); } catch (e) {} return; }\n  try { switchTab(tab); } catch (e) {}\n}"),
 # bnavCenter
 ("async function bnavCenter() {\n  try { bnavCloseMore(); } catch (e) {}\n",
  "async function bnavCenter() {\n  try { bnavCloseMore(); } catch (e) {}\n"
  "  try { if (typeof bgIsSpectating === 'function' && bgIsSpectating()) return; } catch (e) {}   // v2182 Tyler 12/03: spectators: the Play/Round circle does nothing (no prompt, no new round)\n"),
 # nav paint: dim the centre circle
 ("    (_hideCenter ? ' aria-hidden=\"true\" tabindex=\"-1\" style=\"visibility:hidden;pointer-events:none\"' : '') +\n",
  "    (_hideCenter ? ' aria-hidden=\"true\" tabindex=\"-1\" style=\"visibility:hidden;pointer-events:none\"' : '') +\n"
  "    ((!_hideCenter && (function () { try { return typeof bgIsSpectating === 'function' && bgIsSpectating(); } catch (e) { return false; } })()) ? ' aria-disabled=\"true\" data-spectating=\"1\" title=\"Spectating \\u2014 scoring is off\" style=\"opacity:.45\"' : '') +   // v2182 Tyler 12/03\n"),
 # GPS Score pill
 ("    el('gps-score').onclick = (ev) => {\n",
  "    el('gps-score').onclick = (ev) => {\n"
  "      try { if (spectate || (typeof bgIsSpectating === 'function' && bgIsSpectating())) return; } catch (e) {}   // v2182 Tyler 12/03: spectators: the Score pill does nothing (CSS already blocks the tap; this covers the keyboard)\n"),
 # GPS game bubbles -> Score tile
 ("    _bgGT.want = rx; _bgGT.wantReady = false;\n    if (typeof switchTab === 'function') switchTab('score');\n",
  "    // v2182 Tyler 12/03: a spectator has no Score screen -- the same game tiles are on the Games board.\n"
  "    try { if (typeof bgIsSpectating === 'function' && bgIsSpectating()) { if (typeof switchTab === 'function') switchTab('board'); return; } } catch (e1) {}\n"
  "    _bgGT.want = rx; _bgGT.wantReady = false;\n    if (typeof switchTab === 'function') switchTab('score');\n"),
 # hole score edit sheet
 ("function bgOpenHoleScoreEdit(pid, holeNo) {\n  try {\n    const g = state.game;\n    if (!g || !pid || !holeNo) return;\n",
  "function bgOpenHoleScoreEdit(pid, holeNo) {\n  try {\n    const g = state.game;\n    if (!g || !pid || !holeNo) return;\n"
  "    if (typeof bgIsSpectating === 'function' && bgIsSpectating()) return;   // v2182 Tyler 12/03: spectators: score cells do nothing\n"),
 ("async function openScoreEditCard() {\n  const g = state.game;\n",
  "async function openScoreEditCard() {\n  const g = state.game;\n"
  "  try { if (typeof bgIsSpectating === 'function' && bgIsSpectating()) return; } catch (e) {}   // v2182 Tyler 12/03: spectators: no score entry, no prompt\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
