#!/usr/bin/env python3
"""v2263 round 01 (decision #4) -- GPS left column: more than six chips -> the sixth reads "+N more".

Before: the left stack was cut at six and the rest were silently dropped (a bet-heavy card lost its last Quota bet).
Now: five chips + one "+N more" chip; a tap on it closes the map and lands on the Games tiles on the Score screen
(a spectator, who has no Score screen, lands on the Games board -- bgGoGameTile's own rule). Display only.

    python3 01_gps_left_more_chip.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run

EDITS = [
    ("  statuses = statuses.slice(0, 6);  // matches + huckles, stacked",
     "  /* v2263 (Tyler #4): past six, the sixth chip is \"+N more\" -> the Games tiles on the Score screen */\n"
     "  try { if (statuses.length > 6) { const _mN = statuses.length - 5; statuses = statuses.slice(0, 5); statuses.push({ more: _mN, label: '', text: '+' + _mN + ' ' + ((typeof bgT === 'function') ? bgT('more') : 'more'), cls: 'even', title: 'More games' }); } } catch (e) {}\n"
     "  statuses = statuses.slice(0, 6);  // matches + huckles, stacked",
     'left stack: sixth chip becomes +N more'),
    ("      '<div class=\"gps-mm ' + (s.cls || 'even') + '\" data-mm-i=\"' + statuses.indexOf(s) + '\" style=\"display:flex;cursor:pointer'",
     "      '<div class=\"gps-mm ' + (s.cls || 'even') + (s.more ? ' gps-mm-more' : '') + '\" data-mm-i=\"' + statuses.indexOf(s) + '\" style=\"display:flex;cursor:pointer'",
     'left stack: class on the more chip'),
    ("      if (!s || typeof bgGoGameTile !== 'function') return goToBoard();\n      try { state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e) {}\n      try { gpsView.close(); } catch (e) {}",
     "      if (!s || typeof bgGoGameTile !== 'function') return goToBoard();\n"
     "      if (s.more) {   // v2263: \"+N more\" -> the Games tiles (none forced open)\n"
     "        try { state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e) {}\n"
     "        try { gpsView.close(); } catch (e) {}\n"
     "        try { const _ov = document.getElementById('gps-overlay'); if (_ov) _ov.classList.remove('open', 'viewing', 'map-only', 'spectating'); document.body.classList.remove('gps-open'); } catch (e) {}\n"
     "        try { bgGoGameTile({ test: function () { return false; } }); } catch (e) { goToBoard(); }\n"
     "        return;\n"
     "      }\n"
     "      try { state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e) {}\n      try { gpsView.close(); } catch (e) {}",
     'left stack: tap on the more chip'),
]

if __name__ == '__main__':
    run(EDITS)
