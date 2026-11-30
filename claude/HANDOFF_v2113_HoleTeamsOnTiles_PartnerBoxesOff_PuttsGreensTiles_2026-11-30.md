# HANDOFF v2113 — This hole's teams on the 6's / Vegas / Dynamic Vegas tiles, their boxes off the Score screen; Putts & greens as tiles

**Build:** v2026.11.2113 · **Date:** 2026-11-30 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2113_hole_teams_on_tiles_partner_boxes_off_stats_tiles.py`
**QA:** `qa/qa_v2113_hole_teams_on_tiles_stats_tiles.js` (30 checks per file, 390 px light and 320 px dark)

## Tyler's answer (11/30, 04:35): "yes to 1 and 2"
1. Remove the 6's / Vegas / Dynamic Vegas boxes too, with "this hole's teams" on their tiles.
2. Give the Putts & greens table on the Games sheet the tile look.

## What changed
- `bgGtHoleTeams(g, key, hole)` / `bgGtAddHoleTeams`: for 6's, Vegas and Dynamic Vegas the tile gets `T.now` = `Hole 13: Gregory & Larry vs Steve & Tyler` (+ `🔥 2x` on a tie streak), drawn on the tile HEADER (`.bg-gt-now`) so it shows open or closed, on the Score screen, the leaderboard and the GPS Card. Same reads as the retired boxes: 6's segments by play position, `vegasSegmentPlan`, `calcDynamicVegas().teamsByHole`. Follows `state.currentHole`. Only on the live round being played; a finished round has no such line. If the Board has no results block yet (nothing scored), a tile is created so the teams are still there on hole 1.
- `renderGameBanners`: the 6's / Vegas / Dynamic Vegas boxes join the other status boxes behind `window._bgStatusBanners` (off).
- `bgStatTableHtml` (Putts & greens on the Games sheet, group and whole field): a rounded tile per player — circle, name, a box for Putts and a box for GIR (`7 of 18`). Same rows as before (`bgStatRowsForRounds`).
- `claude/RELEASE_NOTES_AppStore_v2113_since_v2099.md` replaces the v2111 file (adds the v2112–v2113 items).

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- Fixed-team games (Team match, Low ball, Scramble, Umbrella, High & Low) do not get a "this hole" line — their teams do not move.
- The 6's "full rotation (all 3 segments)" list that lived in the old box is not on the tile; the tile's own results rows cover finished segments.
