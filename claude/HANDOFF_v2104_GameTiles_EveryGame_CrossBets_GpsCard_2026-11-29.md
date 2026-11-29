# HANDOFF v2104 — A tile for every game, cross-bet tiles, Games section on the GPS Card sheet

**Build:** v2026.11.2104 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2104_game_tiles_every_game_cross_bets_gps_card.py`
**QA:** `qa/qa_v2104_tiles_every_game_cross_bets_gps_card.js` (32 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29, 12:40)
"On the new score card since we don't show units, match's 11's quota and all that now we need to show those tiles below the players tiles here when they are active for any game. Also make sure include game tiles for active cross bets as well. Check that crossbets tiles show on the scoring screen too with the other games. Also make sure we have these new game tiles for every single game we offer."

## What was found
A one-round-per-game run of all 39 games showed that 8 games never got a Game results block (so no tile in v2103): **Hammer, Niners, High & Low, Marks, Hot Potato, Birdie Bump, Long Drive, Long Putt** — they only existed as units. The Low Net / GIR / Fewest Putts pools had no tile of their own either. Cross bets were only banners, never in Game results. The GPS Card sheet's tiles had no games at all. The 6's and Niners tiles had their keycap icon stuck in the name.

## What changed
- `bgGtAll(g)` = the Board's result blocks (`bgGtModel`) + `bgGtUnitTiles` + `bgGtCrossTiles`. Every painter (Score screen, leaderboard Game results, GPS Card) uses it.
- **Units tiles** (`bgGtUnitTiles`, keys `u-<game>`): for the games above, a row per player with that game's units from `computeAllGameMoney().byGame` (same figures as Per-game breakdown), leader in the header; "No units yet" before it settles. Only added when the Board gave the game no block, so nothing is doubled.
- **Cross-bet tiles** (`bgGtCrossTiles`, keys `x-<kind>-<players>`): one per cross bet a player on this card is in, for the card's day — Match, Nassau, Stroke play, Quota; two players or 3+. Header: game + players, "cross bet · stake · net/gross", and the engine's own status line (the same `_t2CrossMatchLine` / `_t2CrossSegLine` / `_t2CrossGroupSegLine` the banners use). A multi-side Nassau opens to Front / Back / Total. Before the event is fetched on that phone it shows the card's own cross picks and repaints when the fetch lands.
- **GPS Card sheet (tiles view):** a **Games** section under the player tiles (`#gps-game-tiles`), closed to start, own open state (`_bgGT.openGps`). The Standard scorecard there is unchanged.
- 6's / Niners: the keycap digit is read as the icon.

## QA
- All 39 games, one round each: every game has its own tile, opens on a tap, has content, nothing clipped at 320 px, no duplicate keys.
- Units tiles equal the engine's per-game units player for player.
- Cross fixture (two carts, 4 cross bets): this card's three bets get tiles on Score, leaderboard and GPS Card; the other cart's Nassau does not; status line equals the engine's; a new score moves it.
- Guards clear, `npm test` 82/82, full sweep by exit code — see commit message.

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- Cross-bet banners at the top of the Score screen are still there as well as the tiles.
- Cross-bet tiles show status lines, not a per-player units number (cross bets settle on the Event Leaderboard).
- GPS bubbles for cross bets / Hammer / Marks etc. are not wired to their tiles (only the eight from v2103).
