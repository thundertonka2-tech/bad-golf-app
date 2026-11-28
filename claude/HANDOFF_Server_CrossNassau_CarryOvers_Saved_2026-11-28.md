# HANDOFF — server fix: a cross Nassau's "Carry overs" choice is now saved (no app build)

**Date:** 2026-11-28 · **DB:** migration `crossbets_add_stores_nassau_carry` on `ojclesuwxhtzvrymqrwg` (copy: `supabase/v2099b_crossbets_add_stores_nassau_carry.sql`) · **App:** unchanged (v2026.11.2099)

## What was wrong
The Cross bets screen sends `carry: true/false` with a Nassau (v2061). `bg_t2_crossbets_add` built the stored bet from a fixed list of fields that did not include `carry`, so it was dropped. With no `carry` on the bet the engine uses its default (`_bgNassauCarry`): **off for two players, ON for three or more**. So:
- a two-player cross Nassau set with Carry overs **On** played with no carry;
- a 3+ player "one Nassau" set with Carry overs **Off** (the screen's default) carried anyway.

Tyler, 11/28 3:23 pm: "yes fix this."

## Fix
The function now stores `carry` (true/false, false when not sent) on Nassau bets only. Takes effect at once for every build that uses the screen — nothing to install.

## Checked
Called as the commissioner inside a rolled-back transaction on the "Test for Cross Betting" event: Nassau ×2 with carry on → `carry: true`; Nassau ×3 with carry off → `carry: false`; Nassau with no carry sent → `false`; Quota → no `carry` key. Nothing was saved.

## Existing bets
One live cross Nassau in the database was saved without `carry`: a two-player bet in "Kerbo - Saturday 11/21" (complete). It settled with no carry (the default for two). Whether On had been picked for it cannot be known. No 3+ player cross Nassau exists without the field, so no past group Nassau was affected.

## Not done
- A build older than v2061 does not send `carry`; a 3+ Nassau set from one now stores `false` (it used to carry by default).
