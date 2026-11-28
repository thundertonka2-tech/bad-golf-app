# HANDOFF v2026.11.2095 — Splix 6's for three of a bigger group · the 11's sheet waits for the putts

**Date:** 2026-11-28 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2095_splix_three_of_group_elevens_sheet_waits_for_putts.py`

## What Tyler reported after the Kerbo Saturday round (11:20 am)
1. "In Kevin's group they wanted to play split 6's with just the three of them but we would not allow them to only select three players in the group; it was forcing everything to a 4 man game."
2. "We played 11's in my group and it went well except one issue. We were tracking putts for the tournament and once the last score went in it triggered the pop up for 11's. I still needed to add putts so I had to go back every time if I did not add putts before the score on the last player. If we are tracking putts, trigger the 11's pop on the click to advance to the next hole."

## 1. Splix 6's (and Niners) in a group of 4 or 5
**Cause (reproduced).** On a cart's own games screen `t2FilterGroupConfigGames` asks `t2GameFits(key, cartSize, 'group')`. Splix 6's and Niners carried `{ size: 3 }`, which in group scope means "the cart is exactly 3", so a cart of 4 saw the tile greyed with "Needs exactly 3 players in the group — this group has 4." The game's participant picker (`PARTICIPANT_GAME_KEYS`, min 3 / max 3) was never reached.

**Fix.** Both rules gain `groupMin: 3`. In group scope a rule with `groupMin` fits when the cart has at least that many; the picker then takes exactly three names (it already refused a fourth and `gatherSetup` already refuses to save with fewer). A cart of 2 is told "Needs 3 players in the group".

**Not changed:** 6's and Ryder Cup still need a cart of exactly 4 (6's setup itself requires four players on the form). Configure Day is untouched — neither game is a day-level game.

## 2. The 11's keep / toss sheet
**Before.** `bgElevensSheetArm` opened the sheet 1.4 s after the hole's last score, whatever else the hole still needed.

**Now.** When called from the hole re-check (no explicit delay) it first asks `bgHoleFullyEntered(g, h, true)` — the same "is this hole done" test auto-advance uses, minus the 11's answer itself. So the sheet waits for tracked putts and fairways, a group greenie on a par 3, closest to the pin on its hole, a Wolf pick. It opens by itself once the last of those is in, and `bgElevensNextGate` still opens it on **Next**, entered or not.

- Putts already in before the last score → opens right after the last score, as before.
- A round that tracks none of those → unchanged.
- The typed-scorecard entry (which passes its own delay and has no putt boxes) → unchanged.

**Deviation from the literal ask, flagged to Tyler:** he asked for "on the click to advance". This build does that **and** opens it by itself once the putts are in. If he wants Next-only, it is a one-line change (return early whenever `g.trackPutts`).

## QA
- `qa/qa_v2095_splix_three_of_group_elevens_waits_for_putts.js` — 24 checks on both files: fit matrix; a cart of 4's games screen (tile open, pick 2 → refused, pick 3 → ✓, 4th refused, saved config holds exactly the three); `calcSplixSixes` scores the three and leaves the fourth at 0; sheet does not pop on the last score with putts missing, pops after the last putt, pops on Next, and the two unchanged cases. The same script crashes on the v2094 file at the picker step (no picker — the tile was gated), which is the bug.
- Full `qa/qa_*.js` sweep by exit code: 212/212 runs. `npm test` 82/82. Guards clear.
- Docs rebuilt at v2095. **Not run on a real iPhone.**
