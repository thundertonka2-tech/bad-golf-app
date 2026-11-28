# HANDOFF v2026.11.2097 — 11's sheet score strip · Cross bets: game first, Match play two-only, one scroll bar, Done, instant remove · freeze log

**Date:** 2026-11-28 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2097_elevens_sheet_score_strip_crossbets_game_first.py`

## What Tyler asked (12:02–12:28, in order)
1. "On the pop up screen for 11 that says keep or toss. Can you show the players current score there as well? Send me a few samples." → three samples sent; **he picked C**.
2. Cross bets screen: "the order should be the game, the players, then the amount and other details."
3. "I selected several players and hit match play. This created several two man matches… match should not have been an option once I selected more than two players."
4. "When I click the button to remove this bet it is taking forever."
5. "Major delays and very slow response. I have clicked Gregory four times and nothing, then 30 seconds to a minute later it selects it."
6. "Why are there two scroll bars on the right… a lot of dead space on the bottom."
7. "We also need a done button at the bottom."
8. 11's sheet buttons: "just have it say GPS with the arrow in front and Scorecard with the arrow in front. Remove the words next hole."

## What changed
- **11's keep-or-toss sheet (sample C).** Each player: name + what he made, Keep/Toss, then four boxes — *this hole*, *11's total*, *kept*, *round thru N* (strokes + to par). Total and kept follow the lit button (`base` / `keptBase` from `bgElevensSheetRows`, added in `bgElevensSheetPaint`). Team sides get three boxes (no single round score). The sheet scrolls inside itself on short phones.
- **11's sheet buttons** read **→ GPS** and **→ Scorecard** (aria-labels keep "Next hole, …"). The score screen's own Next buttons are unchanged.
- **Cross bets (event screen): Game → Players → Units → the rest.** Same order on the in-round "Cross bet with other groups" sheet.
- **Match play is two players only.** `bgT2CrossBetsBuild` returns a message for match with 3+ distinct names (never pairs). On screen: with 3+ ticked the Match play tile is greyed ("two players only") and a tap on it does nothing; if Match play was already lit when the third player is ticked, the summary says so and Add is off. Nassau / Stroke play / Quota with 3+ are unchanged (each pair its own bet, or one group Nassau) — **open question for Tyler** whether Stroke play and Quota should also stop fanning out.
- **Remove is instant.** The row leaves the list on confirm; the RPC runs behind it; a refusal puts the bet back with the reason.
- **One scroll bar.** The hidden native selects were absolutely placed with no positioned parent, so they hung off `.modal` and gave it a second scroll range (the "dead space"). `.bg-xb-scroll` is now the positioned parent and the modal does not scroll.
- **Done** replaces Cancel on the event screen.
- **Freeze log.** Any frame over 1 s writes a line to `localStorage['bg_freeze_log']` (last 40): time, build, ms, open modal id, and the scripts the browser blames (`long-animation-frame`; Chrome/Edge only — Safari has no such API).

## The slowness (item 5) — NOT root-caused
Reproduced in Tyler's own Chrome (new tab, his sign-in, event `c8c9dada…` "Test for Cross Betting", build 2096): opening the screen took 6–10 s and some taps were followed by a 2–5 s stall. What the measurements say:
- The app's own tap path (label click → change → `sync` → builder → paint) is 5–8 ms every time.
- During a stall no app function accumulates time (every global function, sync and async, was wrapped), nor DOM queries, JSON, storage, array work.
- Forced style + layout is 3–9 ms; a normal frame on that screen is ~35 ms.
- One stalled frame had no script at all (2.5 s of rendering); another was blamed on the continuation of a network response.
- The same screen with the same 10 matches in a local Chromium: 60 ms per tap, no long tasks.
So the time goes somewhere the page cannot see from inside (rendering/paint, GC, or something else in that browser). v2097 does not claim to fix it. The freeze log is there to catch the next one with attribution. Next step: have Tyler use the screen on 2097, then read `bg_freeze_log`.

## QA
- `qa/qa_v2097_elevens_score_strip_crossbets_order_match_two_only.js` — 58 checks on both files at 390 and 320 px, real taps.
- Updated on purpose: `qa_v2084` (kept count now follows the lit button), `qa_v2053` (match with three is a message; the pair cases use stroke).
- Full sweep by exit code: 108 scripts x 2 files, all exit 0 (run before the button-wording change; the four sheet scripts — v2084, v2086, v2095, v2097 — plus v2087 re-run after it). `npm test` 82/82. Guards clear.
- Updated on purpose too: `qa_v2086` (button wording).
- i18n: 10 strings. Docs rebuilt at v2097.
- **Not run on a phone.** The 10 accidental matches in Tyler's test event were left alone.
