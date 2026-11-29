# HANDOFF v2026.11.2102 — tiles on the GPS Card sheet, "Standard / Tiles", Score screen clean-up

**Date:** 2026-11-29 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2102_tiles_on_gps_card_standard_tiles_switch.py`

## What Tyler asked (11:04–11:17)
1. "We have a button that says new or old scorecard. Change this to 'Standard' or 'Tiles'."
2. "Add these tiles to the 'card' button on the GPS screen as well. Make this the default view with a button they can click at the top for the scorecard view we have today."
3. Score screen on a phone: remove the trophy "Hole…" title and the hole arrows; remove the small text under Scorecard; the switch full width and centred; Strokes / Units / Quota on one line; auto-advance to the very bottom.

## What changed
- **Switch wording:** the button reads **Standard** while the tiles are showing and **Tiles** while the table is showing.
- **GPS Card sheet** (`bgPaintGpsScorecard`): opens on the tiles for this group (strokes mode: big gross to par, net under it; my own tile open; tap a tile to open/close). **Standard** top right shows the sheet exactly as it was (Full field / My group in a tournament), with a **Tiles** button to come back. Remembered per phone in `bg_gps_card_view` (separate from the Score screen's `bg_sc_view`). The field-skins repaint no longer paints the table over the tiles. A team-only round (scramble / Ryder Cup) keeps the standard sheet on GPS — its team tiles are built from the Score screen's table.
- The tiles' CSS that was scoped to `#bg-sc-stand` now also applies to `#gps-sc-tiles`.
- **Score screen:** the "🏆 Hole recap" title and its ‹ › arrows are hidden (the small "Hole 6 · Par 4" label stays, because the recap box does not name the hole when units moved); the help line under Scorecard is hidden; the switch is full width, centred, 44 px; the game tabs are one line (the strip slides sideways when there are many, and the lit tab is brought into view); the auto-advance mode row moved to the end of the Score panel, under Delete round.

## QA
- `qa/qa_v2102_gps_card_tiles_standard_switch_score_cleanup.js` — 46 checks on both files at 390 and 320 px with real taps: wording, width/centre, hidden help and recap header, three tabs on one line, auto-advance last and still working, both switches both ways; GPS sheet opens on tiles, layout, own tile open, numbers, open another tile, Standard, remembered on reopen, back to Tiles, tournament round (scope switch only in Standard), scramble.
- Updated on purpose: `qa_v2087` (wording), `qa_v2089` (tabs are one sliding line: text not clipped, strip inside the card, lit tab in view).
- Full sweep by exit code: 114 scripts x 2 files = 228 runs, all exit 0. `npm test` 82/82. Guards clear. i18n: 2 strings.
- The GPS sheet was exercised by opening the panel directly, not by a real tap on the Card button over a live map. **Not run on a phone.**

## Decided after this build (for v2103, not built yet)
Tyler, 11:25–11:41: game tiles for every game (sample B: player rows) on BOTH the Score screen and the leaderboard's Game results, with a Standard / Tiles button there too; a GPS bubble tap goes to that game's tile, opens it and closes the others; the scorecard tiles lose their game tabs (tabs only in the Standard view); keep the round time ("⏱ 14m · live") somewhere; Units standings and Per-game breakdown get the modern look as well.
