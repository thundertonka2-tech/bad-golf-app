# HANDOFF v2114 — Round-complete and Games sheet reordered with tiles; hole recap box off the Score screen

**Build:** v2026.11.2114 · **Date:** 2026-11-30 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2114_round_complete_no_final_award_whopays_then_scorecard_tiles.py`
**QA:** `qa/qa_v2114_round_complete_order_tiles_group_games_tiles.js` (42 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/30)
- 04:38 (round-complete screenshot): "the final awards section here can be removed, its the same information as final standings. It should go final standing, who pays who then the scorecard tiles with the option to see the full scorecard on this screen as well."
- 04:40 (Games sheet from Home): "We need these screens to match and look and feel the same throughout the app."
- 05:22 (Games sheet screenshot): "so here I should see Final Standings, Scorecards, then the tiles for the group games."
- 05:23: "instead of opening the score card for the active player lets just collapse them all and keep everything clean."
- 05:35 (round-complete screenshot): "Final award and final standing is the same thing here as well. Remove the Final award section."
- 05:37 (Game Totals + Quota screenshots): "these should be the game tiles with totals then quota at the top should be removed in favor of a tile here with the rest of the games."
- 05:30 (Score screen, the "Hole 15 · Par 4" box): "This section on the scoring screen should be removed too, it is duplicated information that is in the game tiles below it."

## What changed
- **Round complete** (`buildRoundSummary`): Final standings → 💸 Who pays who → 📋 Scorecard → per-game sections, stats, prize-pool lists.
  - **Final award** heading and rows removed on a plain round. On a tournament round that slot is the EVENT's combined figure, so it stays as **Tournament total** (with the event's who pays who), second on the screen.
  - **Games** (`bgGameTilesHtml`, `#bg-game-tiles`) follows the scorecard: a rounded tile per game with every player's signed units and the game's result line. It replaces the one-winner pool list ("Game Totals") on a plain round, and "Your group's games — who won what" inside Tournament total on a tournament round. The separate **Quota** standings block is dropped whenever Quota has its tile (it stays on a tournament round where Quota is a field game with no cart tile). Team Quota's block is unchanged.
  - Scorecard = player tiles (`bgSumTiles`, `#summary-sc-tiles`), best net first, **Standard / Tiles** on the heading (`bg_sum_sc_view`). Scramble / Ryder Cup keep the table.
- **Games sheet** (`openRoundBetsSheet`): Final standings → Scorecard tiles → **Games** (`#rb-gg-tiles`): a rounded tile per game — icon, name, result line, a row per player with circle and signed units. The old Group games block at the top is off (`window._bgGroupGamesList` puts it back). On a tournament round the cart's game tiles show on the Group tab only.
- **All closed:** on the Games sheet and the round-complete screen every player tile starts closed. (Score screen, GPS Card and leaderboard still open your own tile — the GPS Card by Tyler's 11/29 request.)
- **Score screen:** the hole recap box (`renderPrevHoleRecap`, `#prev-hole-recap-section`) is off; `window._bgHoleRecap = true` brings it back.

## QA
- `qa_v2114` 42/42 on both files; `qa_v2027`, `tests_v1998_D`, `qa_v2102` updated on purpose.
- Guards clear, `npm test` 82/82, full sweep by exit code — see commit message.

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- The **Final standings** list on the round-complete screen (gross / net / units rows) and the per-game sections under its scorecard still have the older row look.
- With the hole recap box gone, "Hole total" for a single hole (what one hole moved) is not shown anywhere on the Score screen; the tiles show running totals.
