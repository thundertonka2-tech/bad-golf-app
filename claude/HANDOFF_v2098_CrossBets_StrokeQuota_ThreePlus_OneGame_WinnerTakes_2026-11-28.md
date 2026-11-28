# HANDOFF v2026.11.2098 — Cross bets: Stroke play / Quota with 3+ players is ONE game (winner takes, ties split)

**Date:** 2026-11-28 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2098_cross_stroke_quota_one_game_three_plus.py` · **DB:** migration `v2098_crossbets_add_stroke_quota_three_plus_one_game` (applied; copy in `supabase/v2098_crossbets_stroke_quota_three_plus.sql`)

## What Tyler said (1:06 pm)
"We should be able to do quota with multiple people not just two." Asked how it should pay, he chose:
- Quota with 3+ ticked: **one game, winner takes** the units from every other player.
- Stroke play with 3+: **same as Quota**.
- Tie for first: **tied winners split** what the others pay.
At 1:30 pm, on the 11's keep-or-toss sheet: "change this [the round-total box] to show remaining tosses instead of the round total." → the fourth box is now **tosses left**, and it follows the lit button like the total does.

Also: 11's sheet opening by itself after the last putt — "all good, no change". Long putt — "worked today" (TestFlight). 

## Before
Stroke play / Quota with 3+ ticked made one bet per pair (v2053). The engine only read stroke/quota bets with exactly two names; the server RPC refused more than two.

## Now
- **Builder** (`bgT2CrossBetsBuild`, and `bgXbetBuildMany` for the in-round sheet): 3–8 distinct players on Stroke play / Quota → ONE bet `{ kind, names:[3..8], value, net, per:false, segments:'o' }`. Two players → the pair bet as before (per-stroke / per-point still offered). Nassau and Match play unchanged.
- **Engine** (`t2ComputeCrossGroupMatches`): those bets (from `settings.crossBets` or a cart's `g.xbets`) settle through new `_t2SettleCrossGroupTotal` and join `out.nassauGroups` with `xkind: 'stroke' | 'quota'` and one `Total` segment. Because they are nassauGroup-shaped, every totals / settle-up path that already reads `nassauGroups` pays them unchanged.
  - Scored on the holes EVERY player has in; settled when those are all in, or everyone is finished and no hole is blank; until then in progress and nobody is paid.
  - Each loser pays `value`; winners share `value × losers / winners` (unrounded, so it stays zero-sum). Everyone tied: nobody pays.
  - Quota is prorated to the holes compared, same as the pair bet.
  - A named player on no card: waits while any cart is still out; once none is, it settles among the players who are there (two or more), else it is reported as dropped.
  - First saved wins for the same players + game + day; a differing duplicate is reported in `conflicts`.
- **Names on screen**: results sheet, payout items, GPS chip, in-round banner and the event Matches card say Quota / Stroke play for these (they would have read "Nassau"). The Matches card shows a running total per hole (strokes, or quota points). A 0-unit game still names its winner.
- **Screen**: with 3+ ticked on Stroke play / Quota the summary reads "One Quota game, winner takes: A v B v C", the *Pays* choice hides, and the units label reads "Units (each player pays the winner)".
- **Server**: `bg_t2_crossbets_add` now accepts 3–8 names for stroke/quota (match exactly 2, Nassau 2–5 as before) and forces `per=false` for 3+.
- Permanent record (`_t2CrossRecordRows`): skipped for these, like pair Stroke/Quota bets (recomputed from the cards).

## Things to know
- **Older builds do not see these games.** A phone on a build before 2098 skips a 3+ Stroke/Quota bet, so its totals will not include it. iOS needs the 2098 TestFlight/App Store build.
- **Found, not changed:** `bg_t2_crossbets_add` does not store `carry`, so a cross Nassau's "Carry overs" choice made on the Cross bets screen is not saved by the server path (the engine then uses its default). Left alone because it changes money on existing behaviour — needs Tyler's call.
- The cap of 8 players is a choice made here (Nassau's is 5).
- Slow taps on the Cross bets screen (see HANDOFF v2097): still not root-caused; freeze log is in place.

## QA
- `qa/qa_v2098_cross_stroke_quota_one_game.js` — 28 hand-computed engine checks (builder, stroke gross/net, 2- and 3-way ties, all tied, 0 units, quota 3- and 4-way, alongside pair/Nassau bets, duplicates, removed, in progress, in-round source).
- `qa/qa_v2098b_cross_one_game_on_screen.js` — 22 checks: real payouts add to zero, who-won-what rows, results sheet, Matches card models, and the Cross bets screen at 390 / 320 px with the RPC payload.
- Updated on purpose: `qa_v2053` (3-way stroke is one bet; the pair cases use Nassau), `qa_v2097` (B6/B7 wording).
- Updated on purpose too: both `qa_v2046` cross-bet scripts (the in-round sheet: three or more is one game), `qa_v2097` (tosses-left box).
- Full sweep by exit code: 110 scripts x 2 files = 220 runs, all exit 0 except `qa_v2097`, whose assertions had already been moved to the tosses-left box and a corrected name order; after that change went in, `qa_v2097`, `qa_v2084`, `qa_v2086`, `qa_v2095`, `qa_v2098` were re-run on both files and pass. `npm test` 82/82. Guards clear.
- In-round banner: a 3+ game set from a cart shows its terms and a remove link (`bgXbetMeta`).
- The RPC was called as the commissioner inside a rolled-back transaction on the test event: quota ×3 saved as one bet (per=false), stroke ×8 saved, match ×3 refused.
- **Not run on a phone, and not played through on a live event.**
