# HANDOFF v2026.11.2101 — standings tiles: big number is always gross to par, net below at the game's handicap %

**Date:** 2026-11-29 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2101_standings_tile_gross_main_net_below.py`

## What Tyler said
"Steve was −2 today on our tiles at hole 16 and it seemed like that was off. I think he was even at the time."
After seeing the numbers: "Main number should always be gross with net below it." Net handicap: "Percentage of the game being played."

## What the tile was doing (round WEDGE67, Sr Sunday, stroke play net at 85%)
`bgScStandModel` showed and ranked on NET to par whenever anyone on the card got strokes, with no label, and always at the round's full handicap (`effectiveHcp`), not the game's 85%. Steve's real scores: gross +1 through 15, E through 16, +2 final; the tile read −1, −3, −2 (4 strokes: holes 3, 6, 16, 18).

## Now
- **Big number = gross to par through the holes played, always.** The place (1, T2 …) follows it, so the list is ordered on gross.
- **Under it:** `Net −2 · 64 gross` — net to par first, then total strokes. No net part in a no-handicaps round or for a player set to play gross.
- **Net uses the game's handicap %** (`bgScStandGamePct`): a tournament round → its main game's `hcpPct` (`g.t2.format`); any other round → the % the net games on the card share; if they differ or none sets one → the round's own handicaps as before. Gross games' percentages are ignored.
- The tag shows it: `HCP 3 (85%)` (plain `HCP 4` at 100% or when no game % applies). Stroke dots, per-hole net, the nine subtotals and the Total line on the open card all use the same handicap.
- Game tabs (Units, Quota, 11's …) and the Classic scorecard are unchanged.

Today's round on the new build: Steve through 16 → **E**, Net −2 (3 strokes at 85%: holes 3, 6, 18); final **+2**, Net −1.

## QA
- `qa/qa_v2101_standings_tile_gross_main_net_game_pct.js` — 31 checks on both files, real Score screen at 390 and 320 px: the actual round replayed at 15, 16 and 18 holes for all three players (numbers re-added by hand), handicap tag, stroke holes, order and place, layout; and the percentage rule in 9 set-ups (no game %, one casual net game at 50%, two different, two the same, a gross game, tournament main game over a side game, no-handicaps, a gross player, 100%).
- Updated on purpose: `qa_v2087` (big number and order are gross; the line under it leads with net to par).
- Full sweep by exit code: 113 scripts x 2 files = 226 runs, all exit 0. `npm test` 82/82. Guards clear.
- **Not run on a phone.**

## Open
- A card whose net games use different percentages falls back to the round's own handicap — Tyler has not been asked whether a different rule is wanted there.
