# HANDOFF v2110 — Games sheet: scorecard tiles sorted by net, Standard button; "who gives whom" and prize-pool rows in the tile look

**Build:** v2026.11.2110 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2110_games_sheet_tiles_net_sorted_settle_and_pools_tile_look.py`
**QA:** `qa/qa_v2110_games_sheet_tiles_net_sorted_settle_pools.js` (26 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29, 17:45, three screenshots of the 🏅 Games sheet, Tournament tab)
"Do the same updates to this screen. With the new tiles we don't need the standings, just sort the tiles by the best Net score. Make sure to have a button for the old card like the other screens. The final standings here need updated too. Lastly can you update the Tournament Summary area as well to give it the new look we have been adding?"

## What changed
- **Games sheet scorecard** (`openRoundBetsSheet` → `bgRbTiles`): player tiles into `#rb-sc-tiles`, the old card (`#rb-scorecard`) hidden.
  - Tournament tab: the whole field for the round's day (`bgRbFieldModel`, built from the rounds the sheet already fetched). Group tab / casual round: that card's players.
  - **Sorted by net to par** (`bgScStandRankNet`), place numbers follow net; ties on net break on gross. The big number is still gross to par with net on the line under it (Tyler's 11/29 rule for tiles).
  - **Standard / Tiles** button on the heading (`#rb-sc-view`), remembered in `bg_rb_sc_view`.
  - In tiles on the Tournament tab the **Standings — whole field** table is hidden (`.bg-rb-fieldstd`); Standard shows it again with the old card.
  - Scramble / Ryder Cup rounds keep the old card, no button.
- **Who gives whom rows** (`bgSettleCardsHtml`, used by Final standings on this sheet, Unit Totals on the leaderboard, the round summary, the event leaderboard and the league card): the tile look is now built in — each name with its circle (photo by name when there is one), rounded tile, 22 px units. The v2109 leaderboard-only CSS became the rule for all of them.
- **Prize-pool lists** (`_bgPotTableHtml`: Tournament Summary, cross bets / group games "who won what", Game Totals): one rounded tile per pool — pool name, winner in bold, amount as the big number, detail lines under.

## QA
- `qa_v2110` 26/26 on both files: Group tab, Tournament tab (8 players across two carts), net order, standings hidden / shown, Final standings and pool tiles, tap to open a player, Standard / Tiles both ways, a plain round's sheet, nothing clipped at 320 px.
- Guards clear, `npm test` 82/82, full sweep by exit code — see commit message.

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- The "Tournament total — every game, every group" list and the putts / greens table on this sheet keep their older look.
- Hiding the standings table in tiles also hides anything that table carried besides the ranking (e.g. a withdrawn list); it is in Standard.
- Open question for Tyler: on these net-sorted tiles should the big number be net to par instead of gross?
