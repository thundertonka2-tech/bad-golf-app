# HANDOFF v2105 — Cross-bet tiles get running units, cross banners removed, a lone game starts open, Long Putt / Long Drive bubbles land on their tile

**Build:** v2026.11.2105 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2105_cross_tiles_units_banners_off_single_game_open_lp_ld_bubbles.py`
**QA:** `qa/qa_v2105_cross_tiles_units_banners_off_single_open_lp_ld.js` (27 checks per file, 390 px light and 320 px dark)

## Tyler's answers (11/29, 13:22) to the v2104 questions
1. Remove the cross-bet banners now the tiles exist — "Yes lets remove them".
2. Running units on cross-bet tiles — "Yes, lets add running units".
3. Every GPS bubble jumps to its tile — "Yes all of them".
4. Games tiles — "start them closed unless there is just one game".
5. Slow taps: "slow taps are fixed we are good there" (it was the autofill browser extension; see the 11/28 finding).

## What changed
- **Banners off:** `_t2RenderCrossBanners` no longer adds a banner per cross bet, and the no-cache fallback banner is gone. Still shown up there: the warnings (a bet that will not count, two carts that disagree) and the **➕ Cross bet** button (`bgXbetButton`). Same-card Nassau / Match banners are untouched.
- **Running units on cross tiles** (`bgGtCrossTiles`): a caption and a row per player (circle, name, ± units), other carts' players included.
  - Settled sides: the engine's own figures (`aNet` / `bNet`, `netByKey`), caption "Units — final".
  - A side still being played: counted for whoever leads it now — Match ±value; 2-player Nassau / Stroke / Quota ±value per side (× strokes or points when the bet is per stroke / per point, × the side's carry units); 3+ one-game bets: each trailing player −value, leaders split it. Caption "Units as it stands — if it ended now".
  - A 0-unit bet shows no units rows.
- **Remove this bet:** the remove link that lived on the banner is now a button inside the tile, under the same condition as before (the bet was set from this card, round not finished, not view-only).
- **A lone game starts open** on the Score screen and the GPS Card sheet; with two or more they start closed. A tap is remembered either way (open state is now explicit 1 / 0).
- **Long Putt and Long Drive bubbles** set the Score screen to the hole you were on and land on that game's tile (`bgGoGameTile`). The entry chips are still at the top of the Score screen.

## QA
- `qa_v2105` 27/27 on both files; `qa_v2046` updated to read the bets from the tiles instead of the banners (32/32); `qa_v2104` adjusted for the lone-game-open rule.
- Guards clear, `npm test` 82/82, full sweep by exit code — see commit message.

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- "If it ended now" is a projection made in the tile, not an engine figure; the settled number on the Event Leaderboard is the one that counts.
- Long Putt / Long Drive: the bubble now lands on the tile, so entering a new long putt from the map means scrolling up to the chip. If that is a step too many on the course, the bubble can go back to entry until a putt is recorded.
