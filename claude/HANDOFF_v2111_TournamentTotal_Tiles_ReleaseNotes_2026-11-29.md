# HANDOFF v2111 — Tournament total and each group's own games in the tile look; App Store text for v2100–v2111

**Build:** v2026.11.2111 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2111_tournament_total_tiles.py`
**QA:** `qa/qa_v2111_tournament_total_tiles.js` (14 checks per file, 390 px light and 320 px dark)

## Tyler's answers (11/29, 18:52)
1. Big number on the net-sorted Games-sheet tiles: "Gross is fine" — no change.
2. Turn "Tournament total — every game, every group" into tiles: "Yes".
3. App Store release notes: "Yes" → `claude/RELEASE_NOTES_AppStore_v2111_since_v2099.md`.

## What changed
- `bgEventBreakdownHtml` (Games sheet Tournament tab and the other callers): **Tournament total** is a rounded tile per player — place (ties marked T), circle, name, signed units as the big number, best first. **Each group's own games** is a rounded tile per group (label + its games) with its players inside. Same rows as before (`bgEventTotalRows`, `bgGroupBetRows`), only the markup and CSS (`.bg-et-*`).

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- The putts / greens table on the Games sheet keeps its older look.
