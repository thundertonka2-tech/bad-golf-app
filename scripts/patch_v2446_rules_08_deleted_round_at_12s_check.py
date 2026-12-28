#!/usr/bin/env python3
"""v2446 (rules) -- patch 08: a phone that slept through "round deleted" learns it at the 12 second check, before anyone scores.

Tyler, 12/28. v2443 closed the round on the sleeping phone at its next SAVE. The 12 second check (pollGameOnce) reads the round's
row every time: when the host has deleted the round the read comes back empty and the check quietly fell back to the copy on the
phone, so nothing told the player until he entered a score.
Now:
  * the read notes "the server answered, and there is no such row" (safeGet; a failed read or a row that is there notes nothing);
  * the check, when THIS read said so and this phone has seen the row on the server before (a brand-new round still waiting for
    its first save is not a deleted round), goes through the v2443 path: ask bg_row_exists, and only a clear "gone" closes the
    round ("This round was deleted by the host", back Home; a tourney round through the v2045 path). No answer = nothing happens;
  * timers stop while a phone sleeps, so a check that comes more than 30 s after the one before is the first since it woke: it
    reads the row at once instead of waiting for the slower every-4th-tick read (the wake events did this already; this covers
    a wake the browser never announced).
Nothing changes for a round that still exists. No new wording.
Usage: python3 scripts/patch_v2446_rules_08_deleted_round_at_12s_check.py   (from the repo root)
"""
EDITS = [
 ("var _bgGameRowAt = {};\nvar _bgGameRowFetched = {};\n",
  "var _bgGameRowAt = {};\nvar _bgGameRowFetched = {};\n"
  "var _bgGameRowGoneAt = {};   // v2446: when a read of the round's row last came back \"no such row\" (the server answered; not a failed read)\n"
  "var _bgGamePollAt = 0;       // v2446: when the 12 s check last ran (a long gap = the phone was asleep)\n",
  "state"),
 ("          data = _r.data; error = _r.error;\n",
  "          data = _r.data; error = _r.error;\n"
  "          try { if (!error && !data) _bgGameRowGoneAt[code] = Date.now(); else if (!error && data) delete _bgGameRowGoneAt[code]; } catch (e) {}   // v2446: answered, and the row is not there\n",
  "safeGet notes an empty answer"),
 ("async function pollGameOnce(code, force) {\n  try {\n",
  "async function pollGameOnce(code, force) {\n  try {\n"
  "    // v2446: timers stop while a phone sleeps -- a check more than 30 s after the last one is the first since it woke: read the row now, not on the slower 4th tick\n"
  "    try { const _n46 = Date.now(); if (!force && _bgGamePollAt && (_n46 - _bgGamePollAt) > 30000) force = true; _bgGamePollAt = _n46; } catch (e) {}\n",
  "first check after a sleep"),
 ("    _bgMarkBase(code, state.game);   // v2362: tie what I know now to the round on screen before a newer row is read\n"
  "    const v = await safeGet('game:' + code, true);\n",
  "    _bgMarkBase(code, state.game);   // v2362: tie what I know now to the round on screen before a newer row is read\n"
  "    const _t46 = Date.now();\n"
  "    const v = await safeGet('game:' + code, true);\n"
  "    /* v2446 (Tyler 12/28): the host deleted the round while this phone slept. This read answered \"no such row\" for a round this phone has seen on the\n"
  "       server -> the v2443 path asks bg_row_exists and closes the round only on a clear \"gone\". Before anyone enters a score into nothing. */\n"
  "    try { if (_bgGameRowGoneAt[code] >= _t46 && _bgGameRowAt[code] && state.game && state.game.code === code && typeof _bgSaveWentNowhere === 'function') _bgSaveWentNowhere(code); } catch (e) {}\n",
  "the check asks about an empty answer"),
]
MARK = "var _bgGameRowGoneAt = {};"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
