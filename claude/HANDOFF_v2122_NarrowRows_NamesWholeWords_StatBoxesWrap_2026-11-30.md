# v2122 — narrow rows: names wrap between words only; Putts & greens boxes drop under the name (2026-11-30)

**Tyler, 11/30 17:58 (two iPhone / TestFlight screenshots, results sheet):** "Two minor fixes we need to do. See how the name are not lining up right on mobile. Please fix this no need for a full QA sweep."
- Tournament total: "Britt / Hoglan / d".
- Putts & greens: names one syllable per line ("Bri / tt / Ho / gla / nd").

## Cause
His phone is 320 points wide (3x screenshot, 960px) and the sheet leaves these rows about 235px. The name got whatever was left after the amount / the two stat boxes and was allowed to break inside a word.

## What changed
- `.bg-et-nm`, `.bg-stt-nm`, Final standings name, prize-pool winner name, who-pays name: `overflow-wrap: normal` — a name only wraps between words.
- `.bg-et-list`, `.bg-fs-list`, `.bg-stt-list`, `.bg-et-grp` are size containers. `@container (max-width: 300px)` / `(max-width: 250px)`: smaller circle, place and gaps, name 15 / 14.5px, amount 20px.
- Putts & greens: the stat boxes are wrapped in `.bg-stt-boxes`; the row can wrap, so when name + boxes do not fit the boxes go to a second line, right-aligned, both together.
- Player tiles: a third step `@container bgss (max-width: 250px)` (18px hole boxes) for the same 235px sheet — v2121 was only checked down to 262px.

## Code / QA
- `scripts/patch_v2122_names_whole_words_in_narrow_rows.py` (both html files)
- `qa/qa_v2122_names_whole_words_in_narrow_rows.js` — 30 checks at 235 / 262 / 300 / 358px, light and dark, both files.
- `qa/qa_v2121_...` now also runs at 235px (30 checks). `qa/qa_v2115` A1: name size floor 16 → 14.5px at narrow width, on purpose.
- Re-ran qa_v2111, v2113, v2114, v2115, v2116 (pass). No full sweep, at Tyler's request.

## Not checked
- Real iPhone. Container queries need iOS 16+.
- The sheet itself still costs ~85px of side padding on a 320pt phone; trimming that would give every tile more room.
