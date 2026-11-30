# HANDOFF v2115 — Round-complete Final standings in the tile look

**Build:** v2026.11.2115 · **Date:** 2026-11-30 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2115_round_complete_final_standings_tiles.py`
**QA:** `qa/qa_v2115_round_complete_final_standings_tiles.js` (14 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/30, 06:39, Final standings screenshot)
"one last change and I think we have it. Give this section the modern look as well."

## What changed
- `buildRoundSummary`: **Final standings** is a rounded tile per player (`.bg-fs-list` / `.bg-fs-row`) — place and name in bold, the player's circle, "Gross 75 · Net 70" underneath, units as a 22 px number, green ahead and red behind (they were blue / dark red). Long names wrap.
- The other standings blocks built in the same function use the same tile rows: the team rows on a scramble, the Quota block a tournament round still shows, Team Quota.
- Same figures, same order, same DOM shape for the readers (`strong` = "1. Name", units = last element of the row).

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- Open from v2114: own tile closed on the Score screen / leaderboard too?; keep or remove "Tournament total" on a tournament round's round-complete screen.
