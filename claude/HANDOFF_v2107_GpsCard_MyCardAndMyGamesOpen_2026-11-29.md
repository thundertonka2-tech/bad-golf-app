# HANDOFF v2107 — GPS Card opens with my scorecard and my games open

**Build:** v2026.11.2107 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2107_gps_card_opens_my_card_and_my_games.py`
**QA:** `qa/qa_v2107_gps_card_opens_my_card_and_my_games.js` (21 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29, 16:14, GPS Card screenshot)
"One small change don't collapse the games here, if I click card from GPS have my score card unclasped along with any game I am part of."

## What changed
- `bgGpsCardOpened()` runs each time the **Card** button on the map is tapped (before the sheet is painted): my own player tile is set open, and the open/closed taps made on the sheet last time are cleared.
- On the GPS Card sheet a game tile starts open when I am in the game (`bgGtMine`): asked of the game's own set-up — participants, teams, match / Nassau pairs. A game with no list is the whole card's. A cross-bet tile is mine when my name is in its title. A game between other players on my card starts closed. A viewer who is not on the card gets every game open.
- A tap still closes / opens a tile and that holds until the sheet is next opened from the map.
- The Score screen is unchanged (several games start closed, one game starts open); the leaderboard is unchanged (all open).

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- Still unanswered from v2106: Long Putt / Long Drive bubble to entry until one is recorded; whole field vs own group on the leaderboard tiles under Tournament total; App Store notes for v2099–v2107.
