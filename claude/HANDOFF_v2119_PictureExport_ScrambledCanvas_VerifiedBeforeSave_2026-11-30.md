# v2119 — profile picture: a scrambled canvas export no longer saves a broken picture (2026-11-30)

**Tyler, 11/30 11:39:** "Still not sticking I am using the web version."

## Root cause (traced live in Tyler's Chrome, officialbadgolf.com, v2118, signed in)
- The save was landing: device pin, device roster, cloud roster (`roster:<uid>`) and `profiles.avatar` all held the same new picture (2,675 chars, saved 17:38 UTC, not pending).
- That picture could not be decoded (valid JPEG start/end markers, body garbage). Home drew an empty square.
- In that browser EVERY export from a normal canvas is undecodable: `toDataURL` and `toBlob`, JPEG / PNG / WebP — even a plain red 96px square. Pixels read back correctly (`getImageData` fine). `OffscreenCanvas.convertToBlob` works, on the page and in a worker. `toDataURL` reports as native code.
- Not reproducible in Playwright Chromium. Something in his Chrome (Chrome 158, not Brave) scrambles canvas export — most likely a privacy / anti-fingerprint extension. Which one is NOT identified. Related: `claude/FINDING_SlowTaps_Desktop_PasswordManagerExtension_2026-11-28.md` (same desktop).
- So v2118's fixes (instant paint, pin, heal) were real but were not his problem: he was watching a broken picture get saved correctly.

## What changed
- `bgCanvasToJpegDataUrl(canvas, quality)`: export, then PROVE it decodes (`_bgPicDecodes`). If not, re-export through `OffscreenCanvas.convertToBlob` and prove that. If neither decodes, throw `bg-picture-export-blocked`.
- `downscaleImageToDataUrl` (profile photo, Bad Golf avatar) and `downscaleImageToBanner` (event banner) use it. A healthy browser gets the identical bytes as before.
- Blocked completely → toast "This browser is blocking the picture from being saved — turn off privacy or anti-tracking extensions for this site, or use the app"; nothing is saved; the avatar picker stays open. Translated es/ko/ja/zh.

## Code / QA
- `scripts/patch_v2119_picture_export_survives_scrambled_canvas.py` (both html files)
- `qa/qa_v2119_picture_export_survives_scrambled_canvas.js` — 16 checks, 390 light / 320 dark, both files: scrambles `HTMLCanvasElement` export the way his browser does, then checks the saved avatar and photo decode; with OffscreenCanvas removed too, checks the refusal.

## Not done / follow-ups
- Tyler's account currently holds the broken picture; his previous photo was overwritten and cannot be restored. He needs to pick once more on v2119.
- Other canvas exports are NOT covered and would be broken in that same browser: share images (scorecard / Game Totals PNG, lines ~65354, 65557, 110786), image zoom (`toDataURL('image/png')`), shot image, line ~29730 and ~104529. Same helper would fix them.
- A broken avatar already saved for a user is not auto-repaired; Home shows an empty square for it (tiles fall back to initials).
- The extension itself is unidentified; turning extensions off one at a time on that desktop would name it.

## Still open (Tyler testing, unchanged)
1. Own scorecard tile closed on the Score screen and leaderboard?
2. Keep or remove "Tournament total" on a tournament round's round-complete screen?
- App Store text still covers only through v2113.
