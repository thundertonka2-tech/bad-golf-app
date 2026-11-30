# v2120 — "Back to map" under the game tiles (2026-11-30)

**Tyler, 11/30 12:50:** "we need to add back to the map button to the bottom here so when they click the bubble on the gps to go to a certain game tile they can quickly get back." / "don't do a full qa test run this time just add the button"

## What changed
- Score screen, Games section: a full-width **← Back to map** button under the game tiles, above View leaderboard. Shown only when a GPS bubble / chip brought you there (`state._gpsReturn`); tapping it runs `returnFromGps()` (same as the top "Back to GPS" button) and the button goes away.
- `bgGoGameTile` now stamps the return itself, so Long Putt / Long Drive bubbles get the button too (they did not set it before).
- `bgGtBackMapSync()` keeps it in step from `renderScoreEntry` and `bgGoGameTile`.

## Code / QA
- `scripts/patch_v2120_back_to_map_under_game_tiles.py` (both html files)
- `qa/qa_v2120_back_to_map_under_game_tiles.js` — 8 checks, 390 light / 320 dark, both files.
- At Tyler's request: NO full sweep on this build (nor on v2119, cancelled at 84/260 clean). Guards and the build's own test only.

## Not checked
- Real phone; spectators (view-only) do not get the button.
