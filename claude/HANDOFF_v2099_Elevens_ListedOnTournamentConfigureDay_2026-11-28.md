# HANDOFF v2026.11.2099 — 11's and Team 11's are listed in the tournament's day games

**Date:** 2026-11-28 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2099_elevens_on_tournament_configure_day.py`

## What Tyler said (2:34 pm)
"I went to add 11's as a tournament game and it was not listed."

## Why
v2079 built the whole-field 11's / Team 11's pool, including the "Who plays for the pool" row meant for Configure Day. But the director's tile filter (`t2FilterDayConfigGames`) only shows main games that are on `T2_DAY_MAIN_ALLOW`, and neither `elevens` nor `team-elevens` was added to it. Both tiles were hidden on every tournament day (individual and team events). The v2079 QA ticked the checkbox from script, so it never noticed the tile could not be seen. Until now the pool could only be reached by adding 11's in a group's own games.

## Fix
`'elevens'` and `'team-elevens'` added to `T2_DAY_MAIN_ALLOW`. Nothing else changed: the scope row, save, launch and field settlement were already there (v2079).

## QA
- `qa/qa_v2099_elevens_on_tournament_configure_day.js` — 27 checks on both files: the real `openT2DayConfig` on a one-day event (390 and 320 px) and a team event; sections opened with real taps; 11's listed under Single games and Team 11's under Team games; a tap turns 11's on; the pool row shows and starts on Whole field; the day setup carries `scope: 'field'`; the Save button stores it in `settings.dayGames[1]`.
- Full sweep by exit code: 111 scripts x 2 files = 222 runs, all exit 0. `npm test` 82/82. Guards clear.
- Docs rebuilt at v2099.
- **Not run on a phone, and not launched as a live event from this screen today** (launch + settlement of a day-level 11's are covered by the v2079 scripts, which pass in the sweep).
