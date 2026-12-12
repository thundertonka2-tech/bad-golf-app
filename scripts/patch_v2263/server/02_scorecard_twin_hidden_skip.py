#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2263 (server/speed b) 02 -- a score tap rebuilt the phone copy of a scorecard nobody could see.

On phones each scorecard table (#scorecard on the Board, #scorecard-score-tab on the Score screen) has a
"stacked twin": two nine-hole tables cut from the 18-across one. An observer rebuilt the twin on EVERY
change of its table: clone the whole card twice, cut the columns out cell by cell, write both back as
text and re-parse them. After a score tap the Board is repainted in the background (the Score screen's
game tiles are computed from it), so the Board's twin was rebuilt -- sometimes twice -- on every tap
while the Board was not on screen: on a 24-player event about 45% of all page changes after a tap and
70-100 ms of the work at phone speed.

Fix: a twin whose screen (its tab panel) is not showing is only marked stale; it is rebuilt in the same
instant its screen is switched to (class change on the panel -> before the next paint), so what a
player sees is identical. A twin that is on screen is rebuilt exactly as before. No scoring, money or
scorecard content code is touched.
"""
import sys
PATCH = '02_scorecard_twin_hidden_skip'
EDITS = [
    ("""    t._bgScTwin = twin; t.classList.add('bg-sc-wide-table');
    const sync = () => {
      try {
        if (!t.innerHTML || !t.querySelector('tr')) { twin.innerHTML = ''; return; }""",
     """    t._bgScTwin = twin; t.classList.add('bg-sc-wide-table');
    /* v2263 (speed): a twin on a screen that is not showing is marked stale, not rebuilt -- it is rebuilt the moment
       its tab panel becomes the active one (see the class observer below). */
    let _bgTwPanel = null, _bgTwStale = false;
    try { _bgTwPanel = t.closest('.panel'); } catch (e) { _bgTwPanel = null; }
    const _bgTwShown = () => { try { return !_bgTwPanel || _bgTwPanel.classList.contains('active'); } catch (e) { return true; } };
    const sync = () => {
      try {
        if (!_bgTwShown()) { _bgTwStale = true; return; }
        _bgTwStale = false;
        if (!t.innerHTML || !t.querySelector('tr')) { twin.innerHTML = ''; return; }""",
     'bgScTwinSetup: hidden twin is marked stale'),
    ("""    new MutationObserver(() => { if (pending) return; pending = setTimeout(() => { pending = null; sync(); }, 30); }).observe(t, { childList: true, subtree: true, attributes: true, characterData: true });
    sync();""",
     """    new MutationObserver(() => { if (pending) return; pending = setTimeout(() => { pending = null; sync(); }, 30); }).observe(t, { childList: true, subtree: true, attributes: true, characterData: true });
    try { if (_bgTwPanel) new MutationObserver(() => { try { if (_bgTwStale && _bgTwShown()) sync(); } catch (e) {} }).observe(_bgTwPanel, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}   // v2263: catch up when the screen shows
    try { t._bgScTwinSync = sync; } catch (e) {}
    sync();""",
     'bgScTwinSetup: rebuild when the panel shows'),
]

def apply(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (PATCH, name, src.count(old), path)
        src = src.replace(old, new, 1)
    open(path, 'w', encoding='utf-8').write(src)
    print('%s: %d edit(s) applied to %s' % (PATCH, len(EDITS), path))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: python3 %s golf-app.html [www/index.html ...]' % sys.argv[0])
    for p in sys.argv[1:]:
        apply(p)
