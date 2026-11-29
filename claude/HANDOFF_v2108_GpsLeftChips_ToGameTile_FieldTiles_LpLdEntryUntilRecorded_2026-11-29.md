# HANDOFF v2108 — Left GPS chips land on their game tile, whole-field tiles on the leaderboard, Long Putt / Long Drive to entry until recorded

**Build:** v2026.11.2108 (shipped together with v2107 in one commit) · **Date:** 2026-11-29 · **Branch:** main
**Patch:** `scripts/patch_v2108_gps_left_chips_land_on_their_game_tile.py`
**QA:** `qa/qa_v2108_gps_left_chips_field_tiles_lp_ld_entry.js` (28 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29)
- 16:17 (GPS screenshot): "The quota button on the right works great ... the ones on the left including Nassau still work the old way taking you to the wrong screen and area. Make all the bubbles work the way you did Quota here on the right."
- 16:24: Long Putt / Long Drive bubbles to entry until one has been recorded, to the tile after — "Yes."
- 16:24: leaderboard tiles under Tournament total — "It should all be in Tiles with the standard option like the rest."

## What changed
- **Left stack on the map** (`#gps-mm-matches`: Nassau sides, match, quota place, skins, birdie bump, pools, wolf / hammer / banker, cross bets, huckles): each chip carries its index and a tap runs `bgGoGameTile(bgGtChipMatcher(status))` — Score screen, that game's tile open and on screen. The chip's label starts with its game's icon, which is how the game is found. A cross-bet chip lands on a cross-bet tile of that kind that I am in. A huckle chip opens Nassau. The **net-units** bubble (not a game) still opens the leaderboard.
- **Long Putt / Long Drive bubbles:** `longPuttData` / `longDriveData` empty → Score screen entry as before v2105; once one is recorded → that game's tile.
- **Leaderboard Scorecard tiles under Tournament total** (`bgBoardFieldModel`): the whole field for this round's day — each cart's own standings model, merged and ranked together by gross to par (ids `<round code>:<player id>`). Fed by the same fetch that paints the whole-field table (`_t2RepaintScorecardForScope` → `bgBoardFieldSet`), so no extra network call; my own cart uses the live round. Group total = my cart. Standard = the whole-field table as before.

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- Field tiles cover carts that have a round for the day; an entrant whose cart has not started appears in Standard only. Scramble / Ryder Cup carts are in Standard only.
- Until the field fetch lands (first paint), the tiles show my cart for a moment.
- Multi-day events: the field tiles are the current day, not a multi-day total.
- App Store notes for v2099–v2108 not written yet (question still open).
