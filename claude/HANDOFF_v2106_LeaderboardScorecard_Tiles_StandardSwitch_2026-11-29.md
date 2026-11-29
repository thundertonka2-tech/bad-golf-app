# HANDOFF v2106 — Leaderboard Scorecard opens on player tiles, with a Standard / Tiles button

**Build:** v2026.11.2106 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2106_board_scorecard_tiles_standard_switch.py`
**QA:** `qa/qa_v2106_board_scorecard_tiles_standard_switch.js` (26 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29, 13:44, leaderboard screenshot)
"Can you fix the score card here as well to be tiles? with the option to go to standard."

## What changed
- The leaderboard's **Scorecard** card paints the same player tiles as the Score screen and the GPS Card (`bgScStandModel` / `bgScStandHtml`) into `#board-sc-tiles`: place, circle, gross to par with net under it, your own tile open, tap a player for his card. No game tabs on the tiles.
- **Standard / Tiles** button on the card title (`#board-sc-view`), remembered per phone in `bg_board_sc_view` (default tiles). Standard = the full table as before (yardages, Strokes / Units / game tabs; the whole field under Tournament total).
- The round time (`#round-duration`) stays on the title, now beside the word Scorecard.
- A team-only round (scramble) keeps the standard table and shows no button — same rule as the GPS Card (`bgGpsCardTilesOk`).
- The tiles read the round's layout from the Score screen's copy of the card. A round opened straight onto the leaderboard had not painted that copy, so `bgBoardScPaint` now fills it from the card the leaderboard just drew, and `renderScoreTabScorecard` marks which round its copy is of (`_bgSsCode`).
- Painted from the `renderBoard` hook, so a new score repaints it.

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- Under **Tournament total** the tiles show your own group; the whole field is in Standard.
- Scores are not editable from the leaderboard tiles (they never were from the leaderboard table either); tap-to-fix stays on the Score screen.
