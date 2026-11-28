# HANDOFF v2026.11.2096 — results sheet: this group's games and the cross bets in "who won what"

**Date:** 2026-11-28 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2096_results_sheet_own_group_games_and_cross_bets.py`

## What Tyler asked (11:47 am, screenshot of his round's results sheet after Kerbo Saturday)
"Why doesn't this list the group games we had with Larry, me, Steve and Gregory? Also can we show the cross bets here as well so they can see what they lost or won. I see Nassau from Kevin's group but nothing for my group and nothing for the cross bets listed here."

## Why
`openRoundBetsSheet`'s event block rendered two who-won-what tables: the event's prize pools ("Tournament Summary") and "Other groups' games". The second one skipped the card's own group on purpose (v1110: "its games are already listed at the top of the sheet") — but nothing at the top lists them in this form, so Group 1's 11's and greenies had no row. Cross bets were in the totals and the settle-up but never had a who-won-what row.

## Now (same one-row-per-game table, in this order)
1. Tournament Summary (unchanged)
2. **Cross bets — who won what** — one row per bet from the payout's own "Cross-group games" entry (`bgPotRowsForCross(pay)`): the bet, the winner's full name, the amount, and each side's line ("Tyler +40 (Total W) · Britt −40 (Total L)"). A 0-unit bet still names the winner and says "no units on this one"; a halved bet reads "All square".
3. **Group N's games — who won what** — `bgPotRowsForRound(g)` for the card being viewed.
4. Other groups' games (unchanged, except the label no longer reads "(your group) — Group 1" on another group's card).

All four are built from the same engines as the totals, so they cannot disagree with them.

## QA
- `qa/qa_v2096_results_sheet_own_group_and_cross_bets.js` — 11 checks on both files, on a two-group event shaped like today's (Group 1: 11's + P3/Greenie as group games; Group 2: a Nassau; a 40 stroke-play cross bet and a 0-unit match): the cross rows, the real sheet opened for each group, order, phone width.
- Full `qa/qa_*.js` sweep by exit code: 107 scripts x 2 files, every run exit 0. `npm test` 82/82. Guards clear.
- i18n: 3 strings (es / ko / ja / zh). Docs rebuilt at v2096 (the Feature Inventory's own version line had been left at 2094 by the v2095 edit; corrected).
- **Not opened on a phone, and not opened against today's real event** — the fixture mirrors its games; the real sheet reads live data through a signed-in session.
