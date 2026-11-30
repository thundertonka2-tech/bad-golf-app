# v2117 — Games sheet: no "Standings — whole field" under the scorecard tiles (2026-11-30)

**Tyler, 11/30 09:43 (Games sheet screenshot, Sr Sunday Invitational):** "We don't need this standing whole field section anymore. Its all on the score card tiles above."

## Why it was still there
v2110 hid the table only when the tiles were the multi-cart field (`M._field`). On an event with one cart the tiles are that cart — which is the whole field — so the table still showed under them.

## What changed
- `bgRbTiles`: `body.classList.toggle('bg-rb-tiles', on)` — the table (`.bg-rb-fieldstd`) is hidden whenever the scorecard is in tiles, one cart or many.
- **Standard** still brings back the old card and the standings table.
- Nothing else on the sheet moved: Tournament total, Final standings, prize pools stay.

## Code / QA
- `scripts/patch_v2117_games_sheet_no_field_standings_with_tiles.py` (both html files)
- `qa/qa_v2110_games_sheet_tiles_net_sorted_settle_pools.js` gained section D (one-cart event: hidden in tiles, back in Standard, hidden again) — 32 checks; D1/D3 fail on v2116, pass on v2117.

## Not checked
- Nothing run on a real phone; iOS gets it with the next Codemagic build.

## Still open (Tyler testing, unchanged)
1. Own scorecard tile closed on the Score screen and leaderboard?
2. Keep or remove "Tournament total" on a tournament round's round-complete screen?
- App Store text still covers only through v2113.
