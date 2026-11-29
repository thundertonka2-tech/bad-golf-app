# HANDOFF v2026.11.2100 — the group's hole marker has to be believable (phones dragged to 18)

**Date:** 2026-11-29 · **Branch:** main · **Files:** `golf-app.html`, `www/index.html` · **Patch:** `scripts/patch_v2100_group_hole_marker_must_be_plausible.py`

## What Tyler said
"I was not the score keeper, Gregory was. It was not advancing the holes for me, kept taking me to 18."
Round: `WEDGE67` (Sr Sunday Invitational, Buffalo Creek, Gregory / Steve / Tyler), 11/29.

## What the round shows
`cellAt.scores` has every score entered in order from 7:08 to 9:59, one hole every 8–10 minutes. Scoring was normal. The final marker was `{ hole: 18 }` stamped 9:49 (leaving 17). Earlier marker values are not kept, so the early state is inferred, not read.

## Cause
`g.groupHole` is the "group is on hole N" marker the other phones follow. Since v1506 it only moves FORWARD, and it is set by `maybeAnnounceGroupHole`, which five controls call: the Score screen's next arrow, auto-advance, a forward swipe on GPS, the GPS next arrow and the GPS hole tabs. So anyone on the card who looks ahead on GPS pushes the marker to the hole they looked at. From then on every real advance is "behind" the marker and is not announced, so it stays there all round; the wake-up catch-up in the GPS view then takes any idle phone whose current hole is scored to that hole. v1506 documented this as an accepted edge ("stands until the group genuinely reaches that hole").

Reproduced on the previous build: marker 4, look at 18 → marker 18; marker 18, scorer moves 3→4 → still 18; phone on 5 with marker 18 → taken to 18.

## Fix
A marker must be believable: the group can only be on hole H if H is the starting hole, or somebody has a score on H or on the hole before it (play order, wraps for a back-nine start) — `bgGroupHolePlausible(g, h)`.
- **Sending:** looking ahead at a hole nobody has reached does not move the marker.
- **Sending:** a marker that is not believable no longer blocks the real one; the next real advance replaces it.
- **Receiving:** the live follow (`reactToGroupHole`) and the wake-up catch-up (now via `bgGroupHoleTarget(g)`) ignore a marker that is not believable.
Forward-only is otherwise unchanged (going back to fill a skipped hole still does not move a real marker).

## QA
- `qa/qa_v2100_group_hole_marker_plausible.js` — 21 checks on both files: the rule itself (through 5, fresh round, start on 10, wrap, a skipped hole), sending (normal play, look ahead, look ahead before any score, stuck marker healed in a casual and a tournament round, backfill, starting hole, reaching 18, reopened round), receiving on the real Score screen (believable marker followed, 18 ignored from two holes, real 18 followed).
- The wake-up catch-up path is covered by the helper it now calls and a source check; it was not driven through a real sleep/wake.
- Full sweep by exit code: 112 scripts x 2 files = 224 runs, all exit 0 except `qa_v2080` (one check: a regex that only recognised build numbers 208x and 209x in the guide link; rewritten to compare with the file's own build, then 31/31 on both files). `npm test` 82/82. Guards clear.

## Known limits
- A phone already sitting on the wrong hole is not pulled back (phones are never moved backward); the fix stops it being taken there.
- If a scorer moves on from a hole with no score at all on it, the others do not follow until a score exists.
- A tournament group that tees off on a hole other than its recorded starting hole has its first hole unannounced; following starts once that hole has a score.
- Both phones need build 2100 for the full effect: an older phone can still push the marker ahead, but a 2100 phone will ignore it and a 2100 scorer will replace it.
- Not run on a phone.
