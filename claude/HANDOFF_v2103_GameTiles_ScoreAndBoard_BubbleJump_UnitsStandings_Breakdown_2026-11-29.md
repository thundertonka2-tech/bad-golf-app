# HANDOFF v2103 — Game tiles on Score + Board, GPS bubbles jump to their tile, Units standings and Per-game breakdown in the tile look

**Build:** v2026.11.2103 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2103_game_tiles_score_and_board_bubbles_jump.py`
**QA:** `qa/qa_v2103_game_tiles_both_screens_bubble_jump.js` (59 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29)
1. "Update this area [Game results] to match what we did with the scorecard tiles" — he picked sample **B: player rows**.
2. "Create tiles for every game we have, then when they click the bubble on the GPS screen … it takes them to that particular tile on the scoring screen." Answers: both screens; scroll to the tile and open it; game tabs "only when they go back to the classic view".
3. "We need a button here for the classic or tile view as well" (Game results).
4. "Make sure we keep the time somewhere" (`⏱ 14m · live`).
5. "Update these two sections [Units standings, Per-game breakdown] to the more modern look as well … make sure all these changes are good for mobile."

## What changed
- **Game tiles** (`bgGtModel` / `bgGtHtml` / `bgGtPaint`): one tile per game, built FROM the Game results the Board already paints (`#game-results-list .game-result`), so every number is the Board's own. Header = icon, game, terms, leader pill; open = a row per player (circle + value) or a row per hole. Buttons inside a result (e.g. "Show all 18 holes") are proxied to the original.
  - **Score screen:** new **Games** section under the scorecard (`#score-game-tiles`), tiles start closed.
  - **Leaderboard › Game results:** tiles, all open (`#game-tiles-list`); a **Standard / Tiles** button on the title (`#bg-gt-switch`, remembered in `bg_gt_view`).
- **GPS bubbles → their tile** (`bgGoGameTile(rx)`): Quota, 11's, Stableford, Bingo Bango Bongo, Split Sixes, Niners, Nassau, Pot of Gold. Lands on the Score screen with that tile open and scrolled into view, other game tiles closed. Long Putt / Long Drive bubbles are unchanged (they go to entry).
- **Game tabs only in Standard:** scorecard tiles show strokes only (`_bgScStand.tabsInTiles` is off). The Standard table keeps Strokes / Units / game tabs.
- **Round time** is beside the Scorecard title on the Score screen (`#score-round-duration`) and still on the leaderboard.
- **Units standings** (`#money-board`): each row is a rounded tile — place, player circle, name + handicap, strokes underneath, units as a 22 px number. Long names wrap instead of being cut. **Bug fixed on the way:** `.lb-row .pos` (the place number's style) was also matching `.money.pos`, so a winner's units were grey; they are green now.
- **Per-game breakdown** (`#money-breakdown`, `bgBdTilesPaint`): the sideways table is replaced on screen by a tile per player — circle, name, total, and a box per game. Built from the table itself (group and tournament scopes), repainted by a MutationObserver; the table and its "swipe horizontally" hint are hidden, not removed.

## QA
- `qa_v2103`: 59/59 on both files. Number parity between Standard view and tiles, tap targets ≥ 56 px, nothing clipped or off-screen at 320 px, bubble jumps, switch remembered, no-games round, breakdown tiles equal the table cell for cell and repaint once after a new score.
- Updated on purpose: `qa_v2089`, `qa_v2091` (turn `tabsInTiles` on to keep covering the tab code), `qa_v2102` (tiles have no tabs; Standard has them).
- Guards (stale base, button inline, i18n, i18n build) clear; `npm test` 82/82; full sweep by exit code — see commit message.

## Not done / open
- Not run on a real phone. iOS gets it with the next Codemagic build.
- The Score screen's Games section is tiles only; the Standard/Tiles button for games is on the leaderboard.
- Long Putt and Long Drive bubbles still open score entry, not a tile.
- Tournament-scope Units standings rows have no player circle (those rows carry no player object); they get the same tile shape.
- Still waiting on Tyler: did turning off the autofill extension for the site fix the slow taps (v2099 finding)?
