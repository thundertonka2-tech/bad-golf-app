#!/usr/bin/env python3
# v2443 (overnight speed test): the Rounds list (and the same list on the Stats tab) built the full tile for EVERY round
# you have ever played each time it was drawn, then hid all but the first 5 per section. With 400 rounds that was one
# 15-second freeze at mid-range-phone speed, with 60 rounds 3-6 s, and it ran again after the background repair pass.
# Now a finished round's tile is built the first time its row is actually shown: the 5 on screen at once, the rest when
# you tap "Show all", type in the search box (search still looks at every round's full tile text), or pick a filter chip.
# Live / unfinished rounds are built at once as before. Same rows, same order, same tiles, same taps.
# Run from the repo root, no args. Applies the same edit to golf-app.html and www/index.html.
FILES = ['golf-app.html', 'www/index.html']
MARK = 'row._bgLazy = _bgTileR'
E = []
E.append(("""    try {
      const _tyR = ((!!(r.t2 && r.t2.tournamentId) && !bgIsDeadEvent(r.t2.tournamentId)) || (!!r.code && _tcodes.has(r.code))) ? 't'
""", """    const _bgTileR = () => {   // v2443: the tile + its taps, built when the row is first shown
    try {
      const _tyR = ((!!(r.t2 && r.t2.tournamentId) && !bgIsDeadEvent(r.t2.tournamentId)) || (!!r.code && _tcodes.has(r.code))) ? 't'
""", 'recent rows: tile builder starts'))
E.append(("""    row.dataset.st = isScheduled ? 'upcoming' : (unfinished ? 'live' : 'complete');   // v2125: filter chips
""", """    };
    if (unfinished) _bgTileR(); else row._bgLazy = _bgTileR;   // v2443: live / unfinished rounds at once, finished ones when shown
    row.dataset.st = isScheduled ? 'upcoming' : (unfinished ? 'live' : 'complete');   // v2125: filter chips
""", 'recent rows: tile builder ends'))
E.append(("""    try {
      const _tyP = ((!!s.t2Id && !bgIsDeadEvent(s.t2Id)) || (!!s.gameCode && _tcodes.has(s.gameCode))) ? 't'
""", """    const _bgTileP = () => {   // v2443: built when the row is first shown
    try {
      const _tyP = ((!!s.t2Id && !bgIsDeadEvent(s.t2Id)) || (!!s.gameCode && _tcodes.has(s.gameCode))) ? 't'
""", 'past rows: tile builder starts'))
E.append(("""    row.dataset.st = 'complete';   // v2125
""", """    };
    row._bgLazy = _bgTileP;   // v2443
    row.dataset.st = 'complete';   // v2125
""", 'past rows: tile builder ends'))
E.append(("""  function applyRoundsFilter() {
    const q = (searchInput.value || '').trim().toLowerCase();
""", """  function applyRoundsFilter() {
    const q = (searchInput.value || '').trim().toLowerCase();
    // v2443: build a row's tile the first time it is needed; a search reads every row's text, so it builds them all first
    const _bgMat = (r) => { const f = r && r._bgLazy; if (f) { r._bgLazy = null; try { f(); } catch (e) { console.warn('rounds tile (lazy)', e); } try { r.classList.add('rounds-row'); } catch (e) {} } };   // the tile brings its own classes: keep the row's marker
    if (q !== '') { try { Object.keys(_grps).forEach(k => { _grps[k].querySelectorAll('.rounds-row').forEach(_bgMat); }); } catch (e) {} }
""", 'filter: build on demand'))
E.append(("""      const shown = collapsed ? matched.slice(0, ROUNDS_PREVIEW) : matched;
      const shownSet = new Set(shown);
""", """      const shown = collapsed ? matched.slice(0, ROUNDS_PREVIEW) : matched;
      shown.forEach(_bgMat);   // v2443
      const shownSet = new Set(shown);
""", 'filter: rows about to be shown get their tile'))
for f in FILES:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in E:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
