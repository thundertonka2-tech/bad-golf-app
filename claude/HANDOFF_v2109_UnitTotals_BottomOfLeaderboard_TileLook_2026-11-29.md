# HANDOFF v2109 — Unit Totals moved to the bottom of the leaderboard, in the tile look

**Build:** v2026.11.2109 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2109_unit_totals_bottom_tile_look.py`
**QA:** `qa/qa_v2109_unit_totals_bottom_tile_look.js` (14 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29, 17:30, Unit Totals screenshot)
"Move this whole area to the bottom of the page below the new game tiles and update it to match the other tiles."

## What changed
- `#settle-up-card` (Unit Totals: who gives whom, **Game Totals**, **Text Final Standings**, the "Running totals — not final" stamp) is cut from the top of the leaderboard and placed right under **Game results**. Order now: scope chips → event prize pools → Units standings → Per-game breakdown → Scorecard → Game results → **Unit Totals** → action buttons.
- Each transfer is a tile: rounded, both players' circles (`bgSettleTilesDress`, run after every paint of `#settle-up-list`), giver over receiver, units as a 22 px number; the summary line is a muted bar. Long names wrap.
- The rows are still `bgSettleCardsHtml`'s — same figures as the shared text, the event screens and the league card. Only the leaderboard card is restyled (CSS scoped to `#settle-up-list`).

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- The same "who gives whom" rows on the round summary, event leaderboard and league screens keep the older look.
- App Store notes for v2099–v2109 not written yet.
