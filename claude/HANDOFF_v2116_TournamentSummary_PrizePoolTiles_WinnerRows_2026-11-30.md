# v2116 — Tournament Summary prize-pool tiles, modern look (2026-11-30)

**Tyler, 11/30 08:28 (Tournament Summary screenshot):** "now just update this tournament summary section and lets call it a day"

## What changed
The prize-pool tiles drawn by `_bgPotTableHtml` — Tournament Summary and every other "who won what" list (Games sheet, event sheet, league pools) — now match the game tiles:

- The game's name is the tile header (bold, brand colour); what it paid stays pinned right, a little larger (22px).
- One row per winner: player circle, name, and the count ("×10") on the right. "A ×10, B ×2" and ties written "A & B & C" both become one row per person.
- Note and detail lines (holes won, distance, net score) sit under a divider at the bottom of the tile.
- A pool nobody won still says "no winner".

Same pools, same figures, same order. The winner text reads exactly as before for anything that reads it (separators stay in the DOM, hidden by `.bg-pot-sep`).

## Code
- `scripts/patch_v2116_tournament_summary_pool_tiles_modern.py` (both html files)
- New `_bgPotWinnersHtml(winner)`; CSS `.bg-pot-w`, `.bg-pot-wn`, `.bg-pot-wc`, `.bg-pot-sep`, `.bg-pot-dets`; `.bg-pot-nm` restyled as the header.
- Circle colour comes from the open round when the winner is in it; otherwise the name's own initials circle.

## QA
- `qa/qa_v2116_tournament_summary_pool_tiles_modern.js` — 26 checks, 390 light and 320 dark, both files.
- Full sweep, `npm test`, guards: see commit.

## Not checked
- Nothing run on a real phone; iOS gets it with the next Codemagic build.
- A team winner whose name itself contains " & " is shown as one row per person.

## Still open (Tyler testing, unchanged)
1. Should his own scorecard tile also start closed on the Score screen and leaderboard?
2. Keep or remove "Tournament total" on a tournament round's round-complete screen?
- App Store text still covers only through v2113.
