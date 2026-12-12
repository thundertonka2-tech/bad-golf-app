#!/usr/bin/env python3
"""v2263 round 13 -- "Save current round & start new" no longer leaves the GPS map up behind the finish questions.

Seen once in the v2260 mobile pass: the "Blank holes" question with the GPS map open behind it. It happens when the
"Active round in progress" chooser comes up while the map is open (the chooser sits above the map) and
"Save current round & start new" is tapped: the app went to the Score screen and started the finish flow without
closing the map, so "Blank holes" and then "Round complete" were drawn over the old round's map.

Now that button closes the map first (and forgets "back to map", since that round is being finished). Nothing else
about the button, the finish flow or the other chooser buttons changes.

    python3 13_save_and_new_closes_the_map.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run

EDITS = [
    ("  $('nrc-save-and-new').onclick = () => {\n    $('new-round-confirm-modal').classList.remove('show');",
     "  $('nrc-save-and-new').onclick = () => {\n    $('new-round-confirm-modal').classList.remove('show');\n"
     "    /* v2263: the map of the round being saved does not stay up behind \"Blank holes\" / Round complete */\n"
     "    try {\n"
     "      const _mOv = document.getElementById('gps-overlay');\n"
     "      if ((_mOv && _mOv.classList.contains('open')) || document.body.classList.contains('gps-open')) {\n"
     "        try { gpsView.close(); } catch (e) {}\n"
     "        try { if (_mOv) _mOv.classList.remove('open', 'viewing', 'map-only', 'spectating'); document.body.classList.remove('gps-open'); } catch (e) {}\n"
     "        try { state._gpsReturn = null; } catch (e) {}\n"
     "      }\n"
     "    } catch (e) {}",
     'save & start new: close the map first'),
]

if __name__ == '__main__':
    run(EDITS)
