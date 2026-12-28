#!/usr/bin/env python3
"""v2443 overnight QA (flows) -- patch 04: a phone that slept through "round deleted" stops scoring into nothing.

When the host deletes a round for everyone (Throw away / Abandon / Delete round in the round editor / admin Delete for
all) every phone that is awake gets the live "deleted" message and closes the round. A phone that was locked in a
pocket or had no signal at that moment never got it, and its 12 second check says nothing about a missing round. It
kept the round on screen; the player kept scoring; the server (bg_trg_block_deleted_round) rightly refuses to store a
deleted round again but answers the save "ok" with nothing in it, so every score looked saved and went nowhere.
(v2045 fixed the same thing for a deleted TOURNAMENT; a plain round had no such check.)
Now: a save that comes back "ok, inserted, no data" asks the server whether the row exists (bg_row_exists, the v991
probe). Only when the server says it is gone is the round closed -- the same close the live message does ("This round
was deleted by the host", back to Home; a tournament round goes through the v2045 path). No answer = nothing happens.
Usage: python3 scripts/patch_v2443_flows_04_deleted_round_closes_on_save.py   (from the repo root)
"""
EDITS = [
 ("async function _bgSaveGameRpc(code, parsed, opts, tag) {\n",
  """/* v2443 (overnight QA): the server stores nothing for a round that was deleted for everyone and still answers "ok"
   (inserted, no data). A phone that slept through the delete went on scoring it. Ask whether the row exists; only a
   clear "gone" closes the round, the same way the live DELETE message does. No answer = never guess. */
let _bgSaveNowhereBusy = false;
async function _bgSaveWentNowhere(code) {
  try {
    if (_bgSaveNowhereBusy || !code) return;
    const g0 = (typeof state !== 'undefined' && state) ? state.game : null;
    if (!g0 || g0.code !== code) return;                                   // only the round on screen
    try { if (_bgSelfDeleted[code] && (Date.now() - _bgSelfDeleted[code]) < 60000) return; } catch (e) {}   // my own delete
    _bgSaveNowhereBusy = true;
    let ex = null; try { ex = await _bgRowExists(code); } catch (e) { ex = null; }
    _bgSaveNowhereBusy = false;
    if (ex !== false) return;                                              // still there, or could not ask
    const g = state.game; if (!g || g.code !== code) return;
    if (g.t2 && g.t2.tournamentId && typeof bgT2DeletedRoundEcho === 'function') { setTimeout(function () { Promise.resolve(bgT2DeletedRoundEcho(g, code)).catch(function () {}); }, 0); return; }
    _bgCloseDeletedRoundGeneric(code, false);
  } catch (e) { _bgSaveNowhereBusy = false; }
}
async function _bgSaveGameRpc(code, parsed, opts, tag) {
""", "helper"),
 ("    if (res.ok) return { ok: true, data: res.data, updated_at: res.updated_at, inserted: !!res.inserted };",
  "    if (res.ok && res.inserted && res.data == null && !res.updated_at) { try { _bgSaveWentNowhere(code); } catch (e) {} }   // v2443: stored nothing -- was the round deleted while this phone slept?\n    if (res.ok) return { ok: true, data: res.data, updated_at: res.updated_at, inserted: !!res.inserted };",
  "hook on the save answer"),
]
MARK = "async function _bgSaveWentNowhere(code) {"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
