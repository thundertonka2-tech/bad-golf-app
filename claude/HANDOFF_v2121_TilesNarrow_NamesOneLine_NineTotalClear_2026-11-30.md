# v2121 — player tiles in a narrow sheet: names on one line, hole 9 / 18 box clear of the total (2026-11-30)

**Tyler, 11/30 13:30 (two iPhone screenshots, Tournaments results sheet):** "The first screen shot we need the names to read clearly it is wrapping them incorrectly. The second screen shot if they get a bogey on hole 9 or 18 the text is coverd by the border." Also: a few tests, no full sweep.

## Cause
The results sheet gives the tiles about 260–290px, less than the phone is wide. The tiles only sized themselves by SCREEN width (`@media`), so on a 390px phone they kept full-size type in a 270px tile: `overflow-wrap: anywhere` broke "Hunte/r", "Micha/el", and the OUT / IN total with its "34 net" sat under hole 9's box.

## What changed (CSS only)
- The five tile hosts are size containers (`container-type: inline-size; container-name: bgss`).
- `@container bgss (max-width: 345px)` and `(max-width: 275px)`: circle, rank, name, big score, HCP pill, hole numbers, boxes (22px / 20px) and the nine's total scale down together; the total column is wider (2fr) and its net line smaller.
- `.bg-ss-name`: one line, never broken inside a word; a name too long even then ends in an ellipsis. Team names still wrap at spaces.
- Wide tiles (Score screen on a normal phone, desktop) are unchanged.

## Code / QA
- `scripts/patch_v2121_tiles_narrow_names_nine_total.py` (both html files)
- `qa/qa_v2121_tiles_narrow_names_and_nine_total.js` — 22 checks, tiles forced to 262 / 285 / 340px, light and dark, both files; 7 of them fail on v2120.
- Also re-ran qa_v2089, v2101, v2102, v2106, v2110, v2114 on golf-app.html (pass). No full sweep, at Tyler's request (same for v2119 and v2120).

## Not checked
- Real iPhone. Container queries need iOS 16+; older phones keep the previous sizing (and the name no longer breaks mid-word there either).
